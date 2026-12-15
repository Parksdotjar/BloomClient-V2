package org.bloomclient.cosmetics.tweaks;

import net.minecraft.client.MinecraftClient;
import net.minecraft.client.gui.DrawContext;
import net.minecraft.item.ItemStack;
import net.minecraft.item.Items;
import net.minecraft.registry.Registries;
import static org.bloomclient.cosmetics.tweaks.Setting.*;

public final class PickupFeed {
    private static final Feature F=Feature.PICKUPS;
    private static final PickupRows<ItemStack> feed=new PickupRows<>();
    private static Object owner,level;
    private static int value(Setting s) { return Preferences.get(F,s); }
    private static long now() { return System.nanoTime()/1_000_000L; }

    static void tick(MinecraftClient client) {
        if (client.player!=owner || client.world!=level || value(ENABLED)==0) {
            owner=client.player;
            level=client.world;
            feed.rows.clear();
        }
        if (!feed.rows.isEmpty()) feed.expire(now(),value(FEED_TIME)*1000,value(FEED_ROWS));
    }

    public static void collect(ItemStack stack,int amount) {
        if (value(ENABLED)==0 || stack.isEmpty() || amount<value(FEED_MIN)) return;
        tick(MinecraftClient.getInstance());
        if (Preferences.hidden().contains(Registries.ITEM.getId(stack.getItem()).toString())) return;
        feed.add(stack.copyWithCount(1),amount,now(),value(FEED_SPEED),value(FEED_ROWS),
            (a,b) -> value(FEED_GROUP)!=0 && ItemStack.areItemsAndComponentsEqual(a,b));
        PickupSound.play(value(FEED_VOLUME));
    }

    static void build(Hud.Panel panel, boolean preview) {
        if (!preview && feed.rows.isEmpty()) return;
        int width=132, height=value(FEED_ROWS)*20;
        panel.add(0,0,width,height,g -> {
            long time=now();
            if (preview) {
                row(g,Items.DIAMOND.getDefaultStack(),12,width,height-20,1,panel.shadow);
                if (height>=40) row(g,Items.COBBLESTONE.getDefaultStack(),64,width,height-40,1,panel.shadow);
                return;
            }
            for (var entry:feed.rows) {
                int motion=value(FEED_MOTION), duration=value(FEED_SPEED);
                double offset=motion==0 ? entry.position(time,duration) : entry.target;
                double fade=motion==2 ? 1 : entry.opacity(time,duration,1000*value(FEED_TIME));
                row(g,entry.item,entry.count,width,(float)(height-20-20*offset),fade,panel.shadow);
            }
        });
    }

    private static void row(DrawContext g, ItemStack stack,long count,int width,float y,double fade,boolean shadow) {
        if (fade<.04) return;
        var textRenderer=MinecraftClient.getInstance().textRenderer;
        var m=g.getMatrices();
        m.pushMatrix();
        m.translate(0,y);
        final int centerY=10;
        boolean icon=value(ICON)==0;
        String quantity=" ×"+count;
        String label=textRenderer.trimToWidth(stack.getName().getString(),width-24-textRenderer.getWidth(quantity))+quantity;
        int left=width-textRenderer.getWidth(label)-3;
        int opacity=Preferences.get(value(OWN_OPACITY)>0 ? F : null,OPACITY);
        if (opacity>0) g.fill(left-(icon?22:3),0,width,centerY*2,(int)(opacity*2.55*fade)<<24);
        if (icon) {
            m.pushMatrix();
            m.translate(left-11,centerY);
            m.scale((float)fade,(float)fade);
            g.drawItem(stack,-8,-8);
            m.popMatrix();
        }
        // Vanilla capitals and digits occupy seven pixels. Exclude the shadow and line spacing.
        m.translate(0,centerY-3.5f);
        g.drawText(textRenderer,label,left,0,((int)(255*fade)<<24)|0xffffff,shadow);
        m.popMatrix();
    }
}
