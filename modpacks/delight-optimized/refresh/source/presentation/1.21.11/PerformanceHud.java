package org.delight.presentation.mixin;

import net.minecraft.class_310;
import net.minecraft.class_329;
import net.minecraft.class_332;
import net.minecraft.class_9779;
import org.delight.presentation.ExtraSettings;
import org.delight.presentation.VulkanHudSurface;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = class_329.class, remap = false)
abstract class PerformanceHud {
    @Shadow @Final private class_310 field_2035;
    @Unique private VulkanHudSurface delight$surface;

    @Inject(method = "method_1753", at = @At("TAIL"), require = 1)
    private void delight$drawPerformance(class_332 graphics, class_9779 tick, CallbackInfo ci) {
        if (ExtraSettings.hudMode() == 0 || !VulkanHudSurface.playing(field_2035)
            || field_2035.field_1690.field_1842 || field_2035.method_53526().method_53536()) return;
        if (delight$surface == null) delight$surface = new VulkanHudSurface(field_2035);
        delight$surface.draw(graphics);
    }
}
