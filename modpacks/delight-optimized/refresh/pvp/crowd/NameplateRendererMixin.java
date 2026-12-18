package org.delight.presentation.mixin;

import com.llamalad7.mixinextras.injector.wrapoperation.Operation;
import com.llamalad7.mixinextras.injector.wrapoperation.WrapOperation;
import net.minecraft.class_2561;
import net.minecraft.class_327;
import net.minecraft.class_4597;
import net.minecraft.class_11689;
import org.delight.presentation.NameplateLayouts;
import org.joml.Matrix4f;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;

/** 1.21.11 NameTagFeatureRenderer, both see-through and normal draw sites. */
@Mixin(value = class_11689.class, remap = false)
abstract class NameplateRendererMixin {
    @WrapOperation(method = "method_73014", at = @At(value = "INVOKE",
            target = "Lnet/minecraft/class_327;method_27522(Lnet/minecraft/class_2561;FFIZLorg/joml/Matrix4f;Lnet/minecraft/class_4597;Lnet/minecraft/class_327$class_6415;II)V"),
            require = 2, allow = 2, remap = false)
    private void delight$drawLabel(class_327 font, class_2561 text, float x, float y, int color,
                                   boolean shadow, Matrix4f pose, class_4597 buffers,
                                   class_327.class_6415 mode, int background, int light, Operation<Void> original) {
        if (!NameplateLayouts.draw(font, text, x, y, color, shadow, pose, buffers, mode, background, light))
            original.call(font, text, x, y, color, shadow, pose, buffers, mode, background, light);
    }
}
