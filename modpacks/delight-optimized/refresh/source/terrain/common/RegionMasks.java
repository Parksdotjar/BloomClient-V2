package org.delight.culling;

import it.unimi.dsi.fastutil.longs.Long2ObjectOpenHashMap;
import net.caffeinemc.mods.sodium.client.render.chunk.LocalSectionIndex;
import net.minecraft.core.SectionPos;

/**
 * One visibility result. The worker writes one byte per section/pass in
 * Sodium's native local order. Once observed by a batch an array is immutable.
 * A batch can keep its own last byte array without retaining the entire job.
 */
final class RegionMasks {
 private static final class Pair {byte[] solid,cutout;}
 private final Long2ObjectOpenHashMap<Pair> regions=new Long2ObjectOpenHashMap<>();
 private int count;

 private static long key(int x,int y,int z){return SectionPos.asLong(x>>3,y>>2,z>>3);}
 int size(){return count;}

 // Each job visits each section once. Zero means unfiltered, including newly
 // visible regions outside the snapshot.
 void put(int x,int y,int z,int mask){
  long k=key(x,y,z);
  Pair p=regions.get(k);
  if(p==null){p=new Pair();regions.put(k,p);}
  int n=LocalSectionIndex.pack(x,y,z);
  if((mask&127)!=0){
   if(p.solid==null)p.solid=new byte[256];
   p.solid[n]=(byte)(mask&127);
  }
  if((mask&16256)!=0){
   if(p.cutout==null)p.cutout=new byte[256];
   p.cutout[n]=(byte)((mask>>>7)&127);
  }
  count++;
 }
 byte[] lookup(int x,int y,int z,int pass){
  Pair p=regions.get(key(x,y,z));
  return p==null?null:pass==0?p.solid:p.cutout;
 }

 // During publication the result is private. Later changes must leave the
 // exact bytes used to prepare any previous command buffer intact.
 boolean remove(long section,boolean published){
  int x=SectionPos.x(section),y=SectionPos.y(section),z=SectionPos.z(section);
  Pair p=regions.get(key(x,y,z));
  if(p==null)return false;
  int n=LocalSectionIndex.pack(x,y,z);
  boolean solid=p.solid!=null&&p.solid[n]!=0;
  boolean cutout=p.cutout!=null&&p.cutout[n]!=0;
  if(!solid&&!cutout)return false;
  if(solid){
   if(published)p.solid=p.solid.clone();
   p.solid[n]=0;
  }
  if(cutout){
   if(published)p.cutout=p.cutout.clone();
   p.cutout[n]=0;
  }
  count--;
  return true;
 }
}
