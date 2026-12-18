package org.delight.presentation.mixin;

import net.minecraft.client.Minecraft;
import org.delight.presentation.GameSettings;
import org.delight.presentation.Presets;
import net.caffeinemc.mods.sodium.client.config.ConfigManager;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** Sodium's own Apply action already scheduled a reload for the current choices. */
@Pseudo
@Mixin(targets = "net.caffeinemc.mods.sodium.client.config.structure.Config", remap = false)
abstract class SodiumAssetReload {
    @Inject(method = "onAssetReload", at = @At("RETURN"))
    private static void delight$assetReloaded(CallbackInfo ci) {
        if (Minecraft.getInstance().gui.screen() instanceof GameSettings.TextureOwner screen) {
            screen.delight$clearTextureChanges();
        }
    }

    // Manual changes on other mods' pages bypass our storage handler. Rebind
    // after the whole transaction so the displayed preset reflects those edits.
    @Inject(method = "applyAllOptions", at = @At("RETURN"))
    private void delight$syncCustom(CallbackInfo ci) {
        var config = ConfigManager.CONFIG;
        if (Presets.selected() >= 0 && (Object)this == config) {
            config.resetAllOptionsFromBindings();
            config.invalidateGlobalRebuildDependents();
        }
    }
}
