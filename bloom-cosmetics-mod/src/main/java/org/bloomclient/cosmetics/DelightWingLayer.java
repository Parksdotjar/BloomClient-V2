package org.bloomclient.cosmetics;

import net.minecraft.client.MinecraftClient;
import net.minecraft.client.network.AbstractClientPlayerEntity;
import org.joml.Matrix3f;
import org.joml.Matrix4f;
import org.joml.Vector3f;

//? if <26.1 {
import net.fabricmc.fabric.api.client.rendering.v1.LivingEntityFeatureRendererRegistrationCallback;
import net.minecraft.client.render.OverlayTexture;
import net.minecraft.client.render.RenderLayers;
import net.minecraft.client.render.command.OrderedRenderCommandQueue;
import net.minecraft.client.render.entity.PlayerEntityRenderer;
import net.minecraft.client.render.entity.feature.FeatureRenderer;
import net.minecraft.client.render.entity.feature.FeatureRendererContext;
import net.minecraft.client.render.entity.model.PlayerEntityModel;
import net.minecraft.client.render.entity.state.PlayerEntityRenderState;
import net.minecraft.client.util.math.MatrixStack;
//?} else {
/*import com.mojang.blaze3d.vertex.PoseStack;
import net.fabricmc.fabric.api.client.rendering.v1.LivingEntityRenderLayerRegistrationCallback;
import net.minecraft.client.model.player.PlayerModel;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.entity.RenderLayerParent;
import net.minecraft.client.renderer.entity.layers.RenderLayer;
import net.minecraft.client.renderer.entity.player.AvatarRenderer;
import net.minecraft.client.renderer.entity.state.AvatarRenderState;
import net.minecraft.client.renderer.rendertype.RenderTypes;
import net.minecraft.client.renderer.texture.OverlayTexture;
*///?}

//? if <26.1 {
final class DelightWingLayer extends FeatureRenderer<PlayerEntityRenderState, PlayerEntityModel> {
    private final DelightWings source;
    private final boolean hat;
    private final java.util.Map<Object, HatBounce> motion = new java.util.WeakHashMap<>();
    DelightWingLayer(FeatureRendererContext<PlayerEntityRenderState, PlayerEntityModel> context, DelightWings source) {
        super(context);
        this.source = source;
        this.hat = source == DelightWings.hats();
    }

    @SuppressWarnings("unchecked")
    static void register() {
        LivingEntityFeatureRendererRegistrationCallback.EVENT.register((entityType, renderer, helper, context) -> {
            if (renderer instanceof PlayerEntityRenderer player) {
                helper.register(new DelightWingLayer(player, DelightWings.get()));
                helper.register(new DelightWingLayer(player, DelightWings.hats()));
                helper.register(new DelightWingLayer(player, DelightWings.buddies()));
                helper.register(new DelightWingLayer(player, DelightWings.auras()));
            }
        });
    }

