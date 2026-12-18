package org.delight.presentation;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import org.delight.presentation.ExtraSettings.Key;
import net.minecraft.class_2561;
import net.minecraft.class_2960;
import net.vulkanmod.config.gui.ModSettingsEntry;
import net.vulkanmod.config.gui.OptionBlock;
import net.vulkanmod.config.option.CyclingOption;
import net.vulkanmod.config.option.Option;
import net.vulkanmod.config.option.OptionPage;
import net.vulkanmod.config.option.PerformanceImpact;
import net.vulkanmod.config.option.RangeOption;
import net.vulkanmod.config.option.SwitchOption;

/** The VulkanMod screen owns one entry. Its widgets store drafts until Apply. */
public final class VulkanOptions {
    private Integer tier;
    private Integer limit;
    private boolean refresh, reapply;
    private final EnumMap<Key,Integer> changes = new EnumMap<>(Key.class);

    public ModSettingsEntry entry() {
        // The built-in sidebar leaves only 66 px for a mod's name after its icon.
        return new ModSettingsEntry(text("Delight"),
            () -> class_2960.method_60655("delight-optimizations", "icon.png"),
            this::pages, this::commit);
    }

    private List<OptionPage> pages() {
        String[] names = Presets.names();
        int current = Presets.activeTier();
        Integer[] choices = current < 0 ? new Integer[]{-1, 0, 1, 2, 3, 4} : new Integer[]{0, 1, 2, 3, 4};
        var quality = new CyclingOption<>(text("Quality Preset"), choices,
            value -> tier = value, () -> current);
        quality.setTranslator(i -> text(i < 0 ? "Custom" : names[i]));
        quality.setTooltip(i -> text("Apply a graphics preset after manual video changes. "
            + "The first preset saves your current settings. " + Presets.status()));
        quality.setImpact(PerformanceImpact.HIGH);

        var restore = new SwitchOption(text("Restore Settings"), enabled -> {
            if (enabled) tier = -1;
        }, () -> false);
        restore.setTooltip(enabled -> text("Switch on and press Apply to restore settings from before your first preset. "
            + "This overrides pending item and XP distances. Player Limit stays unchanged. " + Presets.status()));
        restore.setActivationFn(Presets::canRestore);
        quality.setActivationFn(() -> !restore.getNewValue());
        var repeat = new SwitchOption(text("Reapply Preset"), value -> reapply = value, () -> false);
        repeat.setTooltip(value -> text(Presets.reapplyTip()));
        repeat.setActivationFn(() -> Presets.selected() >= 0 && !restore.getNewValue());
        restore.setOnChange(() -> {
            if (restore.getNewValue()) quality.resetValue();
            quality.updateActiveState();
            repeat.updateActiveState();
        });

        var players = new RangeOption(text("Player Limit"), 0, 128, 1,
            n -> text(n == 0 ? "Unlimited" : n.toString()), n -> limit = n, PlayerLimit::value);
        players.setTooltip(n -> text(PlayerLimit.error() + "Limit remote players drawn in the world. "
            + "Nearby players in view take priority. Others can still attack you. Use Unlimited for combat."));
        players.setImpact(PerformanceImpact.HIGH);
        return List.of(
            new OptionPage("Quality", new OptionBlock[]{
                new OptionBlock("Presets", new Option<?>[]{quality, restore, repeat}),
                group("Rendering")}),
            new OptionPage("Details", new OptionBlock[]{
                new OptionBlock("Players", new Option<?>[]{players}),
                group("Performance"),
                group("Layout")}));
    }

    private OptionBlock group(String name) {
        var options = new ArrayList<Option<?>>();
        for (Key key : Key.values()) {
            if (!name.equals(key.group)) continue;
            Option<?> option = control(key);
            option.setTooltip(value -> text(ExtraSettings.error().isEmpty() ? key.tip : ExtraSettings.error() + " " + key.tip));
            options.add(option);
        }
        return new OptionBlock(name, options.toArray(Option<?>[]::new));
    }

    private Option<?> control(Key key) {
        var label = text(key.label);
        if (key.toggle()) {
            return new SwitchOption(label, value -> changes.put(key, value ? 1 : 0), () -> key.get() != 0);
        }
        if (key.cycle()) {
            Integer[] values = new Integer[(key.max - key.min) / key.step + 1];
            for (int i = 0; i < values.length; i++) values[i] = key.min + i * key.step;
            return new CyclingOption<>(label, values, value -> changes.put(key, value), key::get)
                .setTranslator(value -> text(key.format(value)));
        }
        // VulkanMod rounds slider steps relative to zero. Index from the key's
        // minimum to preserve the exact grid even when it starts between steps.
        return new RangeOption(label, 0, (key.max - key.min) / key.step, 1,
            i -> text(key.format(key.min + i * key.step)),
            i -> changes.put(key, key.min + i * key.step),
            () -> (key.get() - key.min) / key.step);
    }

    // VulkanMod invokes this once after all pages apply their pending changes.
    private void commit() {
        refresh = tier != null || reapply || Presets.selected() >= 0;
        refresh |= !Presets.commit(tier, reapply, changes);
        tier = null;
        reapply = false;
        changes.clear();
        if (limit != null) {
            refresh |= !PlayerLimit.set(limit);
            limit = null;
        }
    }

    public boolean needsRefresh() { return refresh || Presets.selected() >= 0; }

    private static class_2561 text(String value) {
        return class_2561.method_43470(value);
    }
}
