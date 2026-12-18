package org.delight.culling;
import java.nio.*;
import java.util.*;
import net.caffeinemc.mods.sodium.client.render.chunk.compile.ChunkBuildOutput;
import net.caffeinemc.mods.sodium.client.render.chunk.terrain.DefaultTerrainRenderPasses;
import net.caffeinemc.mods.sodium.client.render.chunk.data.BuiltSectionMeshParts;
import net.minecraft.core.SectionPos;
// Immutable across the meshing, render and coverage workers. No native buffers escape the meshing task.
public record Mesh(int x,int y,int z, short[] opaque,float[] boxes,int vertices) {
 public long key(){return SectionPos.asLong(x,y,z);}
 public static Mesh capture(ChunkBuildOutput b,short[] opaque){
  var solid=b.getMesh(DefaultTerrainRenderPasses.SOLID);
  var cut=b.getMesh(DefaultTerrainRenderPasses.CUTOUT);
  if(solid==null && cut==null)return null;
  float[] a=new float[14*6];
  for(int i=0;i<a.length;i+=6){Arrays.fill(a,i,i+3,100f);Arrays.fill(a,i+3,i+6,-100f);}
  int ns=bounds(solid,a,0), nc=bounds(cut,a,42);
  if(ns<0||nc<0)return null;
  var s=b.section;
  return new Mesh(s.getChunkX(),s.getChunkY(),s.getChunkZ(),ns>0?opaque:null,a,ns+nc);
 }
 static int bounds(BuiltSectionMeshParts mesh,float[] a,int base){
  if(mesh==null)return 0;
  ByteBuffer b=mesh.getVertexData().getDirectBuffer().duplicate().order(ByteOrder.nativeOrder());
  int[] seg=mesh.getVertexSegments();
  int off=0;
  for(int i=0;i<seg.length;i+=2){
   int count=seg[i]; if(count==0)continue;
   int f=seg[i+1];if(f<0||f>6||count<0||count>(b.limit()-off)/20)return -1;
   int j=base+6*f;
   for(int n=0;n<count;n++,off+=20){
    int hi=b.getInt(off),lo=b.getInt(off+4);
    for(int k=0;k<3;k++,hi>>>=10,lo>>>=10){
     float v=(((hi&1023)<<10)|(lo&1023))/32768f-8;
     a[j+k]=Math.min(a[j+k],v);a[j+3+k]=Math.max(a[j+3+k],v);
    }
   }
  }
  return off==b.limit()?off/20:-1;
 }
}

