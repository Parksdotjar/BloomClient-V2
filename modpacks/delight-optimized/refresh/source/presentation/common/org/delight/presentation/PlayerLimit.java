package org.delight.presentation;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;
import net.fabricmc.loader.api.FabricLoader;

/** Independent of graphics tiers. Nothing reads configuration during world extraction. */
public final class PlayerLimit {
    private static final int[] CHOICES = {0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 48, 64, 96, 128};
    private static volatile int limit;
    private static String error = "";

    private PlayerLimit() {}

    private static Path file() {
        return FabricLoader.getInstance().getConfigDir().resolve("delight-players.properties");
    }

    static int parse(String text) {
        if (text != null) {
            try {
                int value = Integer.parseInt(text.strip());
                if (value >= 1 && value <= PlayerSelection.MAX) return value;
            } catch (NumberFormatException ignored) {}
        }
        return 0;
    }

    static void load() {
        Path path = file();
        if (!Files.isRegularFile(path)) return;
        try {
            if (Files.size(path) > 4096) throw new IOException();
            var settings = new Properties();
            try (var input = Files.newInputStream(path)) {
                settings.load(input);
            }
            limit = parse(settings.getProperty("maxPlayers"));
        } catch (IOException | IllegalArgumentException invalid) {
            limit = 0;
            error = "Could not read the player limit. ";
        }
    }

    public static String error() { return error; }
    public static int value() { return limit; }

    public static String label() {
        return "Player Limit: " + (limit == 0 ? "Unlimited" : limit);
    }

    public static String tooltip() {
        return error + "Draw the nearest players in view. Others still move and can attack you. "
            + "Use Unlimited for combat. Click to cycle, or Shift-click to go back.";
    }

    static int next(int current, int direction) {
        if (direction < 0) {
            for (int i = CHOICES.length - 1; i >= 0; --i)
                if (CHOICES[i] < current) return CHOICES[i];
            return CHOICES[CHOICES.length - 1];
        }
        for (int choice : CHOICES) if (choice > current) return choice;
        return 0;
    }

    public static void step(int direction) {
        set(next(limit, direction));
    }

    public static boolean set(int desired) {
        if (desired < 0 || desired > PlayerSelection.MAX) return false;
        if (desired == limit) return true;
        try {
            Presets.write(file(), "# 0 = Unlimited. Other values cap remote players from 1 to 128.\n"
                + "maxPlayers=" + desired + "\n");
            limit = desired;
            error = "";
            GameSettings.playerLimitChanged();
            return true;
        } catch (IOException | SecurityException failed) {
            error = "Could not save. The previous limit is still active. ";
            return false;
        }
    }
}
