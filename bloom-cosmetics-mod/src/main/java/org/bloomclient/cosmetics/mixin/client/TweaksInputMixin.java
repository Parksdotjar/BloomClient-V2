package org.bloomclient.cosmetics.mixin.client;

import net.minecraft.client.MinecraftClient;
import org.bloomclient.cosmetics.tweaks.Assist;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.*;

@Mixin(MinecraftClient.class)
abstract class TweaksInputMixin {
    @ModifyArg(method="handleInputEvents",at=@At(value="INVOKE",
        target="Lnet/minecraft/client/MinecraftClient;handleBlockBreaking(Z)V"),index=0)
    private boolean delightContinuousMining(boolean manual) {
        return (manual || Assist.mining()) && !Assist.protectHand(false);
    }
    @Inject(method="doAttack", at=@At("HEAD"), cancellable=true)
    private void delightProtectAttack(org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable<Boolean> ci) {
        if (Assist.protectHand(false)) ci.setReturnValue(false);
    }
    @Inject(method="doItemUse", at=@At("HEAD"), cancellable=true)
    private void delightProtectUse(org.spongepowered.asm.mixin.injection.callback.CallbackInfo ci) {
        if (Assist.protectHand(true)) ci.cancel();
    }
}
