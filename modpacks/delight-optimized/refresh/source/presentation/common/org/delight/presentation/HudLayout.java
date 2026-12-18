package org.delight.presentation;

import static org.delight.presentation.ExtraSettings.Key;
import static org.delight.presentation.FrameMetrics.*;

/** Small, fixed-height readouts. Text is rebuilt on a sample boundary, never per frame. */
public final class HudLayout {
    public interface Surface {
        int width();
        int height();
        int width(String text);
        void fill(int x1, int y1, int x2, int y2, int argb);
        void text(String text, int x, int y, int argb, boolean shadow);
        int latency();
        int players();
        int chunks();
        int pixelWidth();
        int pixelHeight();
        int blockX();
        int blockY();
        int blockZ();
    }

    private static final int WHITE = 0xfff5f5f5, MUTED = 0xffc1c1c1, WARN = 0xffffb25c;
    private static final int GRAPH_W = 2 * COLUMNS, GRAPH_H = 24;
    private static final long[] SCALES = {1, 2, 4, 8, 16, 33, 50, 100, 250, 500, 1000, 2000};
    private static String fpsText, mean, graphLabel, peakText, submissions, tail, heap, view, population, ping, coords;
    private static int generation = -1;
    private static long refreshAt, scale;
    private static boolean low;

    private HudLayout() {}

    private static String ms(long ns) {
        long units = (ns + 5000L) / 10000L;
        return units / 100 + "." + (units % 100 < 10 ? "0" : "") + units % 100 + " ms";
    }

    private static void update(Surface s, int mode, long now) {
        generation = revision;
        refreshAt = now + 1_000_000L * Key.REFRESH.get();
        fpsText = available ? fps + " FPS" : "-- FPS";
        low = available && fps < Key.WARNING.get();
        if (mode >= 2) {
            mean = available ? ms(meanNs) : "-- ms";
            graphLabel = Key.WINDOW.format(Key.WINDOW.get()) + " history";
            long max = 0;
            for (int i = 0; i < COLUMNS; i++) max = Math.max(max, column(i));
            scale = SCALES[SCALES.length - 1] * 1_000_000L;
            for (long level : SCALES) {
                if (level * 1_000_000L >= max) {
                    scale = level * 1_000_000L;
                    break;
                }
            }
            peakText = max == 0 ? "Peak --" : "Peak " + ms(max);
        }
        if (mode >= 3) {
            submissions = available ? presents + "/s" : "--";
            tail = available ? ms(p99Ns) : "--";
            Runtime vm = Runtime.getRuntime();
            heap = ((vm.totalMemory() - vm.freeMemory()) >> 20) + " / " + (vm.maxMemory() >> 20) + " MiB";
            view = s.pixelWidth() + "x" + s.pixelHeight() + "  " + s.chunks() + " ch";
            int cap = PlayerLimit.value();
            population = s.players() + " tracked" + (cap == 0 ? "" : "  " + cap + " cap");
        }
        int latency = Key.PING.get() == 0 ? -1 : s.latency();
        ping = latency < 0 ? null : latency + " ms ping";
        coords = Key.COORDS.get() == 0 ? null : "XYZ  " + s.blockX() + "  " + s.blockY() + "  " + s.blockZ();
    }

    public static void draw(Surface s) {
        int mode = ExtraSettings.hudMode();
        if (mode == 0) return;
        long now = System.nanoTime();
        if (generation != revision || now - refreshAt >= 0) update(s, mode, now);
        int w = mode >= 2 ? GRAPH_W : mode > 0 ? Math.max(42, s.width(fpsText)) : 0;
        int h = mode > 0 ? 10 : 0;
        if (mode >= 2) h += GRAPH_H + 16;
        if (mode >= 3) {
            h += 58;
            w = Math.max(w, Math.max(s.width("Players   ") + s.width(population), s.width("Heap   ") + s.width(heap)));
        }
        if (ping != null) { h += 11; w = Math.max(w, s.width(ping)); }
        if (coords != null) { h += 11; w = Math.max(w, s.width(coords)); }
        if (h == 0) return;
        int corner = Key.CORNER.get();
        int x = (corner & 1) == 0 ? 10 : s.width() - w - 10;
        int y = (corner & 2) == 0 ? 9 : s.height() - h - 9;
        // Leave the hotbar clear at high GUI scales.
        if ((corner & 2) != 0 && w + 16 > (s.width() - 182) / 2) y -= 50;
        y = Math.max(6, y);
        int right = x + w;
        boolean shadow = Key.SHADOW.get() != 0;
        int opacity = Key.OPACITY.get();
        if (opacity > 0) s.fill(x - 5, y - 4, right + 5, y + h + 3, (opacity * 255 / 100 << 24) | 0x0c0c0c);
        if (mode > 0) {
            s.text(fpsText, x, y, low ? WARN : WHITE, shadow);
            if (mode >= 2) s.text(mean, right - s.width(mean), y, MUTED, shadow);
            y += 10;
        }
        if (mode >= 2) {
            drawGraph(s, x, y + 2, w);
            y += GRAPH_H + 5;
            row(s, graphLabel, peakText, x, right, y, shadow);
            y += 11;
        }
        if (mode >= 3) {
            s.fill(x, y, right, y + 1, 0x60aaaaaa);
            y += 3;
            row(s, "Presents", submissions, x, right, y, shadow);
            row(s, "P99 frame", tail, x, right, y + 11, shadow);
            row(s, "Heap", heap, x, right, y + 22, shadow);
            row(s, "View", view, x, right, y + 33, shadow);
            row(s, "Players", population, x, right, y + 44, shadow);
            y += 55;
        }
        if (ping != null) { s.text(ping, x, y, WHITE, shadow); y += 11; }
        if (coords != null) s.text(coords, x, y, WHITE, shadow);
    }

    private static void row(Surface s, String name, String value, int x, int right, int y, boolean shadow) {
        s.text(name, x, y, MUTED, shadow);
        s.text(value, right - s.width(value), y, WHITE, shadow);
    }

    private static void drawGraph(Surface s, int x, int y, int w) {
        int bottom = y + GRAPH_H;
        s.fill(x, y + GRAPH_H / 2, x + w, y + GRAPH_H / 2 + 1, 0x55aaaaaa);
        s.fill(x, bottom, x + w, bottom + 1, 0x88aaaaaa);
        // Merge level runs, common with capped FPS. Time runs from left to right.
        int start = 0, previous = 0;
        for (int i = 0; i <= COLUMNS; i++) {
            long ns = i == COLUMNS ? 0 : column(i);
            int height = ns == 0 ? 0 : (int)Math.clamp((ns * GRAPH_H + scale / 2) / scale, 1, GRAPH_H);
            if (height == previous) continue;
            if (previous > 0)
                s.fill(x + start * w / COLUMNS, bottom - previous, x + i * w / COLUMNS, bottom, 0xffdddddd);
            start = i;
            previous = height;
        }
    }
}
