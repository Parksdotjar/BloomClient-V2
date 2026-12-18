package org.delight.presentation.mixin;

import com.llamalad7.mixinextras.injector.ModifyExpressionValue;
import com.llamalad7.mixinextras.injector.wrapoperation.Operation;
import com.llamalad7.mixinextras.injector.wrapoperation.WrapOperation;
import net.vulkanmod.vulkan.framebuffer.Framebuffer;
import net.vulkanmod.vulkan.framebuffer.SwapChain;
import net.vulkanmod.vulkan.pass.DefaultMainPass;
import org.delight.presentation.Offscreen;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;

@Mixin(value = DefaultMainPass.class, remap = false)
abstract class OffscreenTarget {
    @ModifyExpressionValue(method="createResources", at=@At(value="INVOKE",
        target="Lnet/vulkanmod/vulkan/framebuffer/SwapChain;hasImages()Z"), require=1)
    private boolean delightUseSwapChain(boolean present) {
        return present && Offscreen.template() == null;
    }

    @WrapOperation(method="createResources", at=@At(value="INVOKE",
        target="Lnet/vulkanmod/vulkan/framebuffer/Framebuffer;builder(IIIZ)Lnet/vulkanmod/vulkan/framebuffer/Framebuffer$Builder;"), require=1)
    private Framebuffer.Builder delightMatchSize(int w, int h, int levels, boolean depth,
                                                Operation<Framebuffer.Builder> original) {
        SwapChain chain = Offscreen.template();
        if (chain == null) return original.call(w, h, levels, depth);
        return original.call(chain.getWidth(), chain.getHeight(), levels, depth).setFormat(chain.getFormat());
    }
}
