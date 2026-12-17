package org.bloomclient.cosmetics.mixin.client;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.ingame.HandledScreen;
import net.minecraft.screen.slot.Slot;
import org.bloomclient.cosmetics.tweaks.BoxPreview;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

//? if <26.4 {
@Mixin(HandledScreen.class)
abstract class TweaksContainerMixin {
    @Shadow protected Slot focusedSlot;

    @Inject(method="drawMouseoverTooltip", at=@At("HEAD"), cancellable=true)
    private void delightBox(DrawContext graphics, int x, int y, CallbackInfo ci) {
        if (focusedSlot != null && BoxPreview.draw(graphics,focusedSlot.getStack(),x,y)) ci.cancel();
    }
}
//?} else {
/*@Mixin(net.minecraft.client.gui.components.inventory.SlotWidget.class)
abstract class TweaksContainerMixin {
    @Shadow public abstract Slot slot();

    // Let vanilla check hover, keyboard focus and carried items before replacing its tooltip.
    @Inject(method = "extractTooltipForNextRenderPass", cancellable = true, at = @At(
        value = "INVOKE", target = "Lnet/minecraft/client/gui/components/inventory/SlotWidget;updateTooltip()V"))
    private void delightBox(GuiGraphicsExtractor graphics, CallbackInfo ci) {
        if (BoxPreview.draw(graphics, slot().getItem(), graphics.mouseX(), graphics.mouseY())) ci.cancel();
    }
}
*///?}
