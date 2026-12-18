package org.delight.culling;

/**
 * Render-thread policy for deciding whether and when to run the worker.
 * It cannot mark a single face hidden. Lower budgets always allow more draws.
 */
final class WorkBudget {
 static final long MS=1_000_000L;
 static final long PROBE=250*MS;
 private static final double FAST=14, SLOW=9;
 private static final int LIGHT=1024, HEAVY=1344;
 private static final long LIGHT_VERTICES=3_000_000L, HEAVY_VERTICES=4_000_000L;
 private boolean fast,bypass,compact;
 private long nextProbe;
 private double costMs,affected=1;

 void reset(){
  fast=bypass=compact=false;nextProbe=0;costMs=0;affected=1;
 }
 void motion(double speedSquared){
  if(!Double.isFinite(speedSquared)||speedSquared<SLOW*SLOW){
   fast=bypass=compact=false;nextProbe=0;
  }else if(speedSquared>=FAST*FAST)fast=true;
 }
 boolean compact(){return compact;}
 boolean bypass(){return bypass;}
 boolean waiting(long now){return bypass&&now<nextProbe;}

 // Measure both kinds of work. A short render list can still contain dense
 // meshes. The vertex count is pre-facing, not a claim about GPU time.
 boolean allow(int sections,long vertices,long now){
  if(!fast){bypass=compact=false;return true;}
  // A medium-sized sweeping view still has useful blockers. Scale the
  // coverage work down before giving up on it altogether.
  if(compact){
   if(sections>=HEAVY||vertices>=HEAVY_VERTICES)compact=false;
  }else if(sections<=LIGHT&&vertices<=LIGHT_VERTICES){
   compact=true;
  }
  if(bypass){
   if(sections>=360||vertices>=900_000L)bypass=false;
  }else if(sections<=240&&vertices<=600_000L)bypass=true;
  if(bypass)nextProbe=now+PROBE;
  return !bypass;
 }

 // Include late and invalidated jobs in the cost estimate. Only completed
 // usable masks can inform how often the result affects a section.
 void completed(long elapsedNs,int affectedSections,int sections){
  double ms=Math.min(200,Math.max(0,elapsedNs)/(double)MS);
  costMs=costMs==0?ms:.75*costMs+.25*ms;
  if(affectedSections>=0&&sections>0)
   affected=.65*affected+.35*Math.min(1.0,affectedSections/(double)sections);
 }

 // Give a useful job roughly 40% of one worker's time at most in steady
 // motion. A low-yield view gets less. Clamp the prediction horizon to
 // limit the loss of precision at speed. Safety always takes precedence.
 long interval(int sections){
  // Amortize command invalidation over a longer certified sweep in light flight.
  if(compact)return (long)(MS*Math.clamp(costMs*6.0,80,108));
  double floor=sections<1400?112:80;
  double target=.23+.17*Math.min(1,affected/.55);
  double interval=Math.max(floor,costMs/target);
  return (long)(Math.min(fast?122:165,interval)*MS);
 }
 double lookahead(){return compact?Math.clamp(costMs*.0015,.010,.026):Math.clamp(costMs*.0012,.025,.068);}
}
