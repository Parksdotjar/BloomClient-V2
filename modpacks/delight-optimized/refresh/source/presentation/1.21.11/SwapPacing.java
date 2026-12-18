package org.delight.presentation.mixin;

import com.llamalad7.mixinextras.injector.ModifyExpressionValue;
import net.minecraft.class_1041;
import net.minecraft.class_310;
import net.vulkanmod.vulkan.Renderer;
import net.vulkanmod.vulkan.framebuffer.SwapChain;
import net.vulkanmod.vulkan.pass.DefaultMainPass;
import net.vulkanmod.vulkan.pass.MainPass;
import org.delight.presentation.ExtraSettings;
import org.delight.presentation.FrameMetrics;
import org.delight.presentation.VulkanHudSurface;
import org.delight.presentation.Pacing;
import org.delight.presentation.Offscreen;
import org.lwjgl.glfw.GLFW;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** Pinned to VulkanMod 0.6.8 for Fabric 1.21.11. */
@Mixin(value = Renderer.class, remap = false)
abstract class SwapPacing {
    @Shadow MainPass mainPass;
    @Shadow private SwapChain swapChain;
    @Unique private MainPass delightDisplay;
    @Unique private DefaultMainPass[] delightTargets;
    @Unique private long delightNextRefresh;
    @Unique private long delightContext;
    @Unique private boolean delightUnsupported;

    // After VulkanMod has waited on the current flight slot's fence. An offscreen
    // frame uses its own color/depth attachments and VulkanMod's no-acquire path.
    // submitFrame still submits, advances fences, releases uploads and rotates slots.
    @ModifyExpressionValue(method="beginFrame", at=@At(value="INVOKE",
        target="Lnet/vulkanmod/vulkan/framebuffer/SwapChain;hasImages()Z"), require=1)
    private boolean delightAcquire(boolean hasImages) {
        if (!hasImages || !Pacing.enabled() || delightUnsupported || delightDisplay != null ||
            swapChain.isAcquired() || swapChain.isVsync() || !(mainPass instanceof DefaultMainPass) ||
            mainPass.getMainFramebuffer() != swapChain || !delightEligible() || Pacing.present())
            return hasImages;

        int count = Renderer.getFramesNum(), slot = Renderer.getCurrentFrame();
        int w = swapChain.getWidth(), h = swapChain.getHeight();
        // Keep additional full-resolution color and depth storage bounded.
        if (w <= 0 || h <= 0 || count < 1 || count > 4 || slot < 0 || slot >= count ||
            (long) w * h * count > 24L * 1024 * 1024) return true;
        if (delightTargets == null) delightTargets = new DefaultMainPass[count];
        if (count != delightTargets.length) return true;
        DefaultMainPass target = delightTargets[slot];
        if (target == null) {
            target = Offscreen.create(swapChain);
            if (target == null) {
                delightUnsupported = true;
                return true;
            }
            delightTargets[slot] = target;
        }
        delightDisplay = mainPass;
        mainPass = target;
        return false;
    }

    @ModifyExpressionValue(method="submitFrame", at=@At(value="INVOKE",
        target="Lorg/lwjgl/vulkan/KHRSwapchain;vkQueuePresentKHR(Lorg/lwjgl/vulkan/VkQueue;Lorg/lwjgl/vulkan/VkPresentInfoKHR;)I"),
        require=1)
    private int delight$presented(int result) {
        if (result == org.lwjgl.vulkan.VK10.VK_SUCCESS) Pacing.sent();
        return result;
    }

    // endFrame may return early. Count actual submissions, including offscreen
    // frames, independently of whether Minecraft drew a HUD or presented.
    @Inject(method="endFrame", at=@At(value="INVOKE",
        target="Lnet/vulkanmod/vulkan/Renderer;submitFrame()V", shift=At.Shift.AFTER), require=1)
    private void delight$recordFrame(CallbackInfo ci) {
        if (ExtraSettings.hudMode() > 0)
            FrameMetrics.frame(VulkanHudSurface.playing(class_310.method_1551()));
    }

    @Inject(method="endFrame", at=@At("RETURN"), require=1)
    private void delightRestore(CallbackInfo ci) {
        if (delightDisplay != null) {
            mainPass = delightDisplay;
            delightDisplay = null;
        }
    }

    @Inject(method="recreateSwapChain", at=@At(value="INVOKE",
        target="Lnet/vulkanmod/vulkan/Vulkan;waitIdle()V", shift=At.Shift.AFTER), require=1)
    private void delightResize(CallbackInfo ci) { delightDispose(); }

    @Inject(method="cleanUpResources", at=@At("HEAD"), require=1)
    private void delightShutdown(CallbackInfo ci) { delightDispose(); }

    @Unique
    private void delightDispose() {
        if (delightDisplay != null) {
            mainPass = delightDisplay;
            delightDisplay = null;
        }
        if (delightTargets != null) {
            for (DefaultMainPass target : delightTargets) if (target != null) Offscreen.release(target);
            delightTargets = null;
        }
        delightUnsupported = false;
        delightNextRefresh = 0;
    }

    @Unique
    private boolean delightEligible() {
        class_310 game = class_310.method_1551();
        if (game == null || game.field_1687 == null || game.field_1724 == null ||
            game.field_1755 != null || game.method_18506() != null ||
            game.method_1493() || !game.method_1569() || !game.method_22108()) return false;
        class_1041 view = game.method_22683();
        long window = view.method_4490();
        if (window == 0 || view.method_61946() ||
            view.method_4489() <= 0 || view.method_4506() <= 0 ||
            game.field_1690.method_42433().method_41753() ||
            game.field_1690.method_42524().method_41753() != 260 ||
            game.method_61964().method_61937() != 260) return false;

        long now = System.nanoTime();
        if (delightContext != window || now - delightNextRefresh >= 0) {
            // Minecraft's default refresh query picks the primary display for any
            // windowed client. Use the display containing most of this window.
            var monitor = view.method_20831();
            if (monitor == null || monitor.method_1622() == 0L) return false;
            var mode = GLFW.glfwGetVideoMode(monitor.method_1622());
            if (mode == null || mode.refreshRate() <= 0) return false;
            Pacing.refresh(mode.refreshRate());
            delightContext = window;
            delightNextRefresh = now + 1_000_000_000L;
        }
        return true;
    }
}
