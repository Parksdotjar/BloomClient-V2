package org.delight.optimizations.mixin;

import net.minecraft.util.BitStorage;
import net.minecraft.world.level.chunk.Palette;
import net.minecraft.world.level.chunk.PalettedContainer;
import org.delight.optimizations.UniformPalettePacking;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

@Mixin(PalettedContainer.class)
abstract class PalettedContainerMixin {
    // The modern pack method discards these or reads them into a separate packed long[].
    // Keep both arrays private to this call site. Neither is given to a palette.
    @Unique private static final int[] delight$zeroBlockIndices = new int[4096];
    @Unique private static final int[] delight$zeroBiomeIndices = new int[64];

    @Shadow
    private static <T> int[] reencodeContents(BitStorage storage, Palette<T> source, Palette<T> packed) {
        throw new AssertionError();
    }

    @Redirect(
        method = "pack(Lnet/minecraft/world/level/chunk/Strategy;)Lnet/minecraft/world/level/chunk/PalettedContainerRO$PackedData;",
        at = @At(value = "INVOKE", target = "Lnet/minecraft/world/level/chunk/PalettedContainer;reencodeContents(Lnet/minecraft/util/BitStorage;Lnet/minecraft/world/level/chunk/Palette;Lnet/minecraft/world/level/chunk/Palette;)[I"),
        require = 0
    )
    private <T> int[] delight$packSection(BitStorage storage, Palette<T> source, Palette<T> packed) {
        if (UniformPalettePacking.populateIfUniform(storage, source, packed)) {
            return storage.getSize() == 4096 ? delight$zeroBlockIndices : delight$zeroBiomeIndices;
        }
        return reencodeContents(storage, source, packed);
    }
}
