package org.delight.presentation;

import java.util.Arrays;
import net.minecraft.class_2561;
import net.minecraft.class_2583;
import net.minecraft.class_327;
import net.minecraft.class_4597;
import net.minecraft.class_5224;
import net.minecraft.class_5250;
import net.minecraft.class_5481;
import net.minecraft.class_11719;
import org.joml.Matrix4f;

/** Reuse only Font.PreparedText. Vanilla still submits and draws every nameplate pass. */
public final class NameplateLayouts implements class_5224, class_5481 {
    private static final int LIMIT = 64;
    private static final int SETS = 256;
    private static volatile NameplateLayouts current;

    // Two passes each for names and below-name scores in a dense lobby. Two ways per set. Hash collisions can evict a label, never select a different layout.
    private final Entry[] entries = new Entry[SETS * 2];
    private final class_327 font;
    private final Thread owner = Thread.currentThread();
    private final long[] glyphs = new long[LIMIT];
    private final class_2583[] styles = new class_2583[LIMIT];
    private int length, hash;
    private boolean busy, unsupported;

    private NameplateLayouts(class_327 font) {
        this.font = font;
    }

    public static void clear() {
        current = null;
        LiteralLabels.clear();
    }

    public static boolean draw(class_327 font, class_2561 text, float x, float y, int color,
                               boolean shadow, Matrix4f pose, class_4597 buffers,
                               class_327.class_6415 mode, int background, int light) {
        if (font.getClass() != class_327.class || text.getClass() != class_5250.class) return false;
        NameplateLayouts cache = current;
        if (cache == null || cache.font != font) current = cache = new NameplateLayouts(font);
        if (cache.owner != Thread.currentThread() || cache.busy) return false;
        cache.busy = true;
        try {
            cache.length = 0;
            cache.hash = 1;
            cache.unsupported = false;
            if (!text.method_30937().accept(cache) || cache.unsupported || cache.length == 0)
                return false;
            var layout = cache.lookup(x, y, color, shadow, background);
            // The pose, lighting, render type, and buffers belong to the current submission.
            layout.method_71801(class_327.class_11464.method_71799(buffers, pose, mode, light));
            return true;
        } finally {
            Arrays.fill(cache.styles, 0, cache.length, null);
            cache.busy = false;
        }
    }

    // Capture the actual visual sequence after language, shaping and style resolution.
    @Override
    public boolean accept(int index, class_2583 style, int codePoint) {
        if (length == LIMIT || style.method_10987() || !class_11719.field_61972.equals(style.method_27708())) {
            unsupported = true;
            return false;
        }
        glyphs[length] = ((long) index << 32) | (codePoint & 0xffffffffL);
        styles[length++] = style;
        hash = 31 * hash + codePoint;
        return true;
    }

    // A miss feeds vanilla's builder exactly the sequence just measured.
    @Override
    public boolean accept(class_5224 sink) {
        for (int i = 0; i < length; i++) {
            long value = glyphs[i];
            if (!sink.accept((int) (value >> 32), styles[i], (int) value)) return false;
        }
        return true;
    }

    private class_327.class_11465 lookup(float x, float y, int color, boolean shadow, int background) {
        int left = Float.floatToRawIntBits(x), top = Float.floatToRawIntBits(y);
        int code = ((hash * 31 + color) * 31 + background) * 31 + left;
        code = (code * 31 + top) ^ (shadow ? 1 : 0);
        int slot = (((code ^ (code >>> 16)) * 0x9e3779b9) >>> 24) * 2;
        Entry first = entries[slot];
        if (first != null && first.matches(this, left, top, color, shadow, background)) return first.layout;
        Entry next = entries[slot + 1];
        if (next == null || !next.matches(this, left, top, color, shadow, background)) {
            var layout = font.method_71795(this, x, y, color, shadow, false, background);
            next = new Entry(left, top, color, shadow, background,
                    Arrays.copyOf(glyphs, length), Arrays.copyOf(styles, length), layout);
        }
        entries[slot + 1] = first;
        entries[slot] = next;
        return next.layout;
    }

    private record Entry(int left, int top, int color, boolean shadow, int background,
                         long[] glyphs, class_2583[] styles, class_327.class_11465 layout) {
        boolean matches(NameplateLayouts input, int x, int y, int ink, boolean shaded, int bg) {
            if (x != left || y != top || ink != color || shaded != shadow || bg != background
                    || glyphs.length != input.length
                    || !Arrays.equals(glyphs, 0, glyphs.length, input.glyphs, 0, input.length)) return false;
            // A single style commonly spans an entire name. Compare equal runs once.
            for (int i = 0; i < styles.length; i++) {
                if (styles[i] == input.styles[i]) continue;
                if (i > 0 && styles[i] == styles[i - 1] && input.styles[i] == input.styles[i - 1]) continue;
                if (!styles[i].equals(input.styles[i])) return false;
            }
            return true;
        }
    }
}
