package org.delight.culling.mix;
import org.spongepowered.asm.mixin.*;
import net.caffeinemc.mods.sodium.client.render.chunk.compile.ChunkBuildOutput;
import org.delight.culling.*;
@Mixin(value=ChunkBuildOutput.class,remap=false)
abstract class Output implements Carrier {
 @Unique private Mesh phaseSummary;
 public Mesh phaseMesh(){return phaseSummary;}
 public void phaseStore(Mesh m){phaseSummary=m;}
}

