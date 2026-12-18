package org.delight.presentation.mixin;

import org.delight.presentation.GameSettings;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** Keep one texture baseline while editing presets on Sodium's own screen. */
@Pseudo
@Mixin(targets = {
    "net.caffeinemc.mods.sodium.client.gui.VideoSettingsScreen",
    "me.flashyreese.mods.reeses_sodium_options.client.gui.SodiumVideoOptionsScreen"
}, remap = false)
abstract class SodiumVideoPresets implements GameSettings.TextureOwner {
    @Unique private GameSettings.TextureChoices delight$textures;

    @Override
    public void delight$deferTextureChanges(GameSettings.TextureChoices before) {
        if (delight$textures == null) delight$textures = before;
    }

    @Override
    public void delight$clearTextureChanges() {
        delight$textures = null;
    }

    @Inject(method = "onClose", at = @At("HEAD"))
    private void delight$reloadTextures(CallbackInfo ci) {
        var before = delight$textures;
        delight$clearTextureChanges();
        if (before != null) before.reloadIfChanged();
    }
}
