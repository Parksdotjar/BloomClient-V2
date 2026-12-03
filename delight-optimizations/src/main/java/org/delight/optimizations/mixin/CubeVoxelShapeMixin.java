package org.delight.optimizations.mixin;

import net.minecraft.world.phys.shapes.CubePointRange;
import net.minecraft.world.phys.shapes.CubeVoxelShape;
import org.delight.optimizations.CubePointRanges;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

@Mixin(CubeVoxelShape.class)
abstract class CubeVoxelShapeMixin {
    @Redirect(
        method = "getCoords(Lnet/minecraft/core/Direction$Axis;)Lit/unimi/dsi/fastutil/doubles/DoubleList;",
        at = @At(value = "NEW", target = "(I)Lnet/minecraft/world/phys/shapes/CubePointRange;"),
        require = 0
    )
    private CubePointRange delight$reuseCoordinates(int parts) {
        return CubePointRanges.forParts(parts);
    }
}
