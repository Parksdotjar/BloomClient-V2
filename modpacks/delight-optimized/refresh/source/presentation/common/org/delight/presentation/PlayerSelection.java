package org.delight.presentation;

import it.unimi.dsi.fastutil.ints.IntOpenHashSet;
import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.function.Predicate;

/** Render-thread scratch space. Never retains a world, player or render state between frames. */
public final class PlayerSelection {
    static final int MAX = 128;
    private final int[] ids = new int[MAX];
    private final double[] distances = new double[MAX];
    private final IntOpenHashSet selected = new IntOpenHashSet(MAX);
    private int capacity, size, candidates;

    public void begin(int limit) {
        capacity = limit;
        size = candidates = 0;
        selected.clear();
    }

    private static boolean farther(double a, int ai, double b, int bi) {
        return a > b || (a == b && ai > bi);
    }

    // Bounded max heap. On equal distances the smaller id wins independently of iteration order.
    public void offer(int id, double distance) {
        ++candidates;
        if (capacity == 0 || !Double.isFinite(distance)) return;
        int i;
        if (size < capacity) {
            i = size++;
            while (i > 0) {
                int parent = (i - 1) >>> 1;
                if (!farther(distance, id, distances[parent], ids[parent])) break;
                ids[i] = ids[parent];
                distances[i] = distances[parent];
                i = parent;
            }
        } else {
            if (!farther(distances[0], ids[0], distance, id)) return;
            i = 0;
            while (2 * i + 1 < size) {
                int child = 2 * i + 1;
                if (child + 1 < size && farther(distances[child + 1], ids[child + 1],
                        distances[child], ids[child])) ++child;
                if (!farther(distances[child], ids[child], distance, id)) break;
                ids[i] = ids[child];
                distances[i] = distances[child];
                i = child;
            }
        }
        ids[i] = id;
        distances[i] = distance;
    }

    /** Only materialize the ID lookup if some remote players exceed the limit. */
    public boolean finish() {
        if (capacity == 0 || candidates <= capacity) return false;
        for (int i = 0; i < size; ++i) selected.add(ids[i]);
        return true;
    }

    public boolean contains(int id) {
        return selected.contains(id);
    }

    /** Filter only the renderer's traversal. Vanilla and other mods still apply their own checks. */
    public static <T> Iterable<T> filter(Iterable<T> entities, Predicate<T> keep) {
        return () -> new Iterator<T>() {
            final Iterator<T> source = entities.iterator();
            T next;
            @Override public boolean hasNext() {
                while (next == null && source.hasNext()) {
                    T candidate = source.next();
                    if (keep.test(candidate)) next = candidate;
                }
                return next != null;
            }
            @Override public T next() {
                if (!hasNext()) throw new NoSuchElementException();
                T result = next;
                next = null;
                return result;
            }
        };
    }
}
