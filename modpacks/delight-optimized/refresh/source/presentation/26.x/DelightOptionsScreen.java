package org.delight.presentation;

import java.util.function.Supplier;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.components.Button;
import net.minecraft.client.gui.components.Tooltip;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.client.gui.screens.options.OptionsSubScreen;
import net.minecraft.network.chat.Component;

/** Use the game's title, scrolling options list, Done button and keyboard navigation. */
public final class DelightOptionsScreen extends OptionsSubScreen implements GameSettings.TextureOwner {
    public static final Component TITLE = Component.literal("Delight Optimizations");
    private final Supplier<Screen> refreshParent;
    private GameSettings.TextureChoices originalTextures;
    private boolean presetsChanged;
    private Button quality;
    private Button restore;
    private Button playerLimit;

    public DelightOptionsScreen(Screen parent, Supplier<Screen> refreshParent) {
        super(parent, Minecraft.getInstance().options, TITLE);
        this.refreshParent = refreshParent;
    }

    @Override
    protected void addOptions() {
        quality = Button.builder(Component.empty(), button ->
            changeQuality(minecraft.hasShiftDown() ? -1 : 1)).width(150).build();
        restore = Button.builder(Component.literal("Restore"), button -> changeQuality(0)).width(150).build();
        refreshQuality();
        list.addSmall(quality, restore);

        playerLimit = Button.builder(Component.empty(), button -> {
            PlayerLimit.step(minecraft.hasShiftDown() ? -1 : 1);
            refreshPlayerLimit();
        }).width(310).build();
        refreshPlayerLimit();
        list.addBig(playerLimit);
    }

    private void changeQuality(int direction) {
        if (direction == 0 ? Presets.restore() : Presets.step(direction)) presetsChanged = true;
        refreshQuality();
    }

    private void refreshQuality() {
        restore.active = Presets.canRestore();
        quality.setMessage(Component.literal(Presets.label()));
        String status = Presets.status();
        String note = status.isBlank() ? "" : "\n" + status;
        if (!status.contains("Restart Minecraft")) note += "\nSome mod settings require a Minecraft restart.";
        quality.setTooltip(Tooltip.create(Component.literal(
            "Click to cycle presets. Shift-click to go back." + note)));
        restore.setTooltip(Tooltip.create(Component.literal((restore.active
            ? "Restore the settings saved before your first preset."
            : "Your first preset saves your current settings, even across restarts.") + note)));
    }

    private void refreshPlayerLimit() {
        playerLimit.setMessage(Component.literal(PlayerLimit.label()));
        playerLimit.setTooltip(Tooltip.create(Component.literal(PlayerLimit.tooltip())));
    }

    @Override
    public void onClose() {
        if (presetsChanged) minecraft.gui.setScreen(refreshParent.get());
        else super.onClose();
    }

    @Override
    public void delight$deferTextureChanges(GameSettings.TextureChoices before) {
        if (originalTextures == null) originalTextures = before;
    }

    @Override
    public void delight$clearTextureChanges() {
        originalTextures = null;
    }

    @Override
    public void removed() {
        super.removed();
        // Collapse repeated preset changes into a single reload on exit.
        GameSettings.TextureChoices before = originalTextures;
        delight$clearTextureChanges();
        if (before != null) before.reloadIfChanged();
    }
}
