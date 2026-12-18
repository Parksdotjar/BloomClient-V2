package org.delight.culling;

import java.util.*;
import it.unimi.dsi.fastutil.longs.Long2ObjectOpenHashMap;

/**
 * Rasterize interior planes through the opaque voxels. Each column holds 64
 * vertical occupancy bits. Bands overlap by one section, so a continuous
 * wall can cover a moving eye even when its footprint crosses section seams.
 * All scratch storage belongs to the single visibility worker.
 */
final class Slabs {
 private static final int STRIDE=1024, HALF=STRIDE/2;
 private final long[] columns=new long[16*STRIDE];
 private final Long2ObjectOpenHashMap<ArrayList<Mesh>> bands=new Long2ObjectOpenHashMap<>();
 // One bit per horizontal section. A ray footprint touching an empty section
 // cannot be certified by this plane. Project only contiguous occupied spans.
 private final long[] occupied=new long[16];
 private final ArrayDeque<ArrayList<Mesh>> pool=new ArrayDeque<>();
 private void assign(int plane,int band,Mesh mesh){
  long key=((long)plane<<32)|(band&0xffffffffL);
  ArrayList<Mesh> group=bands.get(key);
  if(group==null){
   group=pool.pollFirst();
   if(group==null)group=new ArrayList<>();
   bands.put(key,group);
  }
  group.add(mesh);
 }
 void rasterize(Coverage c,List<Mesh> list,double radius){
  try{
   rasterizeAxes(c,list,radius);
  }catch(RuntimeException|Error failure){
   // Never carry a partial band into another proof after an aborted job.
   bands.clear();Arrays.fill(columns,0L);Arrays.fill(occupied,0L);
   throw failure;
  }
 }
 private void rasterizeAxes(Coverage c,List<Mesh> list,double radius){
  Sweep eye=c.eye;
  for(int axis=0;axis<2;axis++){
   boolean z=axis==0;
   double forward=z?eye.z():eye.x(),side=z?eye.x():eye.z();
   double along=z?eye.rz():eye.rx(),across=z?eye.rx():eye.rz();
   int origin=((int)Math.floor(side/16))*16-HALF;
   for(Mesh m:list){
    if(!Coverage.inRange(m,eye,radius))continue;
    int plane=z?m.z():m.x();
    double f=Math.abs(16*plane+8-forward);
    double h=Math.abs(16*(z?m.x():m.z())+8-side);
    if(h>1.5*f+24+across+2*along)continue;
    int band=Math.floorDiv(m.y(),3);
    assign(plane,band,m);
    if(m.y()==band*3)assign(plane,band-1,m);
   }
   for(var it=bands.long2ObjectEntrySet().fastIterator();it.hasNext();){
    var entry=it.next();
    int plane=(int)(entry.getLongKey()>>32),band=(int)entry.getLongKey();
    ArrayList<Mesh> group=entry.getValue();
    for(int n=0;n<group.size();n++){
     Mesh m=group.get(n);
     int h=16*(z?m.x():m.z())-origin,shift=16*(m.y()-band*3);
     if(h<0||h>STRIDE-16)continue;
     short[] bits=m.opaque();
     for(int row=0;row<16;row++){
      int j=STRIDE*row+h;
      int any=0,offset=z?16*row:row,stride=z?1:16;
      for(int i=0;i<16;i++){
       int value=bits[offset+i*stride]&65535;
       any|=value;
       columns[j+i]|=(long)value<<shift;
      }
      if(any!=0)occupied[row]|=1L<<(h>>4);
     }
    }
    if(pool.size()<512&&group.size()<=256){
     group.clear();
     pool.addLast(group);
    }
    for(int row=0;row<16;row++){
     long mask=occupied[row];if(mask==0)continue;
     occupied[row]=0;
     double depth=plane*16+row+.5-forward;
     int dir=2*axis+(depth<0?1:0);
     int start=row*STRIDE;
     double near=Math.abs(depth)-along,far=Math.abs(depth)+along;
     while(mask!=0){
      int a=Long.numberOfTrailingZeros(mask);
      int b=a+Long.numberOfTrailingZeros(~(mask>>>a));
      int first=a*16,end=b*16;
      if(near>=4&&far<640)project(c,dir,start,first,end,near,far,side-origin,across,48*band-eye.y());
      Arrays.fill(columns,start+first,start+end,0L);
      mask=b==64?0:mask&(-1L<<b);
     }
    }
   }
   bands.clear();
  }
 }

 private void project(Coverage c,int dir,int row,int first,int end,double near,double far,double side,double across,double y){
  // Every eye and every ray in this angular cell crosses the chosen plane
  // inside [left,right]. Only vertical runs shared by ALL those columns count.
  double margin=c.eye.ry()+Coverage.EPS;
  // Vertical chart slopes cover [-1.5,1.5]. Any span outside this interval
  // even at maximum depth would be clipped to zero height below.
  if(y+64-margin<=-1.5*far||y+margin>=1.5*far)return;
  double pad=across+Coverage.EPS;
  int begin=Math.max(0,c.lower(Coverage.lo(first-side-pad,near,far)));
  int limit=Math.min(c.width,c.upper(Coverage.hi(end-side+pad,near,far)));
  long previous=0;
  int from=begin;
  for(int u=begin;u<=limit;u++){
   long bits=0;
   if(u<limit){
    double delta=u-c.half;
    int left=(int)Math.floor(side-pad+delta*(delta<0?far:near)/c.scale);
    int right=(int)Math.floor(side+pad+(delta+1)*(delta+1<0?near:far)/c.scale);
    if(left>=first&&right<end){
     bits=columns[row+left];
     for(int i=left+1;i<=right&&bits!=0;i++)bits&=columns[row+i];
    }
   }
   if(bits==previous)continue;
   while(previous!=0){
    int bottom=Long.numberOfTrailingZeros(previous);
    int top=bottom+Long.numberOfTrailingZeros(~(previous>>>bottom));
    previous=top==64?0:previous&(-1L<<top);
    int v0=Math.max(0,c.upper(Coverage.hi(y+bottom+margin,near,far)));
    int v1=Math.min(c.width,c.lower(Coverage.lo(y+top-margin,near,far)));
    c.fill(dir,from,u,v0,v1,far);
   }
   from=u;previous=bits;
  }
 }
}


