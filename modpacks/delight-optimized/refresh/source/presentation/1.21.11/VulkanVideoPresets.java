package org.delight.presentation.mixin;

import java.util.List;
import net.minecraft.class_2561;
import net.minecraft.class_437;
import net.vulkanmod.config.gui.ModSettingsEntry;
import net.vulkanmod.config.gui.VOptionScreen;
import net.vulkanmod.config.gui.widget.VTextInputWidget;
import org.delight.presentation.VulkanOptions;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** Add real VulkanMod pages with per-screen lifetime, search, Apply and Undo. */
@Mixin(value = VOptionScreen.class, remap = false)
abstract class VulkanVideoPresets extends class_437 {
    @Shadow @Final private List<ModSettingsEntry> modSettingsEntries;
    @Shadow private VTextInputWidget searchField;
    @Shadow private boolean isSearchActive;
    @Shadow protected abstract void performSearch(String query);
    @Unique private VulkanOptions delight$options;

    protected VulkanVideoPresets(class_2561 title) { super(title); }

    @Inject(method = "<init>", at = @At("RETURN"), require = 1)
    private void delight$register(CallbackInfo ci) {
        // VulkanMod copies its registry in the constructor. Avoid a global entry
        // holding widgets or sharing draft values across separate menu instances.
        delight$options = new VulkanOptions();
        modSettingsEntries.add(delight$options.entry());
    }

    @Inject(method = "applyOptions", at = @At("RETURN"), require = 1)
    private void delight$refresh(CallbackInfo ci) {
        if (!delight$options.needsRefresh()) return;
        // A preset can change the backing values on other VulkanMod pages.
        // Let VulkanMod recreate its bindings without switching tabs or screens.
        String query = isSearchActive ? searchField.getInput() : "";
        isSearchActive = false;
        method_25426();
        if (!query.isBlank()) {
            searchField.setInput(query);
            performSearch(query);
        }
    }
}
