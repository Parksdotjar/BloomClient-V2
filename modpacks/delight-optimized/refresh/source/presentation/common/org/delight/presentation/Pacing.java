package org.delight.presentation;

import java.io.IOException;
import java.io.Reader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.loader.api.FabricLoader;

/** One deadline on the render thread. No queue, worker, sleep or game clock changes. */
public final class Pacing implements ClientModInitializer {
    private static final int AUTO = -1;
    private static volatile int configured;
    private static long interval, deadline, presentations;
    private static boolean armed;

    @Override
    public void onInitializeClient() {
        PlayerLimit.load();
        ExtraSettings.load();
        Path file = FabricLoader.getInstance().getConfigDir().resolve("delight-presentation.properties");
        String mode = System.getProperty("delight.presentation");
        if (mode == null && Files.isRegularFile(file)) {
            Properties settings = new Properties();
            try (Reader reader = Files.newBufferedReader(file)) {
                settings.load(reader);
                mode = settings.getProperty("updatesPerSecond");
            } catch (IOException | IllegalArgumentException ignored) {
                // A missing or unreadable setting always leaves native presentation intact.
            }
        }
        configured = parse(mode);
    }

    static int parse(String mode) {
        if (mode == null) return 0;
        mode = mode.trim();
        if ("auto".equalsIgnoreCase(mode)) return AUTO;
        if ("off".equalsIgnoreCase(mode)) return 0;
        try {
            int value = Integer.parseInt(mode);
            return value >= 30 && value <= 1000 ? value : 0;
        } catch (NumberFormatException ignored) {
            return 0;
        }
    }

    public static boolean enabled() { return configured != 0 && ExtraSettings.Key.PACING.get() != 0; }

    public static void refresh(int monitorHz) {
        int hz = configured == AUTO ? monitorHz : configured;
        long step = hz < 30 || hz > 1000 ? 0 : 1_000_000_000L / hz;
        if (interval != step) {
            interval = step;
            armed = false;
        }
    }

    public static boolean present() { return due(System.nanoTime()); }

    static boolean due(long now) {
        if (interval == 0) return true;
        if (!armed || now - deadline >= interval) {
            deadline = now + interval;
            armed = true;
            return true;
        }
        if (now - deadline < 0) return false;
        deadline += interval;
        return true;
    }

    /** Counts completed API calls, never an estimate of panel scanouts. */
    public static void sent() { presentations++; }
    public static long sentCount() { return presentations; }
}
