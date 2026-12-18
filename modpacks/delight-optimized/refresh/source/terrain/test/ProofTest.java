package org.delight.culling;
import java.util.*;
public class ProofTest {
 static void check(boolean b){if(!b)throw new AssertionError();}
 static boolean crosses(double u,double v,double l,double r,double b,double t,double n,double f){
  for(int k=0;k<2;k++){
   double d=k==0?u:v,min=k==0?l:b,max=k==0?r:t;
   if(d==0){if(min>0||max<0)return false;continue;}
   double a=min/d,z=max/d;
   n=Math.max(n,Math.min(a,z));f=Math.min(f,Math.max(a,z));
  }
  return n<=f+1e-9;
 }
 public static void main(String[] args){
  // A one-block slab divided at x=0 and y=0 across four mesh sections.
  // The swept central ray must see a continuous wall, then a one-block hole.
  Coverage c=new Coverage(0,0,0);
  Sweep flight=new Sweep(0,0,0,.18,.4,2.2,true);
  Slabs worker=new Slabs();
  for(int dir=0;dir<4;dir++){
   List<Mesh> wall=new ArrayList<>();
   for(int a=-1;a<=0;a++)for(int b=-1;b<=0;b++){
    short[] cells=new short[256];
    int plane=dir%2==0?3:-4;
    for(int k=0;k<16;k++)cells[dir<2?8*16+k:k*16+8]=-1;
    wall.add(new Mesh(dir<2?a:plane,b,dir<2?plane:a,cells,new float[84],0));
   }
   Coverage grid=new Coverage(flight,c.depth);
   worker.rasterize(grid,wall,180);
   check(grid.covered(dir,100,120,-1,1,-1,1));
   wall.getLast().opaque()[dir<2?128:8]&=~1;
   grid=new Coverage(flight,c.depth);
   worker.rasterize(grid,wall,180);
   check(!grid.covered(dir,100,120,-1,1,-1,1));
  }
  System.out.println("Passed continuous walls, cross-section seams, four directions and single voxel holes");
  c.add(0,10,11,-3,3,-5,5);
  check(c.covered(0,30,35,-1,1,-3,4));
  check(!c.covered(1,30,35,-1,1,-3,4));
  check(!c.covered(0,11,12,-1,1,-3,4));
  check(!c.covered(0,30,35,-1,10,-3,4));
  c.depth[Coverage.HALF*Coverage.W+Coverage.HALF]=Short.MAX_VALUE;
  check(!c.covered(0,30,35,-1,1,-3,4));
  Random random=new Random(264);
  int checks=0;
  for(int i=0;i<1000;i++){
   double near=30+random.nextDouble()*360,far=near+.9;
   double l=near*(random.nextDouble()*2.6-1.3),r=l+.8+random.nextDouble()*14;
   double b=near*(random.nextDouble()*2.6-1.3),t=b+.8+random.nextDouble()*14;
   int dir=i%4;
   int w=Coverage.W;
   int a=dir*w*w;
   Arrays.fill(c.depth,a,a+w*w,Short.MAX_VALUE);
   c.add(dir,near,far,l,r,b,t);
   for(int j=a;j<a+w*w;j++){
    if(c.depth[j]==Short.MAX_VALUE)continue;
    for(int k=0;k<4;k++){
     double u=(j%w+(k&1)-Coverage.HALF)/(double)Coverage.SCALE;
     double v=((j-a)/w+(k>>1)-Coverage.HALF)/(double)Coverage.SCALE;
     check(crosses(u,v,l,r,b,t,near,far));checks++;
    }
    check(c.depth[j]/16d>=far);
   }
  }
  check(checks>10000);
  Sweep box=Sweep.forecast(8,181,8,0,-2,28,true);
  check(box.contains(8,181,8));
  check(!box.contains(8,181,18));
  check(!box.contains(Double.NaN,181,8));
  int swept=0;
  for(int i=0;i<500;i++){
   int dir=i%4;
   double near=12+random.nextDouble()*180,far=near+.92;
   double l=near*(random.nextDouble()*2.6-1.3),r=l+.6+random.nextDouble()*15;
   double b=near*(random.nextDouble()*2.6-1.3),t=b+.7+random.nextDouble()*12;
   Sweep s=new Sweep(0,0,0,random.nextDouble()*2,random.nextDouble(),random.nextDouble()*3,true);
   Coverage cells=new Coverage(s,c.depth);
   cells.add(dir,near,far,l,r,b,t);
   int w=Coverage.W,a=dir*w*w;
   for(int j=a;j<a+w*w;j++){
    if(c.depth[j]==Short.MAX_VALUE)continue;
    for(int k=0;k<4;k++){
     double u=(j%w+(k&1)-Coverage.HALF)/(double)Coverage.SCALE;
     double v=((j-a)/w+(k>>1)-Coverage.HALF)/(double)Coverage.SCALE;
     for(int p=0;p<8;p++){
      double x=((p&1)==0?-1:1)*(dir<2?s.rx():s.rz());
      double y=((p&2)==0?-1:1)*s.ry();
      double z=((p&4)==0?-1:1)*(dir<2?s.rz():s.rx());
      check(crosses(u,v,l-x,r-x,b-y,t-y,near-z,far-z));
      check(c.depth[j]/16d>=far-z);
      swept++;
     }
    }
   }
  }
  check(swept>100000);
  System.out.println("Passed "+swept+" swept-box corner rays with independent slab intersection");
  System.out.println("Passed edge, depth, direction, one-cell opening and "+checks+" corner-ray checks");
 }
}

