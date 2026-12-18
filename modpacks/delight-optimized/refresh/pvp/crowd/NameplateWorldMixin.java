package org.delight.presentation.mixin;

import net.minecraft.class_310;
import org.delight.presentation.NameplateLayouts;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = class_310.class, remap = false)
abstract class NameplateWorldMixin {
    // Minecraft.updateLevelInEngines is shared by joining, changing worlds and disconnecting.
    @Inject(method = "method_18097(Lnet/minecraft/class_638;Z)V", at = @At("HEAD"), require = 1)
    private void delight$dropLabels(CallbackInfo ci) {
        NameplateLayouts.clear();
    }
}
