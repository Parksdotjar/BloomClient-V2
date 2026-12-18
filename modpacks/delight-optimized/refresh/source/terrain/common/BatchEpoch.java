package org.delight.culling.mix;
import org.spongepowered.asm.mixin.*;
import net.caffeinemc.mods.sodium.client.gpu.device.batch.*;
import org.delight.culling.Epoch;
import org.delight.culling.Cull;
import net.caffeinemc.mods.sodium.client.render.chunk.region.RenderRegion;
import java.util.Arrays;
@Mixin(value={VKMultiDrawBatch.class,VKIndirectDrawBatch.class},remap=false)
abstract class BatchEpoch implements Epoch {
 @Unique private long phaseEpoch=Long.MIN_VALUE;
 @Unique private byte[] phaseFaces;

 // A region may disappear for many publications. Always compare against
 // the bytes that belong to this batch, not the last global result.
 public byte[] phaseSync(long gen,RenderRegion region,int pass){
  if(phaseEpoch!=gen){
   byte[] next=Cull.region(region.getChunkX(),region.getChunkY(),region.getChunkZ(),pass);
   MultiDrawBatch self=(MultiDrawBatch)(Object)this;
   if(self.isFilled&&!Arrays.equals(phaseFaces,next))self.clear();
   phaseFaces=next;
   phaseEpoch=gen;
  }
  return phaseFaces;
 }
}
