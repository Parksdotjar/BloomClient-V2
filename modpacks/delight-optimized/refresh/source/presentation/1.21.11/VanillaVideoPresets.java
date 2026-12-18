package org.delight.presentation.mixin;

import net.minecraft.class_2561;
import net.minecraft.class_315;
import net.minecraft.class_4185;
import net.minecraft.class_437;
import net.minecraft.class_446;
import net.minecraft.class_4667;
import org.delight.presentation.DelightOptionsScreen;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** VulkanMod's vanilla fallback still uses the standard scrolling options list. */
@Mixin(value = class_446.class, remap = false)
abstract class VanillaVideoPresets extends class_4667 {
    protected VanillaVideoPresets(class_437 parent, class_315 options, class_2561 title) {
        super(parent, options, title);
    }

    @Inject(method = "method_60325", at = @At("HEAD"), require = 1)
    private void delightAddSettings(CallbackInfo ci) {
        var button = class_4185.method_46430(DelightOptionsScreen.TITLE, ignored -> delightOpenSettings())
            .method_46432(310).method_46431();
        field_51824.method_20407(button, null);
    }

    @Unique
    private void delightOpenSettings() {
        if (field_22787.field_1755 != this) return;
        // Commit delayed sliders before the preset system captures an initial state.
        field_51824.method_59869();
        field_22787.method_1507(new DelightOptionsScreen(this,
            () -> new class_446(field_21335, field_22787, field_21336)));
    }
}
