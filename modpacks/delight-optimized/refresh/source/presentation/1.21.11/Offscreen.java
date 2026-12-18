package org.delight.presentation;

import net.vulkanmod.vulkan.framebuffer.Framebuffer;
import net.vulkanmod.vulkan.framebuffer.SwapChain;
import net.vulkanmod.vulkan.pass.DefaultMainPass;

/** Construction is render-thread-only, scoped to one DefaultMainPass factory call. */
public final class Offscreen {
    private static final ThreadLocal<SwapChain> TEMPLATE = new ThreadLocal<>();
    private Offscreen() {}
    public static SwapChain template() { return TEMPLATE.get(); }

    public static DefaultMainPass create(SwapChain chain) {
        TEMPLATE.set(chain);
        try {
            DefaultMainPass pass = DefaultMainPass.create();
            Framebuffer target = pass.getMainFramebuffer();
            if (target instanceof SwapChain || target.getWidth() != chain.getWidth() ||
                target.getHeight() != chain.getHeight() || target.getFormat() != chain.getFormat() ||
                target.getDepthFormat() != chain.getDepthFormat()) {
                release(pass);
                return null;
            }
            return pass;
        } finally {
            TEMPLATE.remove();
        }
    }

    public static void release(DefaultMainPass pass) {
        Framebuffer target = pass.getMainFramebuffer();
        if (!(target instanceof SwapChain)) target.cleanUp(true);
        pass.cleanUp();
    }
}
