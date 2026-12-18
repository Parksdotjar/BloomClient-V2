package org.delight.culling.mix;
import org.spongepowered.asm.mixin.*;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.*;
import net.caffeinemc.mods.sodium.client.render.chunk.RenderSection;
import net.caffeinemc.mods.sodium.client.render.chunk.region.RenderRegion;
import org.delight.culling.Cull;
@Mixin(value=RenderRegion.class,remap=false)
abstract class Remove {
 @Inject(method="removeSection",at=@At("HEAD"))
 private void removed(RenderSection s,CallbackInfo ci){Cull.store(s,null);}
}

