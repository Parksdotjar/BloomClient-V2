package org.delight.presentation.mixin;

import net.minecraft.client.DeltaTracker;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.client.gui.Hud;
import org.delight.presentation.ExtraSettings;
import org.delight.presentation.HudOverlay;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = Hud.class, remap = false)
abstract class HudExtractor {
    @Unique private HudOverlay delight$overlay;

    @Inject(method = "extractRenderState", at = @At("TAIL"), require = 1)
    private void delight$draw(GuiGraphicsExtractor graphics, DeltaTracker delta, CallbackInfo ci) {
        if (ExtraSettings.hudMode() == 0) return;
        Minecraft client = Minecraft.getInstance();
        if (!HudOverlay.active(client)) return;
        if (delight$overlay == null) delight$overlay = new HudOverlay(client);
        delight$overlay.render(graphics);
    }
}
