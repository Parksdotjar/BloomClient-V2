package org.delight.presentation;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.EnumMap;
import java.util.Map;
import java.util.Properties;
import net.fabricmc.loader.api.FabricLoader;

/** Video controls shared by both renderers. Values are published only after a successful save. */
public final class ExtraSettings {
    public enum Key {
        PACING("Rendering", "Frame Pacing", "Pace Vulkan display updates at your monitor's refresh rate or the configured rate. Rendering remains uncapped. Requires VSync off and unlimited FPS.", 1),
        ITEMS("Rendering", "Dropped Item Distance", "Limit how far away dropped items are drawn. This does not affect pickups or items held by players.", 0, 256, 8, 0),
        ORBS("Rendering", "XP Orb Distance", "Limit how far away experience orbs are drawn. XP collection is unchanged.", 0, 256, 8, 0),
        HUD("Performance", "Show FPS", "FPS measures completed render frames. Graph shows frame times. Advanced adds slow frames, Vulkan presents, memory and world details.", 0, 3, 1, 0),
        REFRESH("Performance", "Refresh Interval", "How often to update FPS and statistics. The graph records every rendered frame.", 100, 2000, 100, 500),
        WARNING("Performance", "FPS Warning", "Highlight the FPS readout when rendering falls below this rate.", 0, 240, 5, 0),
        WINDOW("Performance", "Graph History", "Duration of the frame-time graph. Each column shows the slowest frame in that time slice.", 1, 10, 1, 4),
        COORDS("Performance", "Coordinates", "Show your block position on screen, including in screenshots.", 0),
        PING("Performance", "Show Ping", "Show the latency reported by the multiplayer server when available.", 0),
        CORNER("Layout", "HUD Corner", "Choose the corner for the performance display.", 0, 3, 1, 0),
        OPACITY("Layout", "Background Opacity", "Change the opacity of the performance display background.", 0, 100, 5, 70),
        SHADOW("Layout", "Text Shadow", "Draw a shadow behind the performance display text.", 1);

        public final String group, label, tip;
        public final int min, max, step, initial;
        private int value;

        Key(String group, String label, String tip, int initial) {
            this(group, label, tip, 0, 1, 1, initial);
        }
        Key(String group, String label, String tip, int min, int max, int step, int initial) {
            this.group = group;
            this.label = label;
            this.tip = tip;
            this.min = min;
            this.max = max;
            this.step = step;
            this.initial = initial;
            this.value = initial;
        }
        public int get() { return value; }
        public boolean toggle() { return max == 1; }
        public boolean cycle() { return this == HUD || this == CORNER; }
        boolean valid(int n) { return n >= min && n <= max && (n - min) % step == 0; }
        public String format(int n) {
            return switch (this) {
                case HUD -> switch (n) { case 1 -> "FPS"; case 2 -> "Graph"; case 3 -> "Advanced"; default -> "Off"; };
                case CORNER -> switch (n) { case 1 -> "Top Right"; case 2 -> "Bottom Left"; case 3 -> "Bottom Right"; default -> "Top Left"; };
                case ITEMS, ORBS -> n == 0 ? "Unlimited" : n + " blocks";
                case REFRESH -> n + " ms";
                case WINDOW -> n + " s";
                case WARNING -> n == 0 ? "Off" : n + " FPS";
                case OPACITY -> n + "%";
                default -> n == 0 ? "Off" : "On";
            };
        }
    }

    private static final Key[] KEYS = Key.values();
    private static final int[] ITEMS = {24, 48, 96, 128, 0};
    private static final int[] ORBS = {16, 32, 64, 96, 0};
    private static String error = "";
    private ExtraSettings() {}

    public static int hudMode() {
        int mode = Key.HUD.get();
        return mode == 0 && (Key.COORDS.get() != 0 || Key.PING.get() != 0) ? -1 : mode;
    }

    private static Path file() {
        return FabricLoader.getInstance().getConfigDir().resolve("delight-details.properties");
    }

    static void load() {
        var values = new Properties();
        try {
            Path f = file();
            if (Files.isRegularFile(f)) {
                if (Files.size(f) > 8192) throw new IOException("Unexpected config size");
                try (var input = Files.newInputStream(f)) { values.load(input); }
            }
            for (Key key : KEYS) {
                String raw = values.getProperty(key.name());
                if (raw == null) continue;
                try {
                    int value = Integer.parseInt(raw.trim());
                    if (key.valid(value)) key.value = value;
                } catch (NumberFormatException ignored) {}
            }
        } catch (IOException | IllegalArgumentException | SecurityException e) {
            error = "Unable to read the saved display settings.";
        }
    }

    public static String error() { return error; }

    public static boolean set(Map<Key, Integer> edits) {
        if (edits.isEmpty()) return true;
        var data = new StringBuilder();
        boolean changed = false;
        for (Key key : KEYS) {
            int n = edits.getOrDefault(key, key.value);
            if (!key.valid(n)) return false;
            changed |= key.value != n;
            data.append(key.name()).append('=').append(n).append('\n');
        }
        if (!changed) return true;
        try {
            Presets.write(file(), data.toString());
        } catch (IOException | SecurityException e) {
            error = "Could not save the new display settings.";
            return false;
        }
        for (var edit : edits.entrySet()) edit.getKey().value = edit.getValue();
        error = "";
        FrameMetrics.reset();
        return true;
    }

    // Only the range controls belong to a quality level. The HUD is a user preference.
    static boolean matches(int tier) {
        return Key.ITEMS.get() == ITEMS[tier] && Key.ORBS.get() == ORBS[tier];
    }

    static void removeRanges(Map<Key,Integer> edits) {
        edits.remove(Key.ITEMS);
        edits.remove(Key.ORBS);
    }

    static void capture(Map<String,String> target) {
        target.put("delight.items", Integer.toString(Key.ITEMS.get()));
        target.put("delight.orbs", Integer.toString(Key.ORBS.get()));
    }

    static void preset(Map<String,String> target, int tier) {
        target.put("delight.items", Integer.toString(ITEMS[tier]));
        target.put("delight.orbs", Integer.toString(ORBS[tier]));
    }

    static void apply(Map<String,String> source) throws IOException {
        var changes = new EnumMap<Key,Integer>(Key.class);
        if (source.containsKey("delight.items")) changes.put(Key.ITEMS, Integer.parseInt(source.get("delight.items")));
        if (source.containsKey("delight.orbs")) changes.put(Key.ORBS, Integer.parseInt(source.get("delight.orbs")));
        if (!set(changes)) throw new IOException("Could not apply item and orb ranges");
    }
}
