package org.bloomclient.cosmetics.tweaks;

import net.minecraft.client.MinecraftClient;
import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gl.RenderPipelines;
import net.minecraft.item.ItemStack;
import net.minecraft.item.BlockItem;
import net.minecraft.block.ShulkerBoxBlock;
import net.minecraft.component.DataComponentTypes;
import net.minecraft.util.Identifier;
import net.minecraft.util.collection.DefaultedList;
import static org.bloomclient.cosmetics.tweaks.Setting.*;

public final class BoxPreview {
    private static final Identifier BOX = Identifier.of("minecraft","textures/gui/container/shulker_box.png");
    private static final Feature F = Feature.SHULKER;

    public static boolean draw(DrawContext g, ItemStack stack, int mx, int my) {
        var mc = MinecraftClient.getInstance();
        if (!Preferences.on(F,ENABLED) || mc.player == null || !mc.player.currentScreenHandler.getCursorStack().isEmpty()
            || !(stack.getItem() instanceof BlockItem block) || !(block.getBlock() instanceof ShulkerBoxBlock box)) return false;
        boolean shift;
        //? if <26.3 {
        shift = org.lwjgl.glfw.GLFW.glfwGetKey(mc.getWindow().getHandle(),340) == 1 ||
                org.lwjgl.glfw.GLFW.glfwGetKey(mc.getWindow().getHandle(),344) == 1;
        //?} else {
        /*shift = com.mojang.blaze3d.platform.InputConstants.isKeyDown(com.mojang.blaze3d.platform.InputConstants.KEY_LSHIFT) ||
                  com.mojang.blaze3d.platform.InputConstants.isKeyDown(com.mojang.blaze3d.platform.InputConstants.KEY_RSHIFT);
        *///?}
        if (shift != Preferences.on(F,PREVIEW_MODE)) return false;
        var cells = DefaultedList.ofSize(27,ItemStack.EMPTY);
        var contents = stack.get(DataComponentTypes.CONTAINER);
        if (contents != null) contents.copyTo(cells);
        int width = g.getScaledWindowWidth(), height = g.getScaledWindowHeight();
        float scale = Math.min(Preferences.get(F,BOX_SCALE)/100f, Math.min(width/176f,height/77f));
        int w = (int)Math.ceil(176*scale), h = (int)Math.ceil(77*scale);
        int x = Math.clamp(mx+12+w <= width ? mx+12 : mx-w-12,0,width-w);
        int y = Math.clamp(my-12,0,height-h);
        int tint = -1;
        if (Preferences.on(F,TINT)) {
            //? if <26.4 {
            int rgb = box.getColor() == null ? 0x9966bb : box.getColor().getEntityColor();
            //?} else {
            /*int rgb = box.getColor() == null ? 0x9966bb : net.minecraft.component.type.DyedColorComponent.applyDyes(
                (net.minecraft.component.type.DyedColorComponent) null, java.util.List.of(box.getColor())).rgb();
            *///?}
            tint = 0xff000000 | ((rgb & 0xfefefe) >>> 1) + 0x808080;
        }
        g.createNewRootLayer();
        var m = g.getMatrices();
        m.pushMatrix();
        m.translate(x,y);
        m.scale(scale,scale);
        // One native container top and its bottom lip. The 27 slots are already in this texture.
        g.drawTexture(RenderPipelines.GUI_TEXTURED,BOX,0,0,0f,0f,176,72,256,256,tint);
        g.drawTexture(RenderPipelines.GUI_TEXTURED,BOX,0,72,0f,161f,176,5,256,256,tint);
        if (Preferences.on(F,TITLE))
            g.drawText(mc.textRenderer,mc.textRenderer.trimToWidth(stack.getName().getString(),160),8,6,0xff222222,false);
        for (int i=0; i<27; i++) {
            var item = cells.get(i);
            if (item.isEmpty()) continue;
            int sx = 8 + (i%9)*18, sy = 18 + (i/9)*18;
            g.drawItem(item,sx,sy);
            g.drawStackOverlay(mc.textRenderer,item,sx,sy);
        }
        m.popMatrix();
        return true;
    }
}
