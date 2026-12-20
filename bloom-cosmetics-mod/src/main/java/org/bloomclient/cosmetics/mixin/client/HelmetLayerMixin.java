package org.bloomclient.cosmetics.mixin.client;

import org.bloomclient.cosmetics.DelightWings;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import net.minecraft.entity.EquipmentSlot;
import net.minecraft.item.ItemStack;

//? if <26.1 {
import net.minecraft.client.util.math.MatrixStack;
import net.minecraft.client.render.command.OrderedRenderCommandQueue;
import net.minecraft.client.render.entity.feature.ArmorFeatureRenderer;
import net.minecraft.client.render.entity.state.BipedEntityRenderState;
import net.minecraft.client.render.entity.state.PlayerEntityRenderState;

@Mixin(ArmorFeatureRenderer.class)
abstract class HelmetLayerMixin {
    @Inject(method = "renderArmor", at = @At("HEAD"), cancellable = true)
    private void delight$checkCosmetic(MatrixStack matrices, OrderedRenderCommandQueue queue,
                                        ItemStack stack, EquipmentSlot slot, int light, BipedEntityRenderState state, CallbackInfo callback) {
        if (slot == EquipmentSlot.HEAD && !stack.isEmpty() && state instanceof PlayerEntityRenderState player
                && DelightWings.hidesHelmet(player.id)) callback.cancel();
    }
}
//?} else {
/*import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.entity.layers.HumanoidArmorLayer;
import net.minecraft.client.renderer.entity.state.HumanoidRenderState;
import net.minecraft.client.renderer.entity.state.AvatarRenderState;

@Mixin(HumanoidArmorLayer.class)
abstract class HelmetLayerMixin {
    @Inject(method = "renderArmorPiece", at = @At("HEAD"), cancellable = true)
    private void delight$checkCosmetic(PoseStack matrices, SubmitNodeCollector queue,
                                        ItemStack stack, EquipmentSlot slot, int light, HumanoidRenderState state, CallbackInfo callback) {
        if (slot == EquipmentSlot.HEAD && !stack.isEmpty() && state instanceof AvatarRenderState player
                && DelightWings.hidesHelmet(player.id)) callback.cancel();
    }
}
*///?}
