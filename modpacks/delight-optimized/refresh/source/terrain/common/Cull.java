package org.delight.culling;

import java.util.*;
import java.util.concurrent.*;
import it.unimi.dsi.fastutil.longs.*;
import net.minecraft.core.SectionPos;
import net.caffeinemc.mods.sodium.client.render.chunk.*;
import net.caffeinemc.mods.sodium.client.render.chunk.lists.ChunkRenderListIterable;
import net.caffeinemc.mods.sodium.client.render.viewport.CameraTransform;
import org.joml.Matrix4f;
import org.joml.Vector3f;

/** All state except the worker's scratch array is owned by the render thread. */
public final class Cull {
 private static final Long2ObjectOpenHashMap<Mesh> live=new Long2ObjectOpenHashMap<>();
 private static final ExecutorService worker=new ThreadPoolExecutor(0,1,10L,TimeUnit.SECONDS,new ArrayBlockingQueue<>(1),r->{
  Thread t=new Thread(r,"Delight visibility");t.setDaemon(true);return t;
 });
 private static final Slabs raster=new Slabs();
 private static final WorkBudget budget=new WorkBudget();
 private static final short[] scratch=new short[4*Coverage.W*Coverage.W];
 private static final boolean metrics=Boolean.getBoolean("delight.culling.metrics");
 private static final Matrix4f transform=new Matrix4f();
 private static final Vector3f offset=new Vector3f();
 private static final class Job {
  final Sweep eye;
  final double radius;
  final long started,revision,refresh;
  final int sections;
  final LongOpenHashSet changed=new LongOpenHashSet();
  boolean stale;
  CompletableFuture<RegionMasks> work;
  RegionMasks masks;
  Job(Sweep eye,double radius,long now,long refresh,int sections){
   this.refresh=refresh;this.sections=sections;
   this.eye=eye;this.radius=radius;started=now;revision=version;
  }
 }
 private static Job pending,active;
 private static long version,lastEdit,lastMotion,lastSample;
 private static double x,y,z,vx,vy,vz;
 private static byte[] bound;
 public static int builds,retired;
 public static boolean enabled=true;
 public static long generation;
 public static boolean ready(){return active!=null;}
 public static long revision(){return version;}
 public static int resident(){return live.size();}
 public static void toggle(boolean value){
  if(enabled!=value){enabled=value;generation++;}
 }

 public static void view(ChunkRenderMatrices matrices){
  // Bob and other camera effects can translate the eye in the projection.
  // The apex of the final perspective frustum is the actual ray origin.
  transform.set(matrices.projection()).mul(matrices.modelView()).perspectiveOrigin(offset);
 }
 private static void retire(){
  if(active!=null){active=null;generation++;retired++;}
 }
 public static void invalidate(){
  retire();
  if(pending!=null)pending.stale=true;
  version++;lastSample=0;budget.reset();
 }
 public static void reset(){live.clear();invalidate();}
 public static void store(RenderSection s,Mesh mesh){
  long key=SectionPos.asLong(s.getChunkX(),s.getChunkY(),s.getChunkZ());
  Mesh old=mesh==null?live.remove(key):live.put(key,mesh);
  if(mesh==old)return;
  boolean opacity=old==null||mesh==null||!Arrays.equals(old.opaque(),mesh.opaque());
  if(!opacity&&Arrays.equals(old.boxes(),mesh.boxes()))return;
  version++;lastEdit=System.nanoTime();
  if(old==null)return; // Additions can never have contributed to a previous proof.
  // A replaced target must draw normally until tested again. Sodium already
  // clears its region batch on upload. A lost blocker can affect *other*
  // regions too, so that change must retire the entire dependent result.
  if(active!=null){
   if(opacity&&Coverage.inRange(old,active.eye,active.radius))retire();
   else if(active.masks.remove(key,true))generation++;
  }
  if(pending!=null&&!pending.stale){
   if(opacity&&Coverage.inRange(old,pending.eye,pending.radius))pending.stale=true;
   else pending.changed.add(key);
  }
 }
 public static byte[] region(int x,int y,int z,int pass){
  return !enabled||active==null?null:active.masks.lookup(x,y,z,pass);
 }
 public static void bind(byte[] masks){bound=masks;}
 public static int filter(int sx,int sy,int sz,int original){
  return bound==null?original:original&~bound[LocalSectionIndex.pack(sx,sy,sz)];
 }

 private static void sample(CameraTransform cam,long now){
  if(lastSample==0 || now-lastSample>250_000_000L){
   vx=vy=vz=0;lastMotion=now;budget.reset();
  }else{
   if(now-lastSample<42_000_000L)return;
   double dt=1e9/(now-lastSample);
   vx=(cam.x-x)*dt;vy=(cam.y-y)*dt;vz=(cam.z-z)*dt;
   if(vx*vx+vy*vy+vz*vz>.001)lastMotion=now;
  }
  x=cam.x;y=cam.y;z=cam.z;lastSample=now;
  budget.motion(vx*vx+vy*vy+vz*vz);
 }

