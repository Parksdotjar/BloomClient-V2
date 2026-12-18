package org.delight.presentation.mixin;

import net.minecraft.class_2561;
import net.minecraft.class_11689;
import org.delight.presentation.LiteralLabels;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.ModifyVariable;

/** Only the renderer's private text argument. Entity state and visibility are never changed. */
@Mixin(value = class_11689.class_12050.class, remap = false)
abstract class LiteralLabelMixin {
    @ModifyVariable(method = "method_74829", at = @At("HEAD"), argsOnly = true, require = 1)
    private class_2561 delightReuseText(class_2561 text) {
        return LiteralLabels.forDrawing(text);
    }
}
