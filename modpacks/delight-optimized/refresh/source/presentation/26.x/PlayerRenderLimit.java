package org.delight.presentation.mixin;

import com.llamalad7.mixinextras.injector.ModifyExpressionValue;
import net.minecraft.client.Camera;
import net.minecraft.client.Minecraft;
import net.minecraft.client.player.AbstractClientPlayer;
import net.minecraft.client.renderer.culling.Frustum;
import net.minecraft.client.renderer.extract.LevelExtractor;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.ExperienceOrb;
import net.minecraft.world.entity.item.ItemEntity;
import org.delight.presentation.ExtraSettings;
import org.delight.presentation.PlayerLimit;
import org.delight.presentation.PlayerSelection;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;

/** Filter remote players, dropped items and XP orbs before render-state extraction. No changes to world or network lists. */
@Mixin(value = LevelExtractor.class, remap = false)
abstract class PlayerRenderLimit {
    @Unique private PlayerSelection delight$selection;

    @ModifyExpressionValue(method = "extractVisibleEntities", require = 1, at = @At(value = "INVOKE",
        target = "Lnet/minecraft/client/multiplayer/ClientLevel;entitiesForRendering()Ljava/lang/Iterable;"))
    private Iterable<Entity> delight$limitPlayers(Iterable<Entity> original, Camera camera, Frustum frustum) {
        int limit = PlayerLimit.value();
        int items = ExtraSettings.Key.ITEMS.get();
        int orbs = ExtraSettings.Key.ORBS.get();
        if (limit == 0 && items == 0 && orbs == 0) return original;

        Minecraft client = Minecraft.getInstance();
        if (client.level == null || client.player == null) return original;
        var local = client.player;
        var observer = camera.entity();
        var position = camera.position();
        var players = client.level.players();
        PlayerSelection active = null;
        if (limit > 0 && players.size() > limit) {
            if (delight$selection == null) delight$selection = new PlayerSelection();
            var nearest = delight$selection;
            nearest.begin(limit);
            for (int i = 0, n = players.size(); i < n; i++) {
                var player = players.get(i);
                if (player == local || player == observer) continue;
                // Prefer players in view. Vanilla decides final visibility, including invisibility effects.
                // Fill spare slots with off-screen players so vanilla's extended bounds can still qualify.
                double distance = player.distanceToSqr(position);
                if (!frustum.isVisible(player.getBoundingBox())) distance += 1.0e12;
                nearest.offer(player.getId(), distance);
            }
            if (nearest.finish()) active = nearest;
        }
        if (active == null && items == 0 && orbs == 0) return original;

        var selected = active;
        double itemRangeSq = (double) items * items;
        double orbRangeSq = (double) orbs * orbs;
        return PlayerSelection.filter(original, entity -> {
            if (entity == local || entity == observer) return true;
            if (selected != null && entity instanceof AbstractClientPlayer) return selected.contains(entity.getId());
            if (itemRangeSq > 0 && entity instanceof ItemEntity) return entity.distanceToSqr(position) <= itemRangeSq;
            if (orbRangeSq > 0 && entity instanceof ExperienceOrb) return entity.distanceToSqr(position) <= orbRangeSq;
            return true;
        });
    }
}
