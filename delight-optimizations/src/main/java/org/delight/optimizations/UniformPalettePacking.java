package org.delight.optimizations;

import net.minecraft.util.BitStorage;
import net.minecraft.util.ZeroBitStorage;
import net.minecraft.world.level.chunk.HashMapPalette;
import net.minecraft.world.level.chunk.Palette;
import net.minecraft.world.level.chunk.PaletteResize;
import net.minecraft.world.level.chunk.SingleValuePalette;

public final class UniformPalettePacking {
    private UniformPalettePacking() {}

    /** An empty native destination assigns ID zero to its first entry. */
    public static <T> boolean populateIfUniform(BitStorage storage, Palette<T> source, Palette<T> packed) {
        if (storage.getClass() != ZeroBitStorage.class || source.getClass() != SingleValuePalette.class
                || packed.getClass() != HashMapPalette.class || packed.getSize() != 0
                || (storage.getSize() != 64 && storage.getSize() != 4096)) {
            return false;
        }
        packed.idFor(source.valueFor(0), PaletteResize.noResizeExpected());
        return true;
    }
}
