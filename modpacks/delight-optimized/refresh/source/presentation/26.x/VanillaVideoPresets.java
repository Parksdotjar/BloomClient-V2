package org.delight.presentation.mixin;

import net.minecraft.client.Options;
import net.minecraft.client.gui.components.Button;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.client.gui.screens.options.OptionsSubScreen;
import net.minecraft.client.gui.screens.options.VideoSettingsScreen;
import net.minecraft.network.chat.Component;
import org.delight.presentation.DelightOptionsScreen;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = VideoSettingsScreen.class, remap = false)
abstract class VanillaVideoPresets extends OptionsSubScreen {
    private VanillaVideoPresets(Screen previous, Options options, Component title) {
        super(previous, options, title);
    }

    @Inject(method = "addOptions", at = @At("HEAD"))
    private void delight$addButton(CallbackInfo ci) {
        list.addBig(Button.builder(DelightOptionsScreen.TITLE, button -> {
            // Commit an unfinished slider before capturing the first preset.
            list.applyUnsavedChanges();
            // A new video screen reads the updated controls and texture baseline.
            minecraft.gui.setScreen(new DelightOptionsScreen(this,
                () -> new VideoSettingsScreen(lastScreen, minecraft, options)));
        }).build());
    }
}
