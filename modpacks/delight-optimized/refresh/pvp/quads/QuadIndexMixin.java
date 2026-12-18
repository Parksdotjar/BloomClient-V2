package org.delight.presentation.mixin;

import com.llamalad7.mixinextras.injector.wrapoperation.Operation;
import com.llamalad7.mixinextras.injector.wrapoperation.WrapOperation;
import net.minecraft.class_11899;
import net.minecraft.class_8251;
import net.minecraft.class_9801;
import org.delight.presentation.QuadOrder;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;

@Mixin(value = class_9801.class_9802.class, remap = false)
abstract class QuadIndexMixin {
    @WrapOperation(method = "method_60824", at = @At(value = "INVOKE",
            target = "Lnet/minecraft/class_8251;sort(Lnet/minecraft/class_11899;)[I"), require = 1)
    private int[] delightOrder(class_8251 sorting, class_11899 centers, Operation<int[]> vanilla) {
        if ((sorting == class_8251.field_43360 || sorting == class_8251.field_43361)
                && centers.method_74170() >= 16 && centers.method_74170() <= QuadOrder.MAX) {
            return QuadOrder.forIndexWriter(centers, sorting == class_8251.field_43361);
        }
        return vanilla.call(sorting, centers);
    }
}
