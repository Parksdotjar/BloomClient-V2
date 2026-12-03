package org.delight.optimizations;

import java.lang.management.ManagementFactory;
import net.minecraft.world.phys.shapes.CubePointRange;

public final class CubePointRangesTest {
    private static volatile CubePointRange escaped;

    public static void main(String[] args) {
        for (int parts = 1; parts <= 64; parts++) {
            CubePointRange actual = CubePointRanges.forParts(parts);
            CubePointRange original = new CubePointRange(parts);
            assert actual.getClass() == CubePointRange.class;
            assert actual.size() == original.size();
            for (int index = -1; index <= parts + 1; index++) {
                assert Double.doubleToRawLongBits(actual.getDouble(index))
                    == Double.doubleToRawLongBits(original.getDouble(index));
            }
            assert (actual == CubePointRanges.forParts(parts)) == (parts <= 32);
        }

        for (int parts : new int[] {0, -1, Integer.MIN_VALUE}) {
            try {
                CubePointRanges.forParts(parts);
                throw new AssertionError("Accepted an invalid subdivision count " + parts);
            } catch (IllegalArgumentException expected) {
                assert "Need at least 1 part".equals(expected.getMessage());
            }
        }

        CubePointRange shared = CubePointRanges.forParts(16);
        try {
            shared.set(1, -1.0);
            throw new AssertionError("A caller modified shared coordinates");
        } catch (UnsupportedOperationException expected) {
            assert shared.getDouble(1) == 0.0625;
        }

        // Keep objects observable so this local allocation check measures a retained result.
        // It does not simulate Minecraft collision or frame timing.
        if (args.length == 1 && args[0].equals("--measure-allocations")) {
            var bean = ManagementFactory.getPlatformMXBean(com.sun.management.ThreadMXBean.class);
            if (!bean.isThreadAllocatedMemorySupported()) {
                throw new UnsupportedOperationException("This JVM cannot measure thread allocations");
            }
            bean.setThreadAllocatedMemoryEnabled(true);
            for (int i = 0; i < 100_000; i++) {
                escaped = new CubePointRange((i & 31) + 1);
                escaped = CubePointRanges.forParts((i & 31) + 1);
            }
            long before = bean.getCurrentThreadAllocatedBytes();
            for (int i = 0; i < 1_000_000; i++) {
                escaped = new CubePointRange((i & 31) + 1);
            }
            long middle = bean.getCurrentThreadAllocatedBytes();
            for (int i = 0; i < 1_000_000; i++) {
                escaped = CubePointRanges.forParts((i & 31) + 1);
            }
            long after = bean.getCurrentThreadAllocatedBytes();
            System.out.printf("One million escaping results: vanilla %,d bytes, pooled %,d bytes%n",
                middle - before, after - middle);
        }
        System.out.println("CubePointRangesTest passed");
    }
}
