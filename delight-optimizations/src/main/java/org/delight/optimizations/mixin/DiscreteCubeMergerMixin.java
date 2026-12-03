package org.delight.optimizations.mixin;

import net.minecraft.world.phys.shapes.CubePointRange;
import net.minecraft.world.phys.shapes.DiscreteCubeMerger;
import org.delight.optimizations.CubePointRanges;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

@Mixin(DiscreteCubeMerger.class)
abstract class DiscreteCubeMergerMixin {
    @Redirect(
        method = "<init>(II)V",
        at = @At(value = "NEW", target = "(I)Lnet/minecraft/world/phys/shapes/CubePointRange;"),
        require = 0
    )
    private CubePointRange delight$reuseMergedCoordinates(int parts) {
        return CubePointRanges.forParts(parts);
    }
}
