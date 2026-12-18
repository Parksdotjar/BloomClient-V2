package org.delight.culling;

import java.util.*;
import net.caffeinemc.mods.sodium.client.render.chunk.LocalSectionIndex;
import net.minecraft.core.SectionPos;

public final class RegionMasksTest {
 static void check(boolean value){if(!value)throw new AssertionError();}
 public static void main(String[] args){
  Random rng=new Random(26501);
  int checks=0;
  for(int j=0;j<64;j++){
   int x=rng.nextInt(-200000,200001)*8,y=rng.nextInt(-4,5)*4,z=rng.nextInt(-200000,200001)*8;
   RegionMasks a=new RegionMasks(), b=new RegionMasks();
   int[] expected=new int[256];
   for(int n=0;n<256;n++){
    int mask=rng.nextInt(1,16384);
    int sx=x+LocalSectionIndex.unpackX(n),sy=y+LocalSectionIndex.unpackY(n),sz=z+LocalSectionIndex.unpackZ(n);
    a.put(sx,sy,sz,mask);
    b.put(sx,sy,sz,mask);
    expected[n]=mask;
   }
   check(a.size()==256);
   check(a.lookup(x-1,y,z,0)==null&&a.lookup(x,y-1,z,0)==null&&a.lookup(x,y,z+8,0)==null);
   byte[] solid=a.lookup(x,y,z,0),cutout=a.lookup(x,y,z,1);
   check(Arrays.equals(solid,b.lookup(x,y,z,0))&&Arrays.equals(cutout,b.lookup(x,y,z,1)));
   for(int n=0;n<256;n++){
    int sx=x+LocalSectionIndex.unpackX(n),sy=y+LocalSectionIndex.unpackY(n),sz=z+LocalSectionIndex.unpackZ(n);
    check((solid[n]|(cutout[n]<<7))==expected[n]);
    long key=SectionPos.asLong(sx,sy,sz);
    check(a.remove(key,true)&&!a.remove(key,true));
    check(b.remove(key,false));
    check(a.lookup(x,y,z,0)[n]==0&&a.lookup(x,y,z,1)[n]==0);
    check((solid[n]|(cutout[n]<<7))==expected[n]);
    checks++;
   }
   check(a.size()==0&&b.size()==0);
   check(!Arrays.equals(solid,a.lookup(x,y,z,0))&&!Arrays.equals(cutout,a.lookup(x,y,z,1)));
  }
  RegionMasks c=new RegionMasks();
  c.put(-1,-1,-1,127<<7);
  check(c.lookup(-8,-4,-8,0)==null&&c.lookup(-8,-4,-8,1)[255]==127);
  System.out.println("Passed "+checks+" section packing, pass separation and publication mutation checks");
 }
}
