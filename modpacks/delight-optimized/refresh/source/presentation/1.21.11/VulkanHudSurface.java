package org.delight.presentation;

import net.minecraft.class_310;
import net.minecraft.class_332;
import net.minecraft.class_2477;
import net.minecraft.class_2561;
import net.minecraft.class_5481;

/** Uses Minecraft's GUI extraction. Never retains a frame's draw context. */
public final class VulkanHudSurface implements HudLayout.Surface {
    private static final int CAPACITY = 32;
    private final String[] labels = new String[CAPACITY];
    private final class_5481[] lines = new class_5481[CAPACITY];
    private final int[] widths = new int[CAPACITY];
    private final class_310 client;
    private class_2477 language;
    private class_332 graphics;
    private int count;
    private int next;
    private int recent;

    public VulkanHudSurface(class_310 client) {
        this.client = client;
    }

    public static boolean playing(class_310 mc) {
        return mc != null && mc.field_1687 != null && mc.field_1724 != null
            && mc.field_1755 == null && mc.method_18506() == null && !mc.method_1493()
            && mc.method_1569() && !mc.method_22683().method_61946();
    }

    public void draw(class_332 frame) {
        class_2477 current = class_2477.method_10517();
        if (current != language) {
            language = current;
            count = next = recent = 0;
            java.util.Arrays.fill(labels, null);
            java.util.Arrays.fill(lines, null);
        }
        graphics = frame;
        try {
            HudLayout.draw(this);
        } finally {
            graphics = null;
        }
    }

    // Minecraft's String overload shapes text anew every frame. Reuse the immutable
    // visual order and measured width until either the label or the language changes.
    private int line(String text) {
        if (text.equals(labels[recent])) return recent;
        for (int i = 0; i < count; i++) {
            if (text.equals(labels[i])) return recent = i;
        }
        int slot = next;
        next = (slot + 1) % CAPACITY;
        if (count < CAPACITY) ++count;
        labels[slot] = text;
        lines[slot] = class_2561.method_43470(text).method_30937();
        widths[slot] = client.field_1772.method_30880(lines[slot]);
        return recent = slot;
    }

    @Override public int width() { return graphics.method_51421(); }
    @Override public int height() { return graphics.method_51443(); }
    @Override public int pixelWidth() { return client.method_22683().method_4489(); }
    @Override public int pixelHeight() { return client.method_22683().method_4506(); }
    @Override public int width(String text) { return widths[line(text)]; }
    @Override public void fill(int x1, int y1, int x2, int y2, int argb) {
        graphics.method_25294(x1, y1, x2, y2, argb);
    }
    @Override public void text(String text, int x, int y, int argb, boolean shadow) {
        graphics.method_51430(client.field_1772, lines[line(text)], x, y, argb, shadow);
    }
    @Override public int latency() {
        var network = client.method_1562();
        if (network == null || client.method_1542()) return -1;
        var entry = network.method_2871(client.field_1724.method_5667());
        return entry == null ? -1 : entry.method_2959();
    }
    @Override public int players() { return Math.max(0, client.field_1687.method_18456().size() - 1); }
    @Override public int blockX() { return client.field_1724.method_31477(); }
    @Override public int blockY() { return client.field_1724.method_31478(); }
    @Override public int blockZ() { return client.field_1724.method_31479(); }
    @Override public int chunks() { return client.field_1690.method_42503().method_41753(); }
}