    @Override
    public void render(MatrixStack matrices, OrderedRenderCommandQueue queue, int light, PlayerEntityRenderState state, float limbAngle, float limbDistance) {
        DelightWings.Equipped asset = equipped(state.id, source);
        if (asset == null) return;
        matrices.push();
        try {
            getContextModel().getRootPart().applyTransform(matrices);
            if (source == DelightWings.auras()) {
                matrices.scale(.0625f, -.0625f, -.0625f);
                matrices.translate(0, -5, -2);
                var texture = asset.textures().get("texture-0.png");
                if (texture == null) return;
                var frame = AuraMotion.frame(asset.model(), asset.colors(), System.nanoTime()/1_000_000L, auraFacing(state.id));
                queue.submitCustom(matrices, RenderLayers.entityTranslucent(texture), (entry, consumer) -> {
                    for (var batch : asset.model().batches()) {
                        var transform = frame[batch.matrix()];
                        if (transform == null) continue;
                        int tint = AuraMotion.tint(asset.colors(), batch.mix());
                        emit(batch.vertices(), transform, (point, normal, u, v) ->
                            consumer.vertex(entry, point.x, point.y, point.z).color(tint).texture(u, v).overlay(OverlayTexture.DEFAULT_UV).light(0xf000f0).normal(entry, normal.x, normal.y, normal.z));
                    }
                });
                return;
            }
            (hat ? getContextModel().head : getContextModel().body).applyTransform(matrices);
            matrices.scale(.0625f, -.0625f, -.0625f);
            if (hat) matrices.translate(0, 7.375f, 0);
            else matrices.translate(0, asset.backY(), -2);
            long milliseconds = System.nanoTime() / 1_000_000L;
            var animated = pose(asset.model(), state.id, state.age, milliseconds);
            var bounce = asset.reactive() ? bounce(motion, state.id, state.age) : HatBounce.Motion.REST;
            for (var batch : asset.model().batches()) {
                var texture = asset.textures().get(batch.texture());
                if (texture == null) continue;
                var transform = displaced(animated[batch.matrix()], batch.bounce(), bounce);
                int tint = (asset.model().defaults() != null && batch.color() != null && !"fixed".equals(batch.tint())) ? batch.accentColor(asset.colors(), asset.model().defaults(), milliseconds) : 0xff000000 | batch.rgb(asset.colors());
                queue.submitCustom(matrices, RenderLayers.entityCutoutNoCull(texture), (entry, consumer) ->
                    emit(batch.vertices(), transform, (point, normal, u, v) ->
                        consumer.vertex(entry, point.x, point.y, point.z).color(tint)
                            .texture(u, v).overlay(OverlayTexture.DEFAULT_UV).light(batch.packedLight(light))
                            .normal(entry, normal.x, normal.y, normal.z)));
            }
        } finally { matrices.pop(); }
    }
//?} else {
/*final class DelightWingLayer extends RenderLayer<AvatarRenderState, PlayerModel> {
    private final DelightWings source;
    private final boolean hat;
    private final java.util.Map<Object, HatBounce> motion = new java.util.WeakHashMap<>();
    DelightWingLayer(RenderLayerParent<AvatarRenderState, PlayerModel> context, DelightWings source) {
        super(context);
        this.source = source;
        this.hat = source == DelightWings.hats();
    }

    static void register() {
        LivingEntityRenderLayerRegistrationCallback.EVENT.register((entityType, renderer, helper, context) -> {
            if (renderer instanceof AvatarRenderer<?> player) {
                helper.register(new DelightWingLayer(player, DelightWings.get()));
                helper.register(new DelightWingLayer(player, DelightWings.hats()));
                helper.register(new DelightWingLayer(player, DelightWings.buddies()));
                helper.register(new DelightWingLayer(player, DelightWings.auras()));
            }
        });
    }

    @Override
    public void submit(PoseStack matrices, SubmitNodeCollector queue, int light, AvatarRenderState state, float limbAngle, float limbDistance) {
        DelightWings.Equipped asset = equipped(state.id, source);
        if (asset == null) return;
        matrices.pushPose();
        try {
            getParentModel().root().translateAndRotate(matrices);
            if (source == DelightWings.auras()) {
                matrices.scale(.0625f, -.0625f, -.0625f);
                matrices.translate(0, -5, -2);
                var texture = asset.textures().get("texture-0.png");
                if (texture == null) return;
                var frame = AuraMotion.frame(asset.model(), asset.colors(), System.nanoTime()/1_000_000L, auraFacing(state.id));
                queue.submitCustomGeometry(matrices, RenderTypes.entityTranslucent(texture), (entry, consumer) -> {
                    for (var batch : asset.model().batches()) {
                        var transform = frame[batch.matrix()];
                        if (transform == null) continue;
                        int tint = AuraMotion.tint(asset.colors(), batch.mix());
                        emit(batch.vertices(), transform, (point, normal, u, v) ->
                            consumer.addVertex(entry, point).setColor(tint).setUv(u, v).setOverlay(OverlayTexture.NO_OVERLAY).setLight(0xf000f0).setNormal(entry, normal));
                    }
                });
                return;
            }
            (hat ? getParentModel().head : getParentModel().body).translateAndRotate(matrices);
            matrices.scale(.0625f, -.0625f, -.0625f);
            if (hat) matrices.translate(0, 7.375f, 0);
            else matrices.translate(0, asset.backY(), -2);
            long milliseconds = System.nanoTime() / 1_000_000L;
            var animated = pose(asset.model(), state.id, state.ageInTicks, milliseconds);
            var bounce = asset.reactive() ? bounce(motion, state.id, state.ageInTicks) : HatBounce.Motion.REST;
            for (var batch : asset.model().batches()) {
                var texture = asset.textures().get(batch.texture());
                if (texture == null) continue;
                var transform = displaced(animated[batch.matrix()], batch.bounce(), bounce);
                int tint = (asset.model().defaults() != null && batch.color() != null && !"fixed".equals(batch.tint())) ? batch.accentColor(asset.colors(), asset.model().defaults(), milliseconds) : 0xff000000 | batch.rgb(asset.colors());
                queue.submitCustomGeometry(matrices, RenderTypes.entityCutout(texture), (entry, consumer) ->
                    emit(batch.vertices(), transform, (point, normal, u, v) ->
                        consumer.addVertex(entry, point).setColor(tint)
                            .setUv(u, v).setOverlay(OverlayTexture.NO_OVERLAY).setLight(batch.packedLight(light)).setNormal(entry, normal)));
            }
        } finally { matrices.popPose(); }
    }
*///?}

