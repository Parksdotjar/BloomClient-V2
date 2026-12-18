package org.delight.presentation;

import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.locale.Language;
import net.minecraft.network.chat.FormattedText;
import net.minecraft.util.FormattedCharSequence;

/** Reused by a single Hud. Keep the extractor only while the current frame is being written. */
public final class HudOverlay implements HudLayout.Surface {
    private static final int CAPACITY = 32;
    private final String[] labels = new String[CAPACITY];
    private final FormattedCharSequence[] lines = new FormattedCharSequence[CAPACITY];
    private final int[] widths = new int[CAPACITY];
    private final Minecraft client;
    private Language language;
    private GuiGraphicsExtractor graphics;
    private int count;
    private int next;
    private int recent;

    public HudOverlay(Minecraft client) {
        this.client = client;
    }

    public static boolean active(Minecraft client) {
        return client.level != null && client.player != null
            && client.gui.screen() == null && client.gui.overlay() == null
            && !client.gui.hud.isHidden() && !client.debugEntries.isOverlayVisible();
    }

    public void render(GuiGraphicsExtractor graphics) {
        Language current = Language.getInstance();
        if (current != language) {
            language = current;
            count = next = recent = 0;
            java.util.Arrays.fill(labels, null);
            java.util.Arrays.fill(lines, null);
        }
        this.graphics = graphics;
        try {
            HudLayout.draw(this);
        } finally {
            this.graphics = null;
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
        lines[slot] = language.getVisualOrder(FormattedText.of(text));
        widths[slot] = client.font.width(lines[slot]);
        return recent = slot;
    }

    @Override public int width() { return graphics.guiWidth(); }
    @Override public int height() { return graphics.guiHeight(); }
    @Override public int width(String text) { return widths[line(text)]; }
    @Override public int pixelWidth() { return client.getWindow().getWidth(); }
    @Override public int pixelHeight() { return client.getWindow().getHeight(); }
    @Override public int blockX() { return client.player.getBlockX(); }
    @Override public int blockY() { return client.player.getBlockY(); }
    @Override public int blockZ() { return client.player.getBlockZ(); }
    @Override public int chunks() { return client.options.getEffectiveRenderDistance(); }
    @Override public int players() { return Math.max(0, client.level.players().size() - 1); }

    @Override
    public int latency() {
        var connection = client.getConnection();
        if (connection == null || client.isLocalServer()) return -1;
        var player = connection.getPlayerInfo(client.player.getUUID());
        return player == null ? -1 : player.getLatency();
    }

    @Override
    public void text(String text, int x, int y, int argb, boolean shadow) {
        graphics.text(client.font, lines[line(text)], x, y, argb, shadow);
    }

    @Override
    public void fill(int x1, int y1, int x2, int y2, int argb) {
        graphics.fill(x1, y1, x2, y2, argb);
    }
}
