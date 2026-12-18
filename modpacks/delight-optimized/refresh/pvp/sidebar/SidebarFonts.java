package org.delight.presentation.mixin;

import net.minecraft.class_378;
import org.delight.presentation.SidebarCommands;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = class_378.class, remap = false)
abstract class SidebarFonts {
    // A resource reload or font options change can keep the same TextRenderer instance.
    @Inject(method = {"method_51614", "method_57024"}, at = @At("RETURN"), require = 2)
    private void delightSidebarFontsChanged(CallbackInfo ci) {
        SidebarCommands.fontsChanged();
    }
}
