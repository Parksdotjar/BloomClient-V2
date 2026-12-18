package org.delight.culling.mix;
import org.spongepowered.asm.mixin.*;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.*;
import net.caffeinemc.mods.sodium.client.render.chunk.*;
import net.caffeinemc.mods.sodium.client.render.chunk.region.RenderRegion;
import net.caffeinemc.mods.sodium.client.render.chunk.lists.ChunkRenderListIterable;
import net.caffeinemc.mods.sodium.client.render.chunk.terrain.*;
import net.caffeinemc.mods.sodium.client.render.viewport.CameraTransform;
import net.caffeinemc.mods.sodium.client.gpu.device.batch.MultiDrawBatch;
import org.delight.culling.*;
@Mixin(value=DefaultChunkRenderer.class,remap=false)
abstract class Filter {
 @Inject(method="prepare",at=@At("HEAD"))
 private void update(ChunkRenderListIterable lists,CameraTransform cam,boolean sorted,CallbackInfo ci){
  Cull.prepare(lists,cam);
 }
 @Redirect(method="prepare",at=@At(value="INVOKE",target="Lnet/caffeinemc/mods/sodium/client/render/chunk/region/RenderRegion;getCachedBatch(Lnet/caffeinemc/mods/sodium/client/render/chunk/terrain/TerrainRenderPass;)Lnet/caffeinemc/mods/sodium/client/gpu/device/batch/MultiDrawBatch;"))
 private MultiDrawBatch batch(RenderRegion r,TerrainRenderPass pass){
  MultiDrawBatch b=r.getCachedBatch(pass);
  int layer=pass==DefaultTerrainRenderPasses.SOLID?0:pass==DefaultTerrainRenderPasses.CUTOUT?1:-1;
  Cull.bind(layer>=0 && b instanceof Epoch e?e.phaseSync(Cull.generation,r,layer):null);
  return b;
 }
 @Redirect(method="fillCommandBuffer",at=@At(value="INVOKE",target="Lnet/caffeinemc/mods/sodium/client/render/chunk/DefaultChunkRenderer;getVisibleFaces(IIIIII)I"))
 private static int mask(int cx,int cy,int cz,int sx,int sy,int sz){
  int normal=DefaultChunkRenderer.getVisibleFaces(cx,cy,cz,sx,sy,sz);
  return Cull.filter(sx,sy,sz,normal);
 }
}
