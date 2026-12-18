package org.delight.presentation.mixin;

import com.llamalad7.mixinextras.injector.ModifyExpressionValue;
import net.minecraft.class_1297;
import net.minecraft.class_1303;
import net.minecraft.class_1542;
import net.minecraft.class_310;
import net.minecraft.class_4184;
import net.minecraft.class_4604;
import net.minecraft.class_742;
import net.minecraft.class_761;
import org.delight.presentation.ExtraSettings;
import org.delight.presentation.PlayerLimit;
import org.delight.presentation.PlayerSelection;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;

/** Filter remote players, dropped items and XP orbs before render-state extraction. No changes to world or network lists. */
@Mixin(value = class_761.class, remap = false)
abstract class PlayerRenderLimit {
    @Unique private PlayerSelection delight$selection;

    @ModifyExpressionValue(method = "method_72917", require = 1, at = @At(value = "INVOKE",
        target = "Lnet/minecraft/class_638;method_18112()Ljava/lang/Iterable;"))
    private Iterable<class_1297> delight$limitPlayers(Iterable<class_1297> original, class_4184 camera, class_4604 frustum) {
        int limit = PlayerLimit.value();
        int items = ExtraSettings.Key.ITEMS.get();
        int orbs = ExtraSettings.Key.ORBS.get();
        if (limit == 0 && items == 0 && orbs == 0) return original;

        class_310 client = class_310.method_1551();
        if (client.field_1687 == null || client.field_1724 == null) return original;
        var local = client.field_1724;
        var observer = camera.method_19331();
        var position = camera.method_71156();
        var players = client.field_1687.method_18456();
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
                double distance = player.method_5707(position);
                if (!frustum.method_23093(player.method_5829())) distance += 1.0e12;
                nearest.offer(player.method_5628(), distance);
            }
            if (nearest.finish()) active = nearest;
        }
        if (active == null && items == 0 && orbs == 0) return original;

        var selected = active;
        double itemRangeSq = (double) items * items;
        double orbRangeSq = (double) orbs * orbs;
        return PlayerSelection.filter(original, entity -> {
            if (entity == local || entity == observer) return true;
            if (selected != null && entity instanceof class_742) return selected.contains(entity.method_5628());
            if (itemRangeSq > 0 && entity instanceof class_1542) return entity.method_5707(position) <= itemRangeSq;
            if (orbRangeSq > 0 && entity instanceof class_1303) return entity.method_5707(position) <= orbRangeSq;
            return true;
        });
    }
}
