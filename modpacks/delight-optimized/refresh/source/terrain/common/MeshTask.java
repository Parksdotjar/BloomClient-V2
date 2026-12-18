package org.delight.culling.mix;
import org.spongepowered.asm.mixin.*;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.*;
import net.caffeinemc.mods.sodium.client.render.chunk.compile.ChunkBuildOutput;
import net.caffeinemc.mods.sodium.client.render.chunk.compile.tasks.ChunkBuilderMeshingTask;
import net.caffeinemc.mods.sodium.client.render.chunk.occlusion.DirectionalVisGraph;
import org.delight.culling.*;
@Mixin(value=ChunkBuilderMeshingTask.class,remap=false)
abstract class MeshTask {
 @Unique private short[] phaseOpaque;
 @Unique private static final String PHASE_EXEC="execute(Lnet/caffeinemc/mods/sodium/client/render/chunk/compile/ChunkBuildContext;Lnet/caffeinemc/mods/sodium/client/util/task/CancellationToken;)Lnet/caffeinemc/mods/sodium/client/render/chunk/compile/ChunkBuildOutput;";
 @Redirect(method=PHASE_EXEC,at=@At(value="INVOKE",target="Lnet/caffeinemc/mods/sodium/client/render/chunk/occlusion/DirectionalVisGraph;setOpaque(III)V"))
 private void opaque(DirectionalVisGraph g,int x,int y,int z){
  g.setOpaque(x,y,z);
  if(phaseOpaque==null)phaseOpaque=new short[256];
  phaseOpaque[(x&15)+16*(z&15)]|=(short)(1<<(y&15));
 }
 @Inject(method=PHASE_EXEC,at=@At("RETURN"))
 private void summarize(CallbackInfoReturnable<ChunkBuildOutput> ci){
  var b=ci.getReturnValue();
  if(b!=null)((Carrier)b).phaseStore(Mesh.capture(b,phaseOpaque));
  phaseOpaque=null;
 }
}

