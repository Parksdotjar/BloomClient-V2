package org.delight.optimizations;

import com.sun.management.ThreadMXBean;
import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.shapes.BooleanOp;
import net.minecraft.world.phys.shapes.Shapes;
import net.minecraft.world.phys.shapes.VoxelShape;

/** Optional headless Fabric test. Neither coordinate ranges nor join results are forced to escape. */
public final class ShapeJoinAllocationProbe {
    private record Operation(VoxelShape left, VoxelShape right, BooleanOp op) {}

    public static void run() {
        VoxelShape[] boxes = {
            Shapes.box(0, 0, 0, 0.5, 1, 1),
            Shapes.box(0, 0, 0, 1, 0.5, 1),
            Shapes.box(0.25, 0, 0, 0.75, 1, 1),
            Shapes.box(0.125, 0, 0, 0.875, 1, 1),
            Shapes.box(0.25, 0.25, 0.5, 0.75, 0.75, 1),
            Shapes.box(0.75, 0.5, 0, 1, 1, 0.5)
        };
        List<Operation> cases = new ArrayList<>();
        for (VoxelShape left : boxes) {
            for (VoxelShape right : boxes) {
                if (left == right) continue;
                for (BooleanOp op : List.of(BooleanOp.AND, BooleanOp.OR, BooleanOp.ONLY_FIRST, BooleanOp.NOT_SAME)) {
                    cases.add(new Operation(left, right, op));
                }
            }
        }
        var operations = cases.toArray(Operation[]::new);
        long expectedChecksum = verifyOccupancy(operations);
        var counter = ManagementFactory.getPlatformMXBean(ThreadMXBean.class);
        if (!counter.isThreadAllocatedMemorySupported()) {
            throw new UnsupportedOperationException("This JVM cannot measure thread allocations");
        }
        counter.setThreadAllocatedMemoryEnabled(true);
        for (boolean predicate : new boolean[] {true, false}) {
            for (int warmup = 0; warmup < 3; warmup++) {
                runBatch(operations, 50, predicate, expectedChecksum);
            }
            for (int round = 1; round <= 3; round++) {
                long before = counter.getCurrentThreadAllocatedBytes();
                runBatch(operations, 50, predicate, expectedChecksum);
                long allocated = counter.getCurrentThreadAllocatedBytes() - before;
                System.out.printf("shapeJoinProbe method=%s round=%d calls=%d bytes=%d checksum=%d%n",
                    predicate ? "joinIsNotEmpty" : "join", round, operations.length * 50, allocated, expectedChecksum);
            }
        }
    }

    private static void runBatch(Operation[] operations, int repeats, boolean predicate, long expected) {
        for (int i = 0; i < repeats; i++) {
            long sum = 0;
            for (Operation operation : operations) {
                boolean occupied = predicate
                    ? Shapes.joinIsNotEmpty(operation.left, operation.right, operation.op)
                    : !Shapes.join(operation.left, operation.right, operation.op).isEmpty();
                sum = 31 * sum + (occupied ? 1 : 0);
            }
            if (sum != expected) throw new AssertionError("Join occupancy changed");
        }
    }

    private static long verifyOccupancy(Operation[] operations) {
        long expectedChecksum = 0;
        long cellChecksum = 0;
        for (Operation operation : operations) {
            AABB left = operation.left.bounds();
            AABB right = operation.right.bounds();
            List<AABB> merged = Shapes.join(operation.left, operation.right, operation.op).toAabbs();
            boolean any = false;
            // All boundaries are multiples of 1/8. A cell center therefore tests its whole interior.
            for (int ix = 0; ix < 8; ix++) {
                for (int iy = 0; iy < 8; iy++) {
                    for (int iz = 0; iz < 8; iz++) {
                        double x = (ix + 0.5) / 8, y = (iy + 0.5) / 8, z = (iz + 0.5) / 8;
                        boolean expected = operation.op.apply(left.contains(x, y, z), right.contains(x, y, z));
                        boolean actual = false;
                        for (AABB box : merged) actual |= box.contains(x, y, z);
                        if (actual != expected) throw new AssertionError("Join changed occupied cells");
                        any |= expected;
                        cellChecksum = 31 * cellChecksum + (actual ? 1 : 0);
                    }
                }
            }
            expectedChecksum = 31 * expectedChecksum + (any ? 1 : 0);
        }
        System.out.println("shapeJoinCellChecksum=" + cellChecksum);
        return expectedChecksum;
    }
}
