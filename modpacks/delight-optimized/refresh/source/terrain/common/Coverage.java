package org.delight.culling;
import java.util.*;

// Four horizontal slope charts, with conservative coverage over complete
// angular cells. Uncovered cells have infinite blocker distance.
public final class Coverage {
 static final int SCALE=192, HALF=288, W=2*HALF;
 static final double EPS=0.04;
 final short[] depth;
 final Sweep eye;
 final int scale,half,width;
 Coverage(Sweep eye,short[] scratch){this(eye,scratch,false);}
 Coverage(Sweep eye,short[] scratch,boolean compact){
  scale=compact?128:SCALE;half=scale*3/2;width=half*2;
  this.eye=eye;eyeX=eye.x();eyeY=eye.y();eyeZ=eye.z();
  depth=scratch;Arrays.fill(depth,0,4*width*width,Short.MAX_VALUE);
 }
 final double eyeX,eyeY,eyeZ;
 Coverage(double x,double y,double z){this(Sweep.point(x,y,z),new short[4*W*W]);}
 static double lo(double x,double a,double b){return x/(x<0?a:b);}
 static double hi(double x,double a,double b){return x/(x<0?b:a);}
 int lower(double x){return (int)Math.floor(x*scale)+half;}
 int upper(double x){return (int)Math.ceil(x*scale)+half;}
 // Every horizontal ray in this interval crosses the footprint. Require
 // vertical coverage at both extremes, hence at every intermediate depth.
 void add(int dir,double near,double far,double left,double right,double bottom,double top){
  // Intersect the projected blocker for every possible eye. For a fixed
  // horizontal edge its projected extreme is monotone in depth. Requiring
  // both endpoint positions is sufficient, even across the center line.
  double side=dir<2?eye.rx():eye.rz(),along=dir<2?eye.rz():eye.rx();
  left+=side;right-=side;bottom+=eye.ry();top-=eye.ry();
  if(near-along<4||near>=600||far<=near||top<=bottom)return;
  int u0=Math.max(0,upper(Math.max(lo(left,near-along,far-along),lo(left,near+along,far+along))));
  int u1=Math.min(width,lower(Math.min(hi(right,near-along,far-along),hi(right,near+along,far+along))));
  int v0=Math.max(0,upper(hi(bottom,near-along,far+along)));
  int v1=Math.min(width,lower(lo(top,near-along,far+along)));
  fill(dir,u0,u1,v0,v1,far+along);
 }
 void fill(int dir,int u0,int u1,int v0,int v1,double far){
  if(u1<=u0||v1<=v0)return;
  short d=(short)Math.ceil(far*16);
  for(int v=v0;v<v1;v++){
   int start=(dir*width+v)*width+u0,end=start+u1-u0;
   for(int i=start;i<end;i++)if(d<depth[i])depth[i]=d;
  }
 }
 void occluders(Mesh m){
  short[] vox=m.opaque();if(vox==null)return;
  double xx=m.x()*16-eyeX,yy=m.y()*16-eyeY,zz=m.z()*16-eyeZ;
  for(int axis=0;axis<2;axis++){
   double f=axis==0?zz:xx,h=axis==0?xx:zz;
   if(Math.abs(f+8)<4||Math.abs(h+8)>1.5*Math.abs(f+8)+24)continue;
   int sign=f+8>=0?1:-1,dir=axis*2+(sign<0?1:0);
   for(int row=0;row<16;row++){
    double near=sign*(f+row+(sign<0?1:0));
    if(near<4)continue;
    for(int k=0;k<16;){
     int idx=axis==0?row*16+k:k*16+row,step=axis==0?1:16;
     int bits=vox[idx]&65535,begin=k++;
     if(bits==0)continue;
     while(k<16&&(vox[idx+(k-begin)*step]&65535)==bits)k++;
     while(bits!=0){
      int start=Integer.numberOfTrailingZeros(bits);
      int end=start+Integer.numberOfTrailingZeros(~(bits>>>start));
      bits&=(-1<<end);
      add(dir,near+EPS,near+1-EPS,h+begin+EPS,h+k-EPS,yy+start+EPS,yy+end-EPS);
     }
    }
   }
  }
 }
 boolean covered(int dir,double near,double far,double left,double right,double bottom,double top){
  if(near<24)return false;
  int u0=lower(lo(left,near,far)),u1=upper(hi(right,near,far));
  int v0=lower(lo(bottom,near,far)),v1=upper(hi(top,near,far));
  if(u0<0||v0<0||u1>width||v1>width||u1<=u0||v1<=v0)return false;
  int d=(int)Math.floor(near*16);
  for(int v=v0;v<v1;v++){
   int start=(dir*width+v)*width+u0,end=start+u1-u0;
   for(int i=start;i<end;i++)if(depth[i]>=d)return false;
  }
  return true;
 }
 static boolean inRange(Mesh m,Sweep eye,double radius){
  double dx=m.x()*16+8-eye.x(),dz=m.z()*16+8-eye.z();
  return m.opaque()!=null && dx*dx+dz*dz<=radius*radius;
 }
 boolean hidden(Mesh m,int j){
  var b=m.boxes();
  double x=m.x()*16-eyeX,z=m.z()*16-eyeZ,y=m.y()*16-eyeY;
  boolean forwardZ=Math.abs(z+8)>=Math.abs(x+8);
  double f=forwardZ?z:x,h=forwardZ?x:z;
  int fi=forwardZ?j+2:j,si=forwardZ?j:j+2;
  boolean neg=f+8<0;
  int dir=(forwardZ?0:2)+(neg?1:0);
  double near=(neg?-f-b[fi+3]:f+b[fi])-EPS,far=(neg?-f-b[fi]:f+b[fi+3])+EPS;
  // Minkowski expansion bounds every projected point of this mesh over
  // the same set of eye positions, including every position between ticks.
  double side=forwardZ?eye.rx():eye.rz(),along=forwardZ?eye.rz():eye.rx();
  near-=along;far+=along;
  double l=h+b[si]-EPS-side,r=h+b[si+3]+EPS+side;
  double bot=y+b[j+1]-EPS-eye.ry(),top=y+b[j+4]+EPS+eye.ry();
  if(covered(dir,near,far,l,r,bot,top))return true;
  // Only refine loose bounds on the depth axis.
  if(near<24||far-near<4)return false;
  double mid=(near+far)*.5;
  return covered(dir,near,mid,l,r,bot,top)&&covered(dir,mid,far,l,r,bot,top);
 }
 RegionMasks build(List<Mesh> list,double radius,Slabs raster){
  var out=new RegionMasks();
  if(eye.moving())raster.rasterize(this,list,radius);
  else for(var m:list)if(inRange(m,eye,radius))occluders(m);
  for(var m:list){
   int mask=0;
   for(int g=0;g<14;g++){
    int j=g*6;
    if(m.boxes()[j]<=m.boxes()[j+3] && hidden(m,j))mask|=1<<g;
   }
   if(mask!=0)out.put(m.x(),m.y(),m.z(),mask);
  }
  return out;
 }
}
