package org.delight.presentation.mixin;

import com.llamalad7.mixinextras.injector.WrapWithCondition;
import com.mojang.blaze3d.platform.Monitor;
import com.mojang.blaze3d.platform.Window;
import com.mojang.renderpearl.api.device.GpuSurface;
import net.minecraft.client.Minecraft;
import net.minecraft.client.Options;
import org.delight.presentation.ExtraSettings;
import org.delight.presentation.FrameMetrics;
import org.delight.presentation.HudOverlay;
import org.delight.presentation.Pacing;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = Minecraft.class, remap = false)
abstract class SwapPacing {
    @Unique private long delightNextRefresh;
    @Unique private int delightWidth, delightHeight;

    // Both blitFromTexture and present are already conditional on isAcquired().
    // Never drop a present on an acquired image or skip rendering/submit/endFrame.
    @WrapWithCondition(method = "renderFrame(Z)V", at = @At(value = "INVOKE",
        target = "Lcom/mojang/renderpearl/api/device/GpuSurface;acquireNextTexture()V"),
        require = 0, remap = false)
    private boolean delightAcquire(GpuSurface surface) {
        if (!Pacing.enabled()) return true;
        Minecraft mc = (Minecraft)(Object)this;
        if (mc.level == null || mc.player == null || !mc.isRunning() || !mc.isWindowActive() ||
            mc.isPaused() || mc.gui.screen() != null || mc.gui.overlay() != null ||
            mc.options.enableVsync().get() ||
            mc.options.framerateLimit().get() != Options.UNLIMITED_FRAMERATE_CUTOFF ||
            mc.getFramerateLimitTracker().getFramerateLimit() != Options.UNLIMITED_FRAMERATE_CUTOFF)
            return true;

        Window window = mc.getWindow();
        int width = window.getWidth(), height = window.getHeight();
        if (window.isIconified() || width <= 0 || height <= 0) return true;
        boolean resized = width != delightWidth || height != delightHeight;
        long now = System.nanoTime();
        if (resized || now - delightNextRefresh >= 0) {
            Monitor monitor = window.findBestMonitor();
            Pacing.refresh(monitor == null ? 0 : Math.round(monitor.currentMode().getRefreshRate()));
            delightWidth = width;
            delightHeight = height;
            delightNextRefresh = now + 1_000_000_000L;
        }
        return resized || Pacing.present();
    }

    @Inject(method = "renderFrame(Z)V", at = @At(value = "INVOKE",
        target = "Lcom/mojang/renderpearl/api/device/GpuSurface;present()V", shift = At.Shift.AFTER),
        require = 0, remap = false)
    private void delightPresented(boolean tick, CallbackInfo ci) { Pacing.sent(); }

    @Inject(method = "renderFrame(Z)V", at = @At("RETURN"), require = 1)
    private void delight$sample(boolean tick, CallbackInfo ci) {
        if (ExtraSettings.hudMode() != 0)
            FrameMetrics.frame(HudOverlay.active((Minecraft)(Object)this));
    }
}
