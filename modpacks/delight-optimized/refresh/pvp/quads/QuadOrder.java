package org.delight.presentation;

import java.util.Arrays;
import net.minecraft.class_11899;
import org.joml.Vector3f;

/**
 * MeshData's index writer consumes the permutation synchronously and never exposes it.
 * No vertex data, buffer, camera or game object survives the call.
 */
public final class QuadOrder {
    public static final int MAX = 4096;
    private static final ThreadLocal<QuadOrder> LOCAL = ThreadLocal.withInitial(QuadOrder::new);
    private final Vector3f origin = new Vector3f();
    private final Vector3f sample = new Vector3f();
    private final int[][] orders = new int[16][];
    private long[] keys = new long[128];

    public static int[] forIndexWriter(class_11899 centers, boolean ortho) {
        return LOCAL.get().permutation(centers, ortho);
    }

    // Float.compare descending, including NaN and signed zero, then original index ascending.
    static long key(float distance, int index) {
        int bits = Float.floatToIntBits(distance);
        int ascending = bits ^ ((bits >> 31) & 0x7fffffff);
        return ((long) ~ascending << 32) | index;
    }

    int[] permutation(class_11899 centers, boolean ortho) {
        int n = centers.method_74170();
        if (keys.length < n) keys = new long[Integer.highestOneBit(n - 1) << 1];
        long[] current = keys;
        if (ortho) {
            for (int i = 0; i < n; i++) current[i] = key(-centers.method_74173(i, sample).z(), i);
        } else {
            for (int i = 0; i < n; i++) current[i] = key(origin.distanceSquared(centers.method_74173(i, sample)), i);
        }

        // A size collision is cheap. A reused order must pass every comparison for THIS mesh.
        int slot = (n * 0x9e3779b9) >>> 28;
        int[] last = orders[slot];
        if (last != null && last.length == n) {
            long previous = Long.MIN_VALUE;
            int i = 0;
            for (; i < n; i++) {
                long next = current[last[i]];
                if (next < previous) break;
                previous = next;
            }
            if (i == n) return last;
        }

        // Explicit tie keys make the primitive sort stable even for coplanar faces.
        Arrays.sort(current, 0, n);
        int[] next = new int[n];
        for (int i = 0; i < n; i++) next[i] = (int) current[i];
        orders[slot] = next;
        return next;
    }
}
