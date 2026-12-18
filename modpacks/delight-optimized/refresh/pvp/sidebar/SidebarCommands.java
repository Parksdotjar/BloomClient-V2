package org.delight.presentation;

import java.util.Arrays;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.class_2477;
import net.minecraft.class_2561;
import net.minecraft.class_266;
import net.minecraft.class_315;
import net.minecraft.class_327;
import net.minecraft.class_332;

/** One tick of vanilla sidebar layout, owned by the scoreboard. No graphics or GPU state. */
public final class SidebarCommands {
    public interface Owner {
        SidebarCommands delightSidebarCommands();
    }

    public static final boolean ENABLED = enabled();
    private static int fontRevision;

    private static boolean enabled() {
        if (!Boolean.parseBoolean(System.getProperty("delight.sidebarCache", "true"))) return false;
        // Leave custom sidebar implementations and other HUD caches in control.
        return FabricLoader.getInstance().getAllMods().stream()
            .map(mod -> mod.getMetadata().getId())
            .noneMatch(id -> id.contains("scoreboard") || id.contains("sidebar")
                || id.equals("custom_hud") || id.equals("exordium") || id.equals("gnetum"));
    }

    public static void fontsChanged() {
        fontRevision++;
    }

    private class_266 objective;
    private class_327 font;
    private class_2477 language;
    private int tick, revision, width, height, titleColor, bodyColor;
    private boolean ready;

    // Vanilla emits two fills, then the title and at most 15 name/value pairs.
    private final int[] boxes = new int[10];
    private final class_2561[] lines = new class_2561[31];
    private final int[] x = new int[31], y = new int[31];
    private int fills, count;

    public void invalidate() {
        ready = false;
        objective = null;
        Arrays.fill(lines, 0, count, null);
        fills = count = 0;
    }

    /** On a miss, start a recording. Only a completed, unmodified draw can be replayed. */
    public boolean replayOrBegin(class_332 graphics, class_266 target, class_327 renderer,
                                 class_315 options, int now) {
        int w = graphics.method_51421(), h = graphics.method_51443();
        int title = options.method_19345(0.4f), body = options.method_19345(0.3f);
        class_2477 currentLanguage = class_2477.method_10517();
        if (ready && objective == target && tick == now && font == renderer
                && revision == fontRevision && language == currentLanguage
                && width == w && height == h && titleColor == title && bodyColor == body) {
            for (int i = 0; i < 10; i += 5) {
                graphics.method_25294(boxes[i], boxes[i + 1], boxes[i + 2], boxes[i + 3], boxes[i + 4]);
            }
            for (int i = 0; i < count; i++) {
                graphics.method_51439(renderer, lines[i], x[i], y[i], -1, false);
            }
            return true;
        }
        invalidate();
        objective = target;
        tick = now;
        font = renderer;
        revision = fontRevision;
        language = currentLanguage;
        width = w;
        height = h;
        titleColor = title;
        bodyColor = body;
        return false;
    }

    public void fill(int x1, int y1, int x2, int y2, int color) {
        if (objective == null) return;
        if (fills >= 2 || count != 0 || color != (fills == 0 ? titleColor : bodyColor)) {
            invalidate();
            return;
        }
        int i = fills++ * 5;
        boxes[i] = x1;
        boxes[i + 1] = y1;
        boxes[i + 2] = x2;
        boxes[i + 3] = y2;
        boxes[i + 4] = color;
    }

    public void text(class_327 renderer, class_2561 line, int left, int top, int color, boolean shadow) {
        if (objective == null) return;
        if (fills != 2 || count == lines.length || renderer != font || color != -1 || shadow
                || (count == 0 && line != objective.method_1114())) {
            invalidate();
            return;
        }
        lines[count] = line;
        x[count] = left;
        y[count++] = top;
    }

    public void finish() {
        ready = objective != null && fills == 2 && (count & 1) != 0;
    }
}
