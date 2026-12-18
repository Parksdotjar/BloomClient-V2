package org.delight.presentation;

import java.util.Arrays;
import static org.delight.presentation.ExtraSettings.Key;

/** One sample at the end of each world render, independent of HUD draws and display pacing. */
public final class FrameMetrics {
    static final int COLUMNS = 72;
    private static final long SECOND = 1_000_000_000L;
    // 10 us bins through 20 ms, then 100 us through 100 ms, then 1 ms.
    private static final int[] counts = new int[4701];
    private static final long[] peak = new long[COLUMNS];
    private static long last, start, presented, bucketStarted, worst;
    private static int frames, bucket;
    static int fps, presents, revision;
    static long meanNs, p99Ns, worstNs;
    static boolean available;

    private FrameMetrics() {}

    public static void reset() {
        last = start = bucketStarted = worst = meanNs = p99Ns = worstNs = 0;
        frames = bucket = fps = presents = 0;
        available = false;
        Arrays.fill(peak, 0);
        Arrays.fill(counts, 0);
        revision++;
    }

    public static void frame(boolean gameplay) {
        int mode = ExtraSettings.hudMode();
        if (!gameplay || mode <= 0) {
            if (last != 0) reset();
            return;
        }
        record(System.nanoTime(), Pacing.sentCount(), mode, Key.REFRESH.get(), Key.WINDOW.get());
    }

    static void record(long now, long sent, int mode, int updateMs, int seconds) {
        long dt = now - last;
        if (last == 0 || dt <= 0 || dt > 10 * SECOND) {
            if (last != 0) reset();
            last = start = bucketStarted = now;
            presented = sent;
            return;
        }
        last = now;
        frames++;
        if (mode >= 2) {
            long step = SECOND * seconds / COLUMNS;
            long advance = (now - bucketStarted) / step;
            if (advance > 0) {
                bucketStarted += step * advance;
                for (int i = 0; i < Math.min(COLUMNS, advance); i++) {
                    bucket = (bucket + 1) % COLUMNS;
                    peak[bucket] = 0;
                }
            }
            peak[bucket] = Math.max(peak[bucket], dt);
            worst = Math.max(worst, dt);
            if (mode >= 3) counts[bin(dt)]++;
        }
        long elapsed = now - start;
        if (elapsed < updateMs * 1_000_000L) return;
        fps = rate(frames, elapsed);
        presents = rate(sent - presented, elapsed);
        meanNs = elapsed / frames;
        worstNs = worst;
        if (mode >= 3) {
            int rank = frames - frames / 100;
            for (int i = 0; i < counts.length; ++i) {
                rank -= counts[i];
                if (rank <= 0) {
                    p99Ns = Math.min(worst, i == counts.length - 1 ? worst : upper(i));
                    break;
                }
            }
            Arrays.fill(counts, 0);
        }
        available = true;
        revision++;
        start = now;
        presented = sent;
        frames = 0;
        worst = 0;
    }

    static long column(int i) { return peak[(bucket + 1 + i) % COLUMNS]; }

    private static int rate(long count, long elapsed) {
        return (int)((count * SECOND + elapsed / 2) / elapsed);
    }

    private static int bin(long ns) {
        if (ns <= 20_000_000) return (int)((ns - 1) / 10_000);
        if (ns <= 100_000_000) return 2000 + (int)((ns - 20_000_001) / 100_000);
        return Math.min(4700, 2800 + (int)((ns - 100_000_001) / 1_000_000));
    }

    private static long upper(int i) {
        if (i < 2000) return (i + 1) * 10_000L;
        if (i < 2800) return 20_000_000L + (i - 1999) * 100_000L;
        return 100_000_000L + (i - 2799) * 1_000_000L;
    }
}
