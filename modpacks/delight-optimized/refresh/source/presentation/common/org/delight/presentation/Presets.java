package org.delight.presentation;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.LinkedHashMap;
import java.util.Map;
import net.fabricmc.loader.api.FabricLoader;

/** The first change in each instance opens one restore point. Only Restore closes it. */
public final class Presets {
    private static final String[] NAMES = {"Potato", "Performance", "Balanced", "Quality", "Overdrive"};
    private static final Gson JSON = new GsonBuilder().setPrettyPrinting().create();
    private static final Path SNAPSHOT = FabricLoader.getInstance().getConfigDir().resolve("delight-quality-restore.json");
    private static final String GAME = FabricLoader.getInstance().getModContainer("minecraft").orElseThrow()
        .getMetadata().getVersion().getFriendlyString();
    private record Snapshot(int format, String game, int selected, Map<String,String> original) {}
    private static String status = "";
    private static boolean blocked, busy;
    private static Snapshot state = read();

    private Presets() {}

    private static Snapshot read() {
        try {
            if (Files.notExists(SNAPSHOT)) return null;
            if (Files.size(SNAPSHOT) > 131072) throw new IOException("Unexpected settings file size");
            Snapshot data = JSON.fromJson(Files.readString(SNAPSHOT), Snapshot.class);
            if (data == null || data.format != 1 || !GAME.equals(data.game) || data.selected < -1
                    || data.selected >= NAMES.length || data.original == null
                    || !data.original.keySet().containsAll(java.util.Set.of("renderDistance", "simulationDistance", "graphicsPreset"))
                    || data.original.containsValue(null)) throw new IOException("Incomplete or incompatible settings file");
            return data;
        } catch (IOException | RuntimeException invalid) {
            blocked = true;
            status = "Check delight-quality-restore.json. Your existing backup was preserved.";
            return null;
        }
    }

    static void write(Path file, String text) throws IOException {
        Files.createDirectories(file.getParent());
        Path temp = Files.createTempFile(file.getParent(), ".delight-settings-", ".tmp");
        try {
            Files.writeString(temp, text, StandardCharsets.UTF_8);
            try {
                Files.move(temp, file, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
            } catch (AtomicMoveNotSupportedException unsupported) {
                Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING);
            }
        } finally {
            Files.deleteIfExists(temp);
        }
    }

    public static String[] names() { return NAMES.clone(); }
    public static String status() { return status; }
    public static boolean canRestore() { return state != null && !busy; }
    public static int selected() { return state == null ? -1 : state.selected; }
    // Evaluate on option binding/rebuild only, never from a tooltip or HUD draw.
    // Keep the last explicit choice to allow one-click reapplication after edits.
    public static int activeTier() {
        int tier = selected();
        if (tier < 0) return -1;
        try {
            if (!ExtraSettings.matches(tier) || !GameSettings.capture().equals(GameSettings.preset(tier)))
                return -1;
            return ModSettings.matches(tier) ? tier : -1;
        } catch (RuntimeException | LinkageError unavailable) {
            // Renderer bindings may be constructed before third-party mods initialize.
            return -1;
        }
    }

    public static String reapplyTip() {
        int tier = selected();
        return tier < 0 ? "Apply a preset first."
            : "Apply " + NAMES[tier] + " again without replacing your original restore point.";
    }

    public static String label() {
        int i = activeTier();
        return i == 3 ? "Quality" : "Quality: " + (i < 0 ? "Custom" : NAMES[i]);
    }

    public static boolean step(int direction) {
        int current = activeTier();
        if (current < 0 && direction < 0) current = 0;
        return apply(Math.floorMod(current + (direction < 0 ? -1 : 1), NAMES.length));
    }

    /** Restore is authoritative for all managed values. HUD and pacing are independent. */
    static boolean commit(Integer requested, boolean reapply, Map<ExtraSettings.Key,Integer> edits) {
        if (requested != null && requested < 0) {
            if (!restore()) return false;
            ExtraSettings.removeRanges(edits);
        } else if (requested != null) {
            if (!apply(requested)) return false;
        } else if (reapply) {
            if (!apply(selected())) return false;
            ExtraSettings.removeRanges(edits);
        }
        return ExtraSettings.set(edits);
    }

    public static boolean apply(int index) {
        return index >= 0 && index < NAMES.length && change(index);
    }

    public static boolean restore() { return canRestore() && change(-1); }

    private static Map<String,String> capture() {
        Map<String,String> result = new LinkedHashMap<>(GameSettings.capture());
        result.putAll(ModSettings.capture());
        ExtraSettings.capture(result);
        return result;
    }

    private static void install(Map<String,String> values) throws ReflectiveOperationException, IOException {
        ExtraSettings.apply(values);
        ModSettings.apply(values);
        GameSettings.apply(values);
        GameSettings.save();
    }

    private static boolean change(int index) {
        if (blocked || busy) return false;
        busy = true;
        Map<String,String> before = null;
        boolean started = false;
        try {
            before = capture();
            // Pre-Details snapshots have no item or orb limits. Extend only this
            // known schema, retaining every previously saved value on disk.
            if (state != null && !state.original.containsKey("delight.items")
                    && !state.original.containsKey("delight.orbs")) {
                Map<String,String> original = new LinkedHashMap<>(state.original);
                ExtraSettings.capture(original);
                state = new Snapshot(state.format, state.game, state.selected, original);
            }
            Map<String,String> target = new LinkedHashMap<>();
            if (index < 0) {
                target.putAll(state.original);
                if (!before.keySet().containsAll(target.keySet()))
                    throw new IllegalStateException("Missing a previously configured mod");
            } else {
                target.putAll(GameSettings.preset(index));
                target.putAll(ModSettings.preset(index));
                ExtraSettings.preset(target, index);
                if (!before.keySet().equals(target.keySet())) throw new IllegalStateException("Incomplete snapshot");
                if (state == null) {
                    if (Files.exists(SNAPSHOT)) throw new IOException("A second session created a backup");
                    Snapshot first = new Snapshot(1, GAME, -1, before);
                    write(SNAPSHOT, JSON.toJson(first));
                    state = first;
                } else if (!state.original.keySet().equals(before.keySet())) {
                    throw new IllegalStateException("Restore before changing the mod set");
                }
            }
            started = true;
            install(target);
            Map<String,String> actual = capture();
            for (var row : target.entrySet()) {
                if (!row.getValue().equals(actual.get(row.getKey())))
                    throw new IllegalStateException("Rejected option " + row.getKey());
            }
            if (index < 0) {
                Files.delete(SNAPSHOT);
                state = null;
            } else {
                Snapshot next = new Snapshot(1, GAME, index, state.original);
                write(SNAPSHOT, JSON.toJson(next));
                state = next;
            }
            status = (index < 0 ? "Your previous settings were restored." : NAMES[index] + " applied.")
                + " Restart Minecraft for startup-only mod changes.";
            return true;
        } catch (Exception | LinkageError problem) {
            status = "Could not apply settings. Check the game log and your saved profile.";
            if (started && before != null) {
                try { install(before); }
                catch (Exception | LinkageError rollback) {
                    problem.addSuppressed(rollback);
                    status = "Some settings could not be reverted. Keep the backup and retry Restore.";
                }
            }
            System.getLogger("Delight Optimizations").log(System.Logger.Level.WARNING, "Graphics preset change failed", problem);
            return false;
        } finally {
            busy = false;
        }
    }
}
