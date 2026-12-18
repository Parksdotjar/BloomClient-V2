package org.delight.culling.mix;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import net.caffeinemc.mods.sodium.client.render.SodiumWorldRenderer;
import net.caffeinemc.mods.sodium.client.render.chunk.ChunkRenderMatrices;
import org.delight.culling.Cull;
@Mixin(value=SodiumWorldRenderer.class,remap=false)
abstract class View {
 @Inject(method="prepareChunkRendering",at=@At("HEAD"))
 private void checkView(ChunkRenderMatrices m,double x,double y,double z,CallbackInfo ci){Cull.view(m);}
}
