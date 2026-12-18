package org.delight.presentation.mixin;

import net.minecraft.class_377;
import org.delight.presentation.NameplateLayouts;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = class_377.class, remap = false)
abstract class NameplateFontMixin {
    // FontSet.resetTextures and close cover resource reloads and font option changes.
    @Inject(method = {"method_57038()V", "close()V"}, at = @At("HEAD"), require = 2)
    private void delight$dropGlyphs(CallbackInfo ci) {
        NameplateLayouts.clear();
    }
}
