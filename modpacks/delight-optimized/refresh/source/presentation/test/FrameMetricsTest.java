package org.delight.presentation;

import static org.delight.presentation.FrameMetrics.*;

/** Deterministic render intervals with a separately clocked presentation counter. */
public final class FrameMetricsTest {
    private static void check(boolean condition, String name) {
        if (!condition) throw new AssertionError(name);
    }

    public static void main(String[] args) {
        reset();
        long now = 123L;
        record(now, 500, 3, 500, 4);
        for (int i = 1; i <= 500; ++i)
            record(now += 1_000_000, 500 + i / 5, 3, 500, 4);
        check(available && fps == 1000 && presents == 200, "independent render and present rates");
        check(meanNs == 1_000_000 && p99Ns == meanNs, "flat frame distribution");
        check(column(COLUMNS - 1) == meanNs && column(0) == 0, "time buckets");
        for (int i = 1; i <= 99; i++) record(now += 5_000_000, 600 + i, 3, 500, 4);
        record(now += 50_000_000, 700, 3, 500, 4);
        check(p99Ns == 5_000_000 && worstNs == 50_000_000, "one exceptional frame");
        check(column(COLUMNS - 1) == 50_000_000, "graph preserves spikes");
        record(now += 5_000_000_000L, 701, 3, 500, 4);
        for (int i = 0; i < COLUMNS - 1; i++) check(column(i) == 0, "expired graph history");
        record(now += 11_000_000_000L, 702, 3, 500, 4);
        check(!available && fps == 0 && presents == 0, "long suspension resets measurement");
        for (int i = 1; i <= 100; ++i) record(now += 1_000_000, 702 + i, 1, 100, 4);
        check(fps == 1000 && column(COLUMNS - 1) == 0, "simple mode skips graph");
        frame(false);
        check(!available, "menu does not dilute gameplay readings");
        for (var key : ExtraSettings.Key.values()) {
            check(key.valid(key.initial) && key.valid(key.min) && key.valid(key.max), "control bounds");
            check(!key.valid(key.min - 1) && !key.valid(key.max + 1), "invalid setting");
        }
        System.out.println("Frame metrics passed independent rates, percentiles, spike retention, suspend and settings checks");
    }
}
