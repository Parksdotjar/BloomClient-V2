package org.delight.culling.mix;
import org.spongepowered.asm.mixin.*;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.*;
import net.caffeinemc.mods.sodium.client.render.chunk.compile.*;
import net.caffeinemc.mods.sodium.client.render.chunk.region.RenderRegionManager;
import net.caffeinemc.mods.sodium.client.render.chunk.UniformBufferManager;
import org.delight.culling.*;
import java.util.Collection;
@Mixin(value=RenderRegionManager.class,remap=false)
abstract class Upload {
 @Inject(method="uploadResults(Ljava/util/Collection;Lnet/caffeinemc/mods/sodium/client/render/chunk/UniformBufferManager;)V",at=@At("RETURN"))
 private void applied(Collection<BuilderTaskOutput> tasks,UniformBufferManager u,CallbackInfo ci){
  for(var task:tasks)if(task instanceof ChunkBuildOutput b && !b.section.isDisposed())
    Cull.store(b.section,((Carrier)b).phaseMesh());
 }
 @Inject(method="delete",at=@At("HEAD"))
 private void reset(CallbackInfo ci){Cull.reset();}
}