 private static List<Mesh> snapshot(ChunkRenderListIterable lists,boolean moving){
  // At rest, prepare all directions once so turns are free. While moving
  // prioritize the current view. Any newly visible target draws by default.
  if(!moving)return new ArrayList<>(live.values());
  var result=new ArrayList<Mesh>(live.size()/4);
  for(var it=lists.iterator(false);it.hasNext();){
   var list=it.next();var r=list.getRegion();
   var a=list.sectionsWithGeometryIterator(false);
   if(a==null)continue;
   while(a.hasNext()){
    int n=a.nextByteAsInt();
    Mesh m=live.get(SectionPos.asLong(r.getChunkX()+LocalSectionIndex.unpackX(n),
      r.getChunkY()+LocalSectionIndex.unpackY(n),r.getChunkZ()+LocalSectionIndex.unpackZ(n)));
    if(m!=null)result.add(m);
   }
  }
  return result;
 }

 public static void prepare(ChunkRenderListIterable lists,CameraTransform cam){
  double ex=cam.x+offset.x,ey=cam.y+offset.y,ez=cam.z+offset.z;
  if(!Double.isFinite(ex+ey+ez)||live.isEmpty()||
     !com.mojang.blaze3d.systems.RenderSystem.getDevice().getDeviceInfo().backendName().equalsIgnoreCase("Vulkan")){
   retire();return;
  }
  long now=System.nanoTime();
  sample(cam,now);
  boolean moving=now-lastMotion<125_000_000L;
  // Test the actual eye before any batch lookup, regardless of prediction,
  // completion time, view direction, frame rate or teleport distance.
  if(active!=null&&!active.eye.contains(ex,ey,ez))retire();
  if(pending!=null){
   if(!pending.work.isDone())return;
   Job j=pending;pending=null;
   if(!j.stale&&!j.work.isCompletedExceptionally()&&j.eye.contains(ex,ey,ez)){
    j.masks=j.work.join();j.work=null;
    for(var it=j.changed.iterator();it.hasNext();)j.masks.remove(it.nextLong(),false);
    j.changed.clear();
    active=j;generation++;builds++;
    if(metrics&&(builds%15==0||!j.eye.moving()))System.out.println("MASK builds="+builds+" retired="+retired+" live="+live.size()+" reject="+j.masks.size()+" ms="+(now-j.started)/1e6+" eye="+j.eye+" bob="+offset);
   }
   if(j.eye.moving())budget.completed(now-j.started,j.masks==null?-1:j.masks.size(),j.sections);
  }
  if(budget.waiting(now))return;
  if(active!=null){
   if(!moving&&!active.eye.moving()&&(active.revision==version||now-lastEdit<200_000_000L))return;
   // This hint can request the replacement sooner, never after expiry.
   double ahead=budget.lookahead();
   if(moving&&active.eye.moving()&&now-active.started<active.refresh&&
      active.eye.contains(cam.x+ahead*vx,cam.y+ahead*vy,cam.z+ahead*vz))return;
  }
  // Leave the streaming fringe out of the blocker set. It can still benefit
  // from culling as a target. Exterior churn cannot invalidate interior proofs.
  int rd=net.minecraft.client.Minecraft.getInstance().options.getEffectiveRenderDistance();
  double radius=Math.max(32,(rd-3)*16);
  List<Mesh> list=snapshot(lists,moving);
  long refresh=0;
  Sweep box;
  if(moving){
   long vertices=0;
   for(Mesh mesh:list)vertices+=mesh.vertices();
   boolean was=budget.bypass();
   boolean allow=budget.allow(list.size(),vertices,now);
   if(metrics&&was!=budget.bypass())System.out.println("BUDGET bypass="+budget.bypass()+" sections="+list.size()+" vertices="+vertices);
   if(!allow){
    // No pending result remains. Bump the batch epoch as we drop the
    // previous mask so untouched regions draw all normal faces too.
    retire();
    return;
   }
   refresh=budget.interval(list.size());
   double lead=.5*(refresh*1e-9+budget.lookahead());
   box=Sweep.forecast(cam.x,cam.y,cam.z,vx,vy,vz,lead);
  }else box=Sweep.forecast(ex,ey,ez,0,0,0,false);
  boolean compact=moving&&budget.compact();
  // Permit blockers a little farther out in small views. The same radius
  // is used for both the proof and change invalidation.
  double cutoff=compact?Math.max(32,(rd-1.5)*16):radius;
  pending=new Job(box,cutoff,now,refresh,list.size());
  if(metrics&&compact&&builds%25==0)System.out.println("BUDGET compact sections="+list.size()+" refreshMs="+refresh/1e6);
  pending.work=CompletableFuture.supplyAsync(()->new Coverage(box,scratch,compact).build(list,cutoff,raster),worker);
 }
}
