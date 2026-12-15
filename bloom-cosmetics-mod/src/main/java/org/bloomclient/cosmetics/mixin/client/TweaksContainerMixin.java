package org.bloomclient.cosmetics.mixin.client;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.ingame.HandledScreen;
import net.minecraft.screen.slot.Slot;
import org.bloomclient.cosmetics.tweaks.BoxPreview;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(HandledScreen.class)
abstract class TweaksContainerMixin {
    @Shadow protected Slot focusedSlot;

    @Inject(method="drawMouseoverTooltip", at=@At("HEAD"), cancellable=true)
    private void delightBox(DrawContext graphics, int x, int y, CallbackInfo ci) {
        if (focusedSlot != null && BoxPreview.draw(graphics,focusedSlot.getStack(),x,y)) ci.cancel();
    }
}
