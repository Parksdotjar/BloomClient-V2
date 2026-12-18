package org.delight.presentation;

import java.util.function.Supplier;
import net.minecraft.class_2561;
import net.minecraft.class_310;
import net.minecraft.class_4185;
import net.minecraft.class_437;
import net.minecraft.class_4667;
import net.minecraft.class_7919;

/** Use Minecraft's option list, scrolling, narration and Done footer. */
public final class DelightOptionsScreen extends class_4667 {
    public static final class_2561 TITLE = class_2561.method_43470("Delight Optimizations");
    private final Supplier<class_437> refreshVideo;
    private boolean presetChanged;
    private class_4185 quality, restore, players;

    public DelightOptionsScreen(class_437 video, Supplier<class_437> refreshVideo) {
        super(video, class_310.method_1551().field_1690, TITLE);
        this.refreshVideo = refreshVideo;
    }

    @Override
    protected void method_60325() {
        quality = class_4185.method_46430(text(Presets.label()), button -> changePreset(direction()))
            .method_46432(150).method_46431();
        restore = class_4185.method_46430(text("Restore"), button -> changePreset(0))
            .method_46432(150).method_46431();
        players = class_4185.method_46430(text(PlayerLimit.label()), button -> {
            PlayerLimit.step(direction());
            refreshPlayers();
        }).method_46432(310).method_46431();
        field_51824.method_20407(quality, restore);
        field_51824.method_20407(players, null);
        refreshQuality();
        refreshPlayers();
    }

    private int direction() {
        return field_22787.method_74187() ? -1 : 1;
    }

    private void changePreset(int direction) {
        presetChanged |= direction == 0 ? Presets.restore() : Presets.step(direction);
        refreshQuality();
    }

    private void refreshQuality() {
        quality.method_25355(text(Presets.label()));
        boolean saved = Presets.canRestore();
        restore.field_22763 = saved;
        String status = Presets.status();
        String note = status.isBlank() ? "\nSome mod settings require a restart." : "\n" + status;
        quality.method_47400(tooltip("Click to cycle quality presets. Shift-click to go back." + note));
        restore.method_47400(tooltip((saved
            ? "Restore the settings saved before your first preset."
            : "Your first preset saves your current settings, even across restarts.") + note));
    }

    private void refreshPlayers() {
        players.method_25355(text(PlayerLimit.label()));
        players.method_47400(tooltip(PlayerLimit.tooltip()));
    }

    @Override
    public void method_25419() {
        // Recreate the video settings suppliers only when a preset changed them.
        if (presetChanged) field_22787.method_1507(refreshVideo.get());
        else super.method_25419();
    }

    private static class_2561 text(String value) {
        return class_2561.method_43470(value);
    }

    private static class_7919 tooltip(String value) {
        return class_7919.method_47407(text(value));
    }
}
