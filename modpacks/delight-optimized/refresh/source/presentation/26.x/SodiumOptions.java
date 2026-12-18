package org.delight.presentation;

import java.util.EnumMap;
import java.util.Locale;
import net.caffeinemc.mods.sodium.api.config.structure.OptionGroupBuilder;
import org.delight.presentation.ExtraSettings.Key;
import net.caffeinemc.mods.sodium.api.config.ConfigEntryPoint;
import net.caffeinemc.mods.sodium.api.config.ConfigState;
import net.caffeinemc.mods.sodium.api.config.StorageEventHandler;
import net.caffeinemc.mods.sodium.api.config.option.OptionImpact;
import net.caffeinemc.mods.sodium.api.config.structure.ConfigBuilder;
import net.caffeinemc.mods.sodium.client.config.ConfigManager;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;

/** Native Sodium pages. The same entries supply Reese's sidebar, search and reset controls. */
public final class SodiumOptions implements ConfigEntryPoint, StorageEventHandler {
    private static Identifier id(String path) {
        return Identifier.fromNamespaceAndPath("delight-optimizations", path);
    }

    private static final Identifier RESTORE = id("restore_settings");

    private enum Tier {
        CUSTOM, POTATO, PERFORMANCE, BALANCED, QUALITY, OVERDRIVE;

        private static final String[] PRESETS = Presets.names();

        static Tier current() {
            return values()[Presets.activeTier() + 1];
        }

        Component displayName() {
            return Component.literal(this == CUSTOM ? "Custom" : PRESETS[ordinal() - 1]);
        }
    }

    private enum Display { OFF, FPS, GRAPH, ADVANCED }
    private enum Corner { TOP_LEFT, TOP_RIGHT, BOTTOM_LEFT, BOTTOM_RIGHT }

    private final EnumMap<Key, Integer> edits = new EnumMap<>(Key.class);
    private Tier requested;
    private boolean restore, reapply;
    private int players = -1;

    @Override
    public void registerConfigLate(ConfigBuilder builder) {
        var quality = builder.createEnumOption(id("quality_preset"), Tier.class)
            .setName(Component.literal("Quality Preset"))
            .setTooltip(tier -> Component.literal((tier == Tier.CUSTOM
                ? "Custom restores the settings saved before the first preset."
                : "Applies game and mod graphics settings together. Presets override simultaneous changes to those settings.")
                + " Restart Minecraft for in-world texture changes and startup-only mods." + status()))
            .setImpact(OptionImpact.HIGH)
            .setDefaultValue(Tier.CUSTOM)
            .setElementNameProvider(Tier::displayName)
            .setBinding(value -> requested = value, Tier::current)
            .setStorageHandler(this)
            .setEnabledProvider(state -> !state.readBooleanOption(RESTORE), RESTORE);
        var previous = builder.createBooleanOption(RESTORE)
            .setName(Component.literal("Restore Settings"))
            .setTooltip(checked -> Component.literal(
                "Select and apply to restore your settings from before the first preset. This overrides pending item and XP distances. Restart for in-world texture changes."
                + status()))
            .setDefaultValue(false)
            .setBinding(value -> restore = value, () -> false)
            .setStorageHandler(this)
            .setEnabledProvider(state -> Presets.canRestore(),
                ConfigState.UPDATE_ON_REBUILD, ConfigState.UPDATE_ON_APPLY);
        var repeat = builder.createBooleanOption(id("reapply_preset"))
            .setName(Component.literal("Reapply Preset"))
            .setTooltip(checked -> Component.literal(Presets.reapplyTip() + status()))
            .setDefaultValue(false)
            .setBinding(value -> reapply = value, () -> false)
            .setStorageHandler(this)
            .setEnabledProvider(state -> Presets.selected() >= 0 && !state.readBooleanOption(RESTORE),
                RESTORE, ConfigState.UPDATE_ON_REBUILD, ConfigState.UPDATE_ON_APPLY);
        var limit = builder.createIntegerOption(id("player_limit"))
            .setName(Component.literal("Player Limit"))
            .setTooltip(value -> Component.literal(
                "Prioritizes the nearest players in view. Others still move and can attack you. Use Unlimited for combat."
                + (PlayerLimit.error().isEmpty() ? "" : " " + PlayerLimit.error())))
            .setImpact(OptionImpact.HIGH)
            .setDefaultValue(0)
            .setRange(0, PlayerSelection.MAX, 1)
            .setValueFormatter(value -> Component.literal(value == 0 ? "Unlimited" : Integer.toString(value)))
            .setBinding(value -> players = value, PlayerLimit::value)
            .setStorageHandler(this);

        builder.registerOwnModOptions()
            .setName("Delight Optimizations")
            .setColorTheme(builder.createColorTheme().setBaseThemeRGB(0xeeeeee))
            .setNonTintedIcon(id("icon.png"))
            .addPage(builder.createOptionPage().setName(Component.literal("Quality"))
                .addOptionGroup(builder.createOptionGroup().addOption(quality).addOption(previous).addOption(repeat))
                .addOptionGroup(group(builder, "Rendering")))
            .addPage(builder.createOptionPage().setName(Component.literal("Details"))
                .addOptionGroup(builder.createOptionGroup().addOption(limit))
                .addOptionGroup(group(builder, "Performance"))
                .addOptionGroup(group(builder, "Layout")));
    }

