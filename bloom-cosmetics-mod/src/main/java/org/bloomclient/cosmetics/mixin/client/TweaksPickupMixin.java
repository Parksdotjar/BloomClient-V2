package org.bloomclient.cosmetics.mixin.client;

import net.minecraft.client.MinecraftClient;
import net.minecraft.client.network.ClientPlayNetworkHandler;
import net.minecraft.network.packet.s2c.play.ItemPickupAnimationS2CPacket;
import net.minecraft.entity.ItemEntity;
import org.bloomclient.cosmetics.tweaks.PickupFeed;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(ClientPlayNetworkHandler.class)
abstract class TweaksPickupMixin {
    @Inject(method="onItemPickupAnimation", at=@At("HEAD"))
    private void delightPickup(ItemPickupAnimationS2CPacket packet, CallbackInfo ci) {
        var client = MinecraftClient.getInstance();
        if (!client.isOnThread() || client.player == null || client.world == null
            || packet.getCollectorEntityId() != client.player.getId()) return;
        if (client.world.getEntityById(packet.getEntityId()) instanceof ItemEntity pickup)
            PickupFeed.collect(pickup.getStack(), packet.getStackAmount());
    }
}
