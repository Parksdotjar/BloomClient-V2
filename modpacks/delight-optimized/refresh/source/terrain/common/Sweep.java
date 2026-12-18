package org.delight.culling;

/** World-space box of eye points. The prediction only chooses work, never visibility. */
record Sweep(double x,double y,double z,double rx,double ry,double rz,boolean moving) {
 boolean contains(double a,double b,double c){
  return Math.abs(a-x)<=rx && Math.abs(b-y)<=ry && Math.abs(c-z)<=rz;
 }
 static Sweep point(double x,double y,double z){return new Sweep(x,y,z,0,0,0,false);}
 static Sweep forecast(double x,double y,double z,double dx,double dy,double dz,boolean moving){
  if(!moving)return new Sweep(x,y,z,.004,.004,.004,false);
  return forecast(x,y,z,dx,dy,dz,.060);
 }
 static Sweep forecast(double x,double y,double z,double dx,double dy,double dz,double lead){
  // Include lateral head motion on foot. Faster flight needs more room along its trajectory.
  boolean fast=dx*dx+dy*dy+dz*dz>90;
  double pad=fast?.08:.17;
  return new Sweep(x+lead*dx,y+lead*dy,z+lead*dz,
    pad+(lead+.008)*Math.abs(dx),pad+(lead+.008)*Math.abs(dy),pad+(lead+.008)*Math.abs(dz),true);
 }
}
