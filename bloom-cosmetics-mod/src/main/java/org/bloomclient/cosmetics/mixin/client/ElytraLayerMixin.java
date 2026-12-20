package org.bloomclient.cosmetics.mixin.client;

import org.bloomclient.cosmetics.DelightWings;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

//? if <26.1 {
import net.minecraft.client.util.math.MatrixStack;
import net.minecraft.client.render.command.OrderedRenderCommandQueue;
import net.minecraft.client.render.entity.feature.ElytraFeatureRenderer;
import net.minecraft.client.render.entity.state.BipedEntityRenderState;
import net.minecraft.client.render.entity.state.PlayerEntityRenderState;

@Mixin(ElytraFeatureRenderer.class)
abstract class ElytraLayerMixin {
    @Inject(method = "render(Lnet/minecraft/client/util/math/MatrixStack;Lnet/minecraft/client/render/command/OrderedRenderCommandQueue;ILnet/minecraft/client/render/entity/state/BipedEntityRenderState;FF)V", at = @At("HEAD"), cancellable = true)
    private void delight$checkCosmetic(MatrixStack matrices, OrderedRenderCommandQueue queue,
                                        int light, BipedEntityRenderState state, float angle, float distance, CallbackInfo callback) {
        if (state instanceof PlayerEntityRenderState player
                && DelightWings.replacesElytra(player.id)) callback.cancel();
    }
}
//?} else {
/*import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.entity.layers.WingsLayer;
import net.minecraft.client.renderer.entity.state.HumanoidRenderState;
import net.minecraft.client.renderer.entity.state.AvatarRenderState;

@Mixin(WingsLayer.class)
abstract class ElytraLayerMixin {
    @Inject(method = "submit(Lcom/mojang/blaze3d/vertex/PoseStack;Lnet/minecraft/client/renderer/SubmitNodeCollector;ILnet/minecraft/client/renderer/entity/state/HumanoidRenderState;FF)V", at = @At("HEAD"), cancellable = true)
    private void delight$checkCosmetic(PoseStack matrices, SubmitNodeCollector queue,
                                        int light, HumanoidRenderState state, float angle, float distance, CallbackInfo callback) {
        if (state instanceof AvatarRenderState player
                && DelightWings.replacesElytra(player.id)) callback.cancel();
    }
}
*///?}
