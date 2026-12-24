package org.bloomclient.cosmetics.mixin.client;

import org.bloomclient.cosmetics.DelightWings;
import org.bloomclient.cosmetics.CapeDetail;
import net.minecraft.util.Identifier;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

//? if <26.1 {
import net.minecraft.client.render.command.OrderedRenderCommandQueue;
import net.minecraft.client.render.entity.feature.CapeFeatureRenderer;
import net.minecraft.client.render.entity.state.PlayerEntityRenderState;
import net.minecraft.client.util.math.MatrixStack;

import net.minecraft.client.render.entity.model.BipedEntityModel;
import net.minecraft.client.render.entity.model.PlayerCapeModel;
import net.minecraft.client.model.TexturedModelData;
import net.minecraft.util.AssetInfo;
@Mixin(CapeFeatureRenderer.class)
abstract class CapeLayerMixin {

    @Shadow @Final private BipedEntityModel<PlayerEntityRenderState> model;
    @Unique private PlayerCapeModel delight$compact;
    @Unique private Identifier delight$selected;

    @Redirect(method="render(Lnet/minecraft/client/util/math/MatrixStack;Lnet/minecraft/client/render/command/OrderedRenderCommandQueue;ILnet/minecraft/client/render/entity/state/PlayerEntityRenderState;FF)V", at=@At(value="FIELD",target="Lnet/minecraft/client/render/entity/feature/CapeFeatureRenderer;model:Lnet/minecraft/client/render/entity/model/BipedEntityModel;"))
    private BipedEntityModel<PlayerEntityRenderState> delight$choose(CapeFeatureRenderer layer, MatrixStack pose,
        OrderedRenderCommandQueue queue, int light, PlayerEntityRenderState state, float a, float b) {
        delight$selected=CapeDetail.select(state.skinTextures.cape().texturePath(),state.squaredDistanceToCamera);
        if(delight$selected==null)return model;
        if(delight$compact==null){
            // Preserve the vanilla cloth pose. Vanilla uses a half-height UV scale.
            TexturedModelData[] compact=new TexturedModelData[1];
            PlayerCapeModel.getTexturedModelData().transform(mesh->{
                compact[0]=TexturedModelData.of(mesh,22,34);
                return mesh;
            });
            delight$compact=new PlayerCapeModel(compact[0].createModel());
        }
        return delight$compact;
    }

    @Redirect(method="render(Lnet/minecraft/client/util/math/MatrixStack;Lnet/minecraft/client/render/command/OrderedRenderCommandQueue;ILnet/minecraft/client/render/entity/state/PlayerEntityRenderState;FF)V", at=@At(value="INVOKE",target="Lnet/minecraft/util/AssetInfo$TextureAsset;texturePath()Lnet/minecraft/util/Identifier;"))
    private Identifier delight$texture(AssetInfo.TextureAsset asset) {
        return delight$selected==null?asset.texturePath():delight$selected;
    }
    @Inject(method = "render(Lnet/minecraft/client/util/math/MatrixStack;Lnet/minecraft/client/render/command/OrderedRenderCommandQueue;ILnet/minecraft/client/render/entity/state/PlayerEntityRenderState;FF)V", at = @At("HEAD"), cancellable = true)
    private void delight$yieldToWings(MatrixStack matrices, OrderedRenderCommandQueue queue, int light,
                                      PlayerEntityRenderState state, float angle, float distance, CallbackInfo callback) {
        if (DelightWings.rendersOnEntity(state.id)) callback.cancel();
    }
}
//?} else {
/*import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.entity.layers.CapeLayer;
import net.minecraft.client.renderer.entity.state.AvatarRenderState;

import net.minecraft.client.model.HumanoidModel;
import net.minecraft.client.model.player.PlayerCapeModel;
import net.minecraft.client.model.geom.builders.LayerDefinition;
import net.minecraft.core.ClientAsset;
@Mixin(CapeLayer.class)
abstract class CapeLayerMixin {

    @Shadow @Final private HumanoidModel<AvatarRenderState> model;
    @Unique private PlayerCapeModel delight$compact;
    @Unique private Identifier delight$selected;

    @Redirect(method="submit(Lcom/mojang/blaze3d/vertex/PoseStack;Lnet/minecraft/client/renderer/SubmitNodeCollector;ILnet/minecraft/client/renderer/entity/state/AvatarRenderState;FF)V", at=@At(value="FIELD",target="Lnet/minecraft/client/renderer/entity/layers/CapeLayer;model:Lnet/minecraft/client/model/HumanoidModel;"))
    private HumanoidModel<AvatarRenderState> delight$choose(CapeLayer layer, PoseStack pose,
        SubmitNodeCollector queue, int light, AvatarRenderState state, float a, float b) {
        delight$selected=CapeDetail.select(state.skin.cape().texturePath(),state.distanceToCameraSq);
        if(delight$selected==null)return model;
        if(delight$compact==null){
            // Preserve the vanilla cloth pose. Vanilla uses a half-height UV scale.
            LayerDefinition[] compact=new LayerDefinition[1];
            PlayerCapeModel.createCapeLayer().apply(mesh->{
                compact[0]=LayerDefinition.create(mesh,22,34);
                return mesh;
            });
            delight$compact=new PlayerCapeModel(compact[0].bakeRoot());
        }
        return delight$compact;
    }

    @Redirect(method="submit(Lcom/mojang/blaze3d/vertex/PoseStack;Lnet/minecraft/client/renderer/SubmitNodeCollector;ILnet/minecraft/client/renderer/entity/state/AvatarRenderState;FF)V", at=@At(value="INVOKE",target="Lnet/minecraft/core/ClientAsset$Texture;texturePath()Lnet/minecraft/resources/Identifier;"))
    private Identifier delight$texture(ClientAsset.Texture asset) {
        return delight$selected==null?asset.texturePath():delight$selected;
    }
    @Inject(method = "submit(Lcom/mojang/blaze3d/vertex/PoseStack;Lnet/minecraft/client/renderer/SubmitNodeCollector;ILnet/minecraft/client/renderer/entity/state/AvatarRenderState;FF)V", at = @At("HEAD"), cancellable = true)
    private void delight$yieldToWings(PoseStack matrices, SubmitNodeCollector queue, int light,
                                      AvatarRenderState state, float angle, float distance, CallbackInfo callback) {
        if (DelightWings.rendersOnEntity(state.id)) callback.cancel();
    }
}
*///?}