    // Both slots sample the same wearer once per age, even when rendering remote players.
    private static final java.util.Map<Object, MochiMotion> mochi = new java.util.WeakHashMap<>();

    private static final java.util.Map<Object, FlipFollow> followers = new java.util.WeakHashMap<>();

    private static final java.util.Map<Object, NightfangMotion> nightfang = new java.util.WeakHashMap<>();

    private static Matrix4f[] pose(DelightWingData.Model model, int entityId, float age, long milliseconds) {
        boolean swimming = "nimbus".equals(model.id());
        boolean follows = "buddy".equals(model.slot()) && (swimming || "flip-waffle".equals(model.id()));
        boolean folding = "nightfang-wings".equals(model.id()) && model.slot() == null && model.duration() == 4800;
        if (!folding && !follows && model.mochi() == null) return model.pose(milliseconds);
        MinecraftClient client = MinecraftClient.getInstance();
        //? if <26.1 {
        if (client.world == null || !(client.world.getEntityById(entityId) instanceof AbstractClientPlayerEntity player)) return model.pose(milliseconds);
        //?} else {
        /*if (client.world == null || !(client.world.getEntity(entityId) instanceof AbstractClientPlayerEntity player)) return model.pose(milliseconds);
        *///?}
        if (folding) {
            var wings = nightfang.computeIfAbsent(player, ignored -> new NightfangMotion());
            wings.update(age, player.getX(), player.getY(), player.getZ(),
                player.isGliding() || player.getAbilities().flying);
            return wings.sample(model);
        }
        if (follows) {
            var animated = model.pose(milliseconds);
            if (player.hasVehicle()) {
                followers.remove(player);
                return animated;
            }
            var follow = followers.computeIfAbsent(player, ignored -> new FlipFollow());
            //? if <26.1 {
            float bodyYaw = player.bodyYaw;
            //?} else {
            /*float bodyYaw = player.yBodyRot;
            *///?}
            int tick = (int) age;
            follow.tick(tick, player.getX(), player.getY(), player.getZ(), bodyYaw, player.isOnGround());
            boolean hat = !player.getEquippedStack(net.minecraft.entity.EquipmentSlot.HEAD).isEmpty()
                || equipped(entityId, true) != null;
            var back = equipped(entityId, false);
            boolean wings = back != null && back.model().slot() == null;
            applyFollow(animated, follow.frame(age - tick, hat, wings, swimming), swimming);
            return animated;
        }
        var motion = mochi.computeIfAbsent(player, ignored -> new MochiMotion());
        //? if <26.1 {
        boolean sneaking = player.isSneaking();
        //?} else {
        /*boolean sneaking = player.isCrouching();
        *///?}
        motion.update(age, player.isSprinting(), sneaking, player.isOnGround(), player.hurtTime, player.hasVehicle());
        return motion.pose(model.mochi(), "hat".equals(model.slot()));
    }

    // Move the authored loop as a single unit about each buddy's follow pivot.
    static void applyFollow(Matrix4f[] animated, FlipFollow.Offset offset, boolean swimming) {
        if (offset == FlipFollow.Offset.REST) return;
        final float x = swimming ? -8.62f : -6.78f;
        final float y = swimming ? 9.3f : 6.95f + 2.34f;
        final float z = swimming ? 1.85f : 1.5f;
        var displacement = new Matrix4f()
            .translation(x + (float) offset.x(), y + (float) offset.y(), z + (float) offset.z())
            .rotateX((float) Math.toRadians(offset.pitch())).rotateZ((float) Math.toRadians(offset.roll()))
            .translate(-x, -y, -z);
        for (var joint : animated) joint.mulLocal(displacement);
    }

    static DelightWings.Equipped equipped(int entityId) {
        return equipped(entityId, false);
    }

    static DelightWings.Equipped equipped(int entityId, boolean hat) {
        return equipped(entityId, hat ? DelightWings.hats() : DelightWings.get());
    }

