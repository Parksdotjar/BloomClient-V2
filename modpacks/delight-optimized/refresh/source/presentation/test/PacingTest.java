package org.delight.presentation;

import java.lang.reflect.Field;

/** No game, display, sleeping or clock dependencies. The only runtime jar is Fabric Loader. */
public final class PacingTest {
    private static final long SECOND = 1_000_000_000L;
    private static int checks;

    private static void check(boolean result, String message) {
        if (!result) throw new AssertionError(message);
        checks++;
    }

    // Bypass the file-based Fabric initializer. Only the parsed setting is injected.
    private static void set(String mode, int monitorHz) throws ReflectiveOperationException {
        Field configured = Pacing.class.getDeclaredField("configured");
        configured.setAccessible(true);
        configured.setInt(null, 0);
        Pacing.refresh(0);
        configured.setInt(null, Pacing.parse(mode));
        Pacing.refresh(monitorHz);
    }

    private static void settings() throws ReflectiveOperationException {
        for (String invalid : new String[] {null, "", "   ", "OFF ", "false", "-1", "0", "29",
                "1001", "90.0", "144hz", "2147483648", "autoo"}) {
            check(Pacing.parse(invalid) == 0, "invalid setting " + invalid);
            set(invalid, 165);
            check(!Pacing.enabled(), "invalid setting enabled");
            check(Pacing.due(1) && Pacing.due(1) && Pacing.due(2), "disabled suppressed a swap");
        }
        check(Pacing.parse(" AuTo\t") == -1, "auto case or whitespace");
        for (int hz : new int[] {30, 120, 165, 1000}) {
            check(Pacing.parse(" " + hz + " ") == hz, "numeric parse");
            set(String.valueOf(hz), 0);
            check(Pacing.enabled() && Pacing.due(0), "numeric mode first");
            Pacing.refresh(60);
            check(!Pacing.due(SECOND / hz - 1), "numeric mode ignored setting");
            check(Pacing.due(SECOND / hz), "numeric mode missed deadline");
        }
    }

    private static void auto() throws ReflectiveOperationException {
        set("auto", 60);
        check(Pacing.enabled() && Pacing.due(10), "auto first swap");
        Pacing.refresh(60);
        check(!Pacing.due(11), "unchanged monitor reset deadline");
        check(Pacing.due(10 + SECOND / 60), "first monitor period");
        long moved = 15 + SECOND / 60;
        Pacing.refresh(165);
        check(Pacing.due(moved), "monitor change did not re-arm");
        check(!Pacing.due(moved + SECOND / 165 - 1), "second monitor early");
        check(Pacing.due(moved + SECOND / 165), "second monitor missed");
        for (int hz : new int[] {-1, 0, 29, 1001}) {
            Pacing.refresh(hz);
            check(Pacing.due(moved + SECOND) && Pacing.due(moved + SECOND), "invalid monitor suppressed");
        }
        Pacing.refresh(240);
        check(Pacing.due(moved + SECOND) && !Pacing.due(moved + SECOND + 1), "auto recovery");
    }

    private static void deadlines(long t) throws ReflectiveOperationException {
        set("100", 60);
        long step = SECOND / 100;
        check(Pacing.due(t), "initial");
        check(!Pacing.due(t) && !Pacing.due(t + step - 1), "duplicate or early");
        check(Pacing.due(t + step), "exact deadline");
        check(Pacing.due(t + 2 * step + step / 3), "late frame");
        check(!Pacing.due(t + 3 * step - 1) && Pacing.due(t + 3 * step), "small jitter drift");
        long pause = t + 7 * SECOND + step / 2;
        check(Pacing.due(pause), "stall recovery");
        check(!Pacing.due(pause + 1) && !Pacing.due(pause + step - 1), "queued swaps after stall");
        check(Pacing.due(pause + step), "stall failed to re-anchor");
    }

    private static int simulate(int renderHz, int target, int seconds) throws ReflectiveOperationException {
        set("auto", target);
        int swaps = 0;
        for (int i = 0; i < renderHz * seconds; i++) {
            if (Pacing.due(i * SECOND / renderHz)) swaps++;
        }
        return swaps;
    }

    public static void main(String[] args) throws Exception {
        settings();
        auto();
        deadlines(0);
        deadlines(Long.MAX_VALUE - SECOND / 200);
        deadlines(Long.MAX_VALUE - 3 * SECOND);
        check(simulate(2400, 240, 10) == 2400, "overspeed");
        check(simulate(2039, 165, 18) == 2970, "nonintegral ratio");
        check(simulate(144, 144, 12) == 1728, "matched rates");
        check(simulate(120, 165, 10) == 1200, "underspeed");
        check(simulate(20, 165, 10) == 200, "deep underspeed");
        check(Pacing.sentCount() == 0, "decision counted as a completed swap");
        Pacing.sent();
        Pacing.sent();
        check(Pacing.sentCount() == 2, "completed swaps");
        System.out.println("PacingTest passed " + checks + " checks.");
    }
}
