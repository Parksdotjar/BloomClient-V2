package org.delight.presentation.mixin;

import net.minecraft.class_269;
import org.delight.presentation.SidebarCommands;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(value = class_269.class, remap = false)
abstract class SidebarBoard implements SidebarCommands.Owner {
    @Unique private SidebarCommands delightSidebar;

    @Override
    public SidebarCommands delightSidebarCommands() {
        if (delightSidebar == null) delightSidebar = new SidebarCommands();
        return delightSidebar;
    }

    @Inject(method = {
        "method_1176", "method_1152", "method_1190", "method_67455", // Score update, resets, load
        "method_1185", "method_1175", "method_1173", "method_1158", // Objective and slot
        "method_1160", "method_1154", "method_1193", "method_1157"  // Team and membership removal
    }, at = @At("HEAD"), require = 12)
    private void delightInvalidateSidebar(CallbackInfo ci) {
        if (delightSidebar != null) delightSidebar.invalidate();
    }

    // Creating a zero score and joining a team can change the sidebar without an update callback.
    @Inject(method = {"method_55425", "method_1172"}, at = @At("HEAD"), require = 2)
    private void delightInvalidateOnInsert(CallbackInfoReturnable<?> ci) {
        if (delightSidebar != null) delightSidebar.invalidate();
    }
}