    private static DelightWings.Equipped equipped(int entityId, DelightWings source) {
        boolean hat = source == DelightWings.hats();
        MinecraftClient client = MinecraftClient.getInstance();
        //? if <26.1 {
        if (client.world == null || !(client.world.getEntityById(entityId) instanceof AbstractClientPlayerEntity player)) return null;
        //?} else {
        /*if (client.world == null || !(client.world.getEntity(entityId) instanceof AbstractClientPlayerEntity player)) return null;
        *///?}
        if (player.isInvisible()) return null;
        if (source == DelightWings.auras()) {
            if (player == client.player && client.options.getPerspective().isFirstPerson()) return null;
            if (client.player != null && player != client.player) {
                double dx=player.getX()-client.player.getX(), dy=player.getY()-client.player.getY(), dz=player.getZ()-client.player.getZ();
                if (dx*dx+dy*dy+dz*dz > 48*48) return null;
            }
        }
        if (hat) {
            var slot = net.minecraft.entity.EquipmentSlot.HEAD;
            var head = player.getEquippedStack(slot);
            // Keep skulls and pumpkins intact. Other players retain the vanilla armor silhouette.
            //? if <26.1 {
            boolean armor = !head.isEmpty() && net.minecraft.client.render.entity.feature.ArmorFeatureRenderer.hasModel(head, slot);
            //?} else {
            /*boolean armor = !head.isEmpty() && net.minecraft.client.renderer.entity.layers.HumanoidArmorLayer.shouldRender(head, slot);
            *///?}
            if (!EquipmentVisibility.showHat(player == client.player, head.isEmpty(), armor)) return null;
        }
        return source.forPlayer(BloomCosmeticsRuntime.stableIdentity(client, player), player == client.player);
    }

    // Weak wearer keys prevent retained worlds and entity-ID reuse across sessions.
    private static HatBounce.Motion bounce(java.util.Map<Object, HatBounce> motion, int entityId, float age) {
        MinecraftClient client = MinecraftClient.getInstance();
        //? if <26.1 {
        if (client.world == null || !(client.world.getEntityById(entityId) instanceof AbstractClientPlayerEntity player)) return HatBounce.Motion.REST;
        //?} else {
        /*if (client.world == null || !(client.world.getEntity(entityId) instanceof AbstractClientPlayerEntity player)) return HatBounce.Motion.REST;
        *///?}
        if (player.hasVehicle()) {
            motion.remove(player);
            return HatBounce.Motion.REST;
        }
        //? if <26.1 {
        float yaw = player.getHeadYaw();
        //?} else {
        /*float yaw = player.getYHeadRot();
        *///?}
        return motion.computeIfAbsent(player, ignored -> new HatBounce())
            .sample(age, player.getX(), player.getY(), player.getZ(), player.isOnGround(), yaw);
    }

    private static float auraFacing(int id) {
        var client = MinecraftClient.getInstance();
        //? if <26.1 {
        if (!(client.world.getEntityById(id) instanceof AbstractClientPlayerEntity player)) return 0;
        return client.gameRenderer.getCamera().getYaw() - player.bodyYaw + 180;
        //?} elif <26.2 {
        /*if (!(client.world.getEntity(id) instanceof AbstractClientPlayerEntity player)) return 0;
        return client.gameRenderer.getMainCamera().yRot() - player.yBodyRot + 180;
        *///?} else {
        /*if (!(client.world.getEntity(id) instanceof AbstractClientPlayerEntity player)) return 0;
        return client.gameRenderer.mainCamera().yRot() - player.yBodyRot + 180;
        *///?}
    }

    private static Matrix4f displaced(Matrix4f shared, float weight, HatBounce.Motion motion) {
        if (weight == 0 || motion == HatBounce.Motion.REST) return shared;
        return new Matrix4f(shared).translateLocal(weight * motion.side(), weight * motion.up(), 0);
    }

    private interface VertexWriter { void write(Vector3f point, Vector3f normal, float u, float v); }

    private static void emit(float[] vertices, Matrix4f matrix, VertexWriter write) {
        Matrix3f normals = matrix.normal(new Matrix3f());
        Vector3f point = new Vector3f(), normal = new Vector3f();
        for (int i = 0; i < vertices.length; i += 8) {
            matrix.transformPosition(point.set(vertices[i], vertices[i + 1], vertices[i + 2]));
            normals.transform(normal.set(vertices[i + 3], vertices[i + 4], vertices[i + 5])).normalize();
            write.write(point, normal, vertices[i + 6], vertices[i + 7]);
        }
    }
}