    private OptionGroupBuilder group(ConfigBuilder builder, String name) {
        var group = builder.createOptionGroup();
        for (Key k : Key.values()) {
            if (!k.group.equals(name)) continue;
            var key = id(k.label.toLowerCase(Locale.ROOT).replace(' ', '_'));
            var label = Component.literal(k.label);
            if (k == Key.HUD) {
                var modes = Display.values();
                group.addOption(builder.createEnumOption(key, Display.class)
                    .setName(label).setTooltip(value -> tip(k))
                    .setElementNameProvider(value -> Component.literal(k.format(value.ordinal())))
                    .setDefaultValue(modes[k.initial])
                    .setBinding(value -> edits.put(k, value.ordinal()), () -> modes[k.get()])
                    .setStorageHandler(this));
            } else if (k == Key.CORNER) {
                var corners = Corner.values();
                group.addOption(builder.createEnumOption(key, Corner.class)
                    .setName(label).setTooltip(value -> tip(k))
                    .setElementNameProvider(value -> Component.literal(k.format(value.ordinal())))
                    .setDefaultValue(corners[k.initial])
                    .setBinding(value -> edits.put(k, value.ordinal()), () -> corners[k.get()])
                    .setStorageHandler(this));
            } else if (k.toggle()) {
                group.addOption(builder.createBooleanOption(key)
                    .setName(label).setTooltip(value -> tip(k)).setDefaultValue(k.initial != 0)
                    .setBinding(value -> edits.put(k, value ? 1 : 0), () -> k.get() != 0)
                    .setStorageHandler(this));
            } else {
                group.addOption(builder.createIntegerOption(key)
                    .setName(label).setTooltip(value -> tip(k))
                    .setRange(k.min, k.max, k.step).setDefaultValue(k.initial)
                    .setValueFormatter(n -> Component.literal(k.format(n)))
                    .setBinding(value -> edits.put(k, value), k::get)
                    .setStorageHandler(this));
            }
        }
        return group;
    }

    private static Component tip(Key key) {
        String error = ExtraSettings.error();
        return Component.literal(error.isEmpty() ? key.tip : key.tip + "\n" + error);
    }

    private static String status() {
        String status = Presets.status();
        return status.isBlank() ? "" : "\n" + status;
    }

    // Sodium invokes this once after all changed bindings have saved. Re-reading
    // options inside any individual setter would discard still-pending edits.
    @Override
    public void afterSave() {
        Tier tier = requested;
        Integer command = tier == null ? null : Integer.valueOf(tier.ordinal() - 1);
        if (restore) command = -1;
        if (players >= 0) PlayerLimit.set(players);
        Presets.commit(command, reapply, edits);
        requested = null;
        restore = reapply = false;
        players = -1;
        edits.clear();
        // Presets also change options owned by Minecraft, Sodium and other mods.
        var config = ConfigManager.CONFIG;
        config.resetAllOptionsFromBindings();
        config.invalidateGlobalRebuildDependents();
    }
}
