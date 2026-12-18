package org.delight.presentation.mixin;

import com.llamalad7.mixinextras.injector.wrapmethod.WrapMethod;
import com.llamalad7.mixinextras.injector.wrapoperation.Operation;
import com.llamalad7.mixinextras.injector.wrapoperation.WrapOperation;
import net.minecraft.class_2561;
import net.minecraft.class_266;
import net.minecraft.class_310;
import net.minecraft.class_327;
import net.minecraft.class_329;
import net.minecraft.class_332;
import org.delight.presentation.SidebarCommands;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;

/** The caller still selects the visible objective and the correct drawing layer every frame. */
@Mixin(value = class_329.class, remap = false)
abstract class SidebarHud {
    @Unique private SidebarCommands delightRecording;

    @WrapMethod(method = "method_1757", require = 1)
    private void delightSidebar(class_332 graphics, class_266 objective, Operation<Void> original) {
        if (!SidebarCommands.ENABLED || delightRecording != null) {
            if (delightRecording != null) delightRecording.invalidate();
            original.call(graphics, objective);
            return;
        }
        class_329 hud = (class_329) (Object) this;
        SidebarCommands cache = ((SidebarCommands.Owner) objective.method_1117()).delightSidebarCommands();
        if (cache.replayOrBegin(graphics, objective, hud.method_1756(),
                class_310.method_1551().field_1690, hud.method_1738())) return;
        delightRecording = cache;
        try {
            original.call(graphics, objective);
            cache.finish();
        } finally {
            delightRecording = null;
        }
    }

    @WrapOperation(method = "method_1757", at = @At(value = "INVOKE",
        target = "Lnet/minecraft/class_332;method_25294(IIIII)V"), require = 2)
    private void delightSidebarFill(class_332 graphics, int x1, int y1, int x2, int y2,
                                    int color, Operation<Void> original) {
        if (delightRecording != null) delightRecording.fill(x1, y1, x2, y2, color);
        original.call(graphics, x1, y1, x2, y2, color);
    }

    @WrapOperation(method = "method_1757", at = @At(value = "INVOKE",
        target = "Lnet/minecraft/class_332;method_51439(Lnet/minecraft/class_327;Lnet/minecraft/class_2561;IIIZ)V"),
        require = 3)
    private void delightSidebarText(class_332 graphics, class_327 font, class_2561 text,
                                    int x, int y, int color, boolean shadow, Operation<Void> original) {
        if (delightRecording != null) delightRecording.text(font, text, x, y, color, shadow);
        original.call(graphics, font, text, x, y, color, shadow);
    }
}
