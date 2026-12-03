package org.delight.optimizations;

import net.minecraft.world.phys.shapes.CubePointRange;

public final class CubePointRanges {
    private static final CubePointRange[] COMMON = createCommonRanges();

    private CubePointRanges() {}

    private static CubePointRange[] createCommonRanges() {
        CubePointRange[] ranges = new CubePointRange[32];
        for (int i = 0; i < ranges.length; i++) {
            ranges[i] = new CubePointRange(i + 1);
        }
        return ranges;
    }

    public static CubePointRange forParts(int parts) {
        if (parts > 0 && parts <= COMMON.length) {
            return COMMON[parts - 1];
        }
        return new CubePointRange(parts);
    }
}
