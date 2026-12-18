package org.delight.presentation.mixin;

import com.llamalad7.mixinextras.injector.v2.WrapWithCondition;
import com.llamalad7.mixinextras.sugar.Local;
import java.util.List;
import net.minecraft.class_777;
import net.minecraft.class_811;
import net.minecraft.class_918;
import net.minecraft.class_4587;
import net.minecraft.class_4588;
import org.delight.presentation.HeldItemQuads;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;

/** Restrict the fast path to held items after vanilla has selected the final consumer. */
@Mixin(value = class_918.class, remap = false)
abstract class HeldItemRendererMixin {
    @WrapWithCondition(method = "method_62476", at = @At(value = "INVOKE",
            target = "Lnet/minecraft/class_918;method_23180(Lnet/minecraft/class_4587;Lnet/minecraft/class_4588;Ljava/util/List;[III)V"),
            require = 1, allow = 1, remap = false)
    private static boolean delight$originalQuads(class_4587 stack, class_4588 consumer, List<class_777> quads,
                                                int[] tints, int light, int overlay,
                                                @Local(argsOnly = true) class_811 context) {
        if (context != class_811.field_4323 && context != class_811.field_4320
                && context != class_811.field_4321 && context != class_811.field_4322) return true;
        return !HeldItemQuads.draw(stack, consumer, quads, tints, light, overlay);
    }
}
