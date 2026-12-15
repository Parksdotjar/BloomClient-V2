package org.bloomclient.cosmetics.tweaks;

import net.minecraft.client.MinecraftClient;
import net.minecraft.util.hit.BlockHitResult;
import static org.bloomclient.cosmetics.tweaks.Setting.*;

final class UtilityHud {
    static void build(Hud.Panel panel,boolean preview) {
        var client=MinecraftClient.getInstance();
        var player=client.player;
        var f=panel.f;
        if (client.world==null) return;
        switch (f) {
            case SPACE -> {
                var inventory=player.getInventory();
                int free=0;
                for (int i=0;i<36;i++) if (inventory.getStack(i).isEmpty()) free++;
                String message=switch (Preferences.get(f,SPACE_MODE)) {
                    case 1 -> (36-free)+" / 36 used";
                    case 2 -> (36-free)+" used · "+free+" free";
                    default -> free+" slots free";
                };
                panel.text(message,0,0,free<Preferences.get(f,SPACE_WARN) ? Hud.WARN : Hud.WHITE);
            }
            case LIGHT -> {
                var pos=client.player.getBlockPos();
                int block=client.world.getLightLevel(net.minecraft.world.LightType.BLOCK,pos);
                int sky=client.world.getLightLevel(net.minecraft.world.LightType.SKY,pos);
                int mode=Preferences.get(f,LIGHT_MODE);
                int color=(mode==2 ? sky : block)<=Preferences.get(f,DARK_AT) ? Hud.WARN : Hud.WHITE;
                panel.text(mode==2 ? "Sky "+sky : "Block "+block+(mode==0 ? " · Sky "+sky : ""),0,0,color);
            }
            case TARGET -> {
                if (!(client.crosshairTarget instanceof BlockHitResult hit) || hit.getType()!=net.minecraft.util.hit.HitResult.Type.BLOCK) {
                    if (preview) panel.text("Stone · 3 m",0,0,Hud.WHITE);
                    return;
                }
                var pos=hit.getBlockPos();
                var stack=client.world.getBlockState(pos).getBlock().asItem().getDefaultStack();
                String label=client.world.getBlockState(pos).getBlock().getName().getString();
                int x=stack.isEmpty()?0:20;
                if (x!=0) panel.item(stack,0,1,false);
                boolean coords=Preferences.on(f,TARGET_POS);
                panel.text(label+distance(f,player.getX(),player.getY(),player.getZ(),pos.getX(),pos.getY(),pos.getZ()),x,coords?0:5,Hud.WHITE);
                if (coords) panel.text(pos.getX()+" "+pos.getY()+" "+pos.getZ(),x,10,Hud.WHITE);
            }
            case DEATH -> {
                var death=client.player.getLastDeathPos().orElse(null);
                if (death==null || death.dimension()!=client.world.getRegistryKey()) {
                    if (preview) panel.text("Last death · 120 64 -32",0,0,Hud.WHITE);
                    return;
                }
                var pos=death.pos();
                int x=pos.getX(),y=pos.getY(),z=pos.getZ();
                double meters=meters(player.getX(),player.getY(),player.getZ(),x,y,z);
                if (!preview && meters<Preferences.get(f,HIDE_NEAR)) return;
                panel.text("Last death · "+x+" "+y+" "+z+(Preferences.on(f,DISTANCE)?" · "+Math.round(meters)+" m":""),0,0,Hud.WHITE);
            }
            default -> {}
        }
    }

    private static String distance(Feature f,double px,double py,double pz,int x,int y,int z) {
        return Preferences.on(f,DISTANCE) ? " · "+Math.round(meters(px,py,pz,x,y,z))+" m" : "";
    }
    static double meters(double px,double py,double pz,int x,int y,int z) {
        return Math.hypot(Math.hypot(px-x-.5,pz-z-.5),py-y);
    }
}
