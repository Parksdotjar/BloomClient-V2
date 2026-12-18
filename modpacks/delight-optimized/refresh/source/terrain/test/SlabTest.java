package org.delight.culling;

import java.util.*;

/** Check the moving rasterizer against direct world-space ray / voxel intersections. */
public class SlabTest {
 public static void main(String[] args){test(false);test(true);transitions();sparseBands();}
 // Production reuses the depth array and moving raster across changes in grid
 // size. A hole must re-expose the target on the very first changed job.
 static void transitions(){
  Slabs slabs=new Slabs();
  short[] scratch=new short[4*Coverage.W*Coverage.W];
  Sweep eye=new Sweep(8,8,8,.25,.25,.25,true);
  float[] bounds=new float[84];
  Arrays.fill(bounds,0,3,7f);
  Arrays.fill(bounds,3,6,9f);
  int checks=0;
  for(int dir=0;dir<4;dir++){
   boolean z=dir<2;
   int sign=dir%2==0?1:-1;
   Mesh target=new Mesh(z?0:6*sign,0,z?6*sign:0,null,bounds,0);
   for(int step=0;step<8;step++){
    boolean solid=(step&1)==0;
    boolean compact=((step+(step>>2))&1)!=0;
    short[] voxels=new short[256];
    for(int i=0;i<16;i++){
     if(solid||i<6||i>=10)voxels[z?8*16+i:i*16+8]=(short)0xffff;
    }
    Mesh wall=new Mesh(z?0:2*sign,0,z?2*sign:0,voxels,new float[84],0);
    Coverage coverage=new Coverage(eye,scratch,compact);
    slabs.rasterize(coverage,List.of(wall),465);
    if(coverage.hidden(target,0)!=solid)
     throw new AssertionError("Incorrect visibility after grid change "+dir+" "+step);
    checks++;
   }
  }
  System.out.println("Passed "+checks+" alternating wall and open doorway checks with shared buffers");
 }
 // A row mask can be all ones and can have its highest bit set. Removing
 // one section must split the row without bridging that gap in either chart.
 static void sparseBands(){
  Slabs slabs=new Slabs();
  short[] scratch=new short[4*Coverage.W*Coverage.W];
  Sweep eye=new Sweep(8,8,8,.2,.2,.2,true);
  List<Mesh> wall=new ArrayList<>();
  short[] bits=new short[256];
  Arrays.fill(bits,(short)-1);
  for(int x=-32;x<32;x++)wall.add(new Mesh(x,0,20,bits,null,1));
  for(boolean compact:new boolean[]{false,true}){
   Coverage c=new Coverage(eye,scratch,compact);
   slabs.rasterize(c,wall,640);
   int center=c.half*c.width+c.half;
   if(scratch[center]==Short.MAX_VALUE)throw new AssertionError("Missing full-width wall");
   Mesh gap=wall.remove(32);
   c=new Coverage(eye,scratch,compact);
   slabs.rasterize(c,wall,640);
   if(scratch[center]!=Short.MAX_VALUE)throw new AssertionError("Gap bridged");
   wall.add(32,gap);
  }
  // Simulate a failed mesh read partway through assembling one section band.
  Mesh bad=new Mesh(0,0,20,new short[1],null,1);
  try{
   slabs.rasterize(new Coverage(eye,scratch),List.of(wall.get(32),bad),640);
   throw new AssertionError("Expected failed read");
  }catch(ArrayIndexOutOfBoundsException expected){}
  Coverage clean=new Coverage(eye,scratch);
  slabs.rasterize(clean,List.of(new Mesh(0,0,20,new short[256],null,0)),640);
  for(short cell:scratch)if(cell!=Short.MAX_VALUE)throw new AssertionError("Stale occupancy after failure");
  System.out.println("Passed full-width and split rows, compact and regular charts, and failed-job recovery");
 }
 static void test(boolean compact){
  Random rnd=new Random(26403);
  long rays=0,holes=0;
  Slabs slabs=new Slabs();
  int w=compact?384:Coverage.W;
  short[] scratch=new short[4*w*w];
  for(int t=0;t<300;t++){
   int dir=t%4,sign=(dir&1)==0?1:-1;
   boolean z=dir<2;
   int baseX=rnd.nextInt(-5000,5000),baseZ=rnd.nextInt(-5000,5000);
   int baseY=rnd.nextInt(-4,16);
   double eyeX=baseX*16+rnd.nextDouble()*16,eyeZ=baseZ*16+rnd.nextDouble()*16;
   double eyeY=baseY*16+rnd.nextDouble()*16;
   var eye=new Sweep(eyeX,eyeY,eyeZ,.05+rnd.nextDouble()*2,.05+rnd.nextDouble(),.05+rnd.nextDouble()*2,true);
   var grid=new Coverage(eye,scratch,compact);
   int plane=(z?baseZ:baseX)+sign*rnd.nextInt(2,22);
   int row=rnd.nextInt(16),side=(z?baseX:baseZ)+rnd.nextInt(-2,3),bottom=baseY+rnd.nextInt(-2,3);
   short[] filled=new short[256];
   for(int k=0;k<16;k++){
    int bits=0xffff;
    for(int i=0;i<16;i++)if(rnd.nextInt(28)==0){bits&=~(1<<i);holes++;}
    filled[z?row*16+k:k*16+row]=(short)bits;
   }
   Mesh wall=new Mesh(z?side:plane,bottom,z?plane:side,filled,new float[84],0);
   slabs.rasterize(grid,List.of(wall),465);
   int start=dir*w*w;
   for(int i=0;i<w*w;i++){
    if(scratch[start+i]==Short.MAX_VALUE)continue;
    for(int n=0;n<33;n++){
     double ex=eyeX+eye.rx()*(n==32?rnd.nextDouble()*2-1:(n&1)==0?1:-1);
     double ey=eyeY+eye.ry()*(n==32?rnd.nextDouble()*2-1:(n&2)==0?1:-1);
     double ez=eyeZ+eye.rz()*(n==32?rnd.nextDouble()*2-1:(n&4)==0?1:-1);
     double u=(i%w-grid.half+(n==32?rnd.nextDouble():((n>>>3)&1)))/grid.scale;
     double v=(i/w-grid.half+(n==32?rnd.nextDouble():((n>>>4)&1)))/grid.scale;
     double d=sign*(plane*16+row+.5-(z?ez:ex));
     int column=(int)Math.floor((z?ex:ez)+d*u)-16*side;
     int level=(int)Math.floor(ey+d*v)-16*bottom;
     if(d<=0||d>scratch[start+i]/16d||column<0||column>=16||level<0||level>=16||
        (filled[z?row*16+column:column*16+row]&(1<<level))==0)
      throw new AssertionError("Uncovered ray in case "+t+" column "+column+" level "+level);
     rays++;
    }
   }
  }
  if(rays<100000)throw new AssertionError("Unexpectedly sparse coverage");
  System.out.println("Passed "+rays+" swept-plane ray intersections with "+holes+" random voxel gaps");
 }
}


