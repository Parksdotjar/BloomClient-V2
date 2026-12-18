package org.delight.presentation;

import com.mojang.blaze3d.systems.RenderSystem;
import java.lang.invoke.MethodHandles;
import java.lang.invoke.VarHandle;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import net.minecraft.client.CloudStatus;
import net.minecraft.client.GraphicsPreset;
import net.minecraft.client.Minecraft;
import net.minecraft.client.OptionInstance;
import net.minecraft.client.Options;
import net.minecraft.client.PrioritizeChunkUpdates;
import net.minecraft.client.TextureFilteringMethod;
import net.minecraft.client.gui.screens.options.VideoSettingsScreen;
import net.minecraft.client.gui.components.toasts.SystemToast;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ParticleStatus;

/** Vanilla video settings for 26.3 and 26.4. Call from the client thread. */
public final class GameSettings {
    private static final String PRESET = "graphicsPreset";
    private static final Method FOG = fogGetter();
    private static final SystemToast.SystemToastId TEXTURE_NOTICE = new SystemToast.SystemToastId();

    private GameSettings() {}

    // The 26.x renderer owns no Delight player layout cache.
    static void playerLimitChanged() {}

    private static Minecraft client() {
        Minecraft mc = Minecraft.getInstance();
        if (!mc.isSameThread()) throw new IllegalStateException("Video settings require the client thread");
        return mc;
    }

    private record Setting<T>(String key, OptionInstance<T> option, Function<String, T> parse, List<T> tiers) {
        void plan(Map<String, String> values, List<Runnable> writes) {
            String text = values.get(key);
            if (text == null) return;
            T value = parse.apply(text);
            if (value.equals(option.get())) return;
            // Validate the entire snapshot before making any live changes. Vanilla
            // silently resets an invalid option to its default inside set().
            if (option.values().validateValue(value).filter(value::equals).isEmpty()) {
                throw new IllegalArgumentException("Invalid video setting " + key);
            }
            writes.add(() -> option.set(value));
        }
    }

    private static <T> Setting<T> row(String key, OptionInstance<T> option, Function<String, T> parse,
                                      T a, T b, T c, T d, T e) {
        return new Setting<>(key, option, parse, List.of(a, b, c, d, e));
    }

    private static boolean bool(String text) {
        return switch (text) {
            case "true" -> true;
            case "false" -> false;
            default -> throw new IllegalArgumentException("Invalid boolean video setting");
        };
    }

    // 26.4 added this option. The two pinned game versions share all other bindings.
    private static Method fogGetter() {
        try {
            return Options.class.getMethod("improvedFog");
        } catch (NoSuchMethodException absentOn263) {
            return null;
        }
    }

    @SuppressWarnings("unchecked")
    private static OptionInstance<Boolean> fog(Options options) {
        try {
            return (OptionInstance<Boolean>) FOG.invoke(options);
        } catch (ReflectiveOperationException error) {
            throw new IllegalStateException("Cannot access improved fog", error);
        }
    }

    private static List<Setting<?>> settings(Options o) {
        var rows = new ArrayList<Setting<?>>();
        // Potato, Performance, Balanced, Quality, Overdrive
        int unlimited = Options.UNLIMITED_FRAMERATE_CUTOFF;
        rows.add(row("renderDistance", o.renderDistance(), Integer::valueOf, 6, 10, 16, 24, 32));
        rows.add(row("simulationDistance", o.simulationDistance(), Integer::valueOf, 5, 5, 8, 12, 16));
        rows.add(row("entityDistanceScaling", o.entityDistanceScaling(), Double::valueOf, .5, .75, 1.0, 2.0, 5.0));
        rows.add(row("cloudStatus", o.cloudStatus(), CloudStatus::valueOf,
                CloudStatus.OFF, CloudStatus.OFF, CloudStatus.FAST, CloudStatus.FANCY, CloudStatus.FANCY));
        rows.add(row("cloudRange", o.cloudRange(), Integer::valueOf, 2, 8, 32, 64, 128));
        rows.add(row("weatherRadius", o.weatherRadius(), Integer::valueOf, 3, 4, 6, 8, 10));
        rows.add(row("particles", o.particles(), ParticleStatus::valueOf,
                ParticleStatus.MINIMAL, ParticleStatus.DECREASED, ParticleStatus.ALL, ParticleStatus.ALL, ParticleStatus.ALL));
        rows.add(row("biomeBlendRadius", o.biomeBlendRadius(), Integer::valueOf, 0, 0, 2, 4, 7));
        rows.add(row("mipmapLevels", o.mipmapLevels(), Integer::valueOf, 0, 2, 4, 4, 4));
        rows.add(row("maxAnisotropyBit", o.maxAnisotropyBit(), Integer::valueOf, 1, 1, 2, 2, 3));
        rows.add(row("textureFiltering", o.textureFiltering(), TextureFilteringMethod::valueOf,
                TextureFilteringMethod.NONE, TextureFilteringMethod.NONE, TextureFilteringMethod.RGSS,
                TextureFilteringMethod.ANISOTROPIC, TextureFilteringMethod.ANISOTROPIC));
        rows.add(row("chunkSectionFadeInTime", o.chunkSectionFadeInTime(), Double::valueOf, 0.0, 0.0, .25, .5, .75));
        rows.add(row("prioritizeChunkUpdates", o.prioritizeChunkUpdates(), PrioritizeChunkUpdates::valueOf,
                PrioritizeChunkUpdates.NONE, PrioritizeChunkUpdates.NONE, PrioritizeChunkUpdates.PLAYER_AFFECTED,
                PrioritizeChunkUpdates.PLAYER_AFFECTED, PrioritizeChunkUpdates.NEARBY));
        rows.add(row("ambientOcclusion", o.ambientOcclusion(), GameSettings::bool, false, false, true, true, true));
        rows.add(row("cutoutLeaves", o.cutoutLeaves(), GameSettings::bool, false, false, true, true, true));
        rows.add(row("entityShadows", o.entityShadows(), GameSettings::bool, false, false, true, true, true));
        if (FOG != null) rows.add(row("improvedFog", fog(o), GameSettings::bool, false, false, false, true, true));
        rows.add(row("improvedTransparency", o.improvedTransparency(), GameSettings::bool, false, false, false, false, true));
        rows.add(row("enableVsync", o.enableVsync(), GameSettings::bool, false, false, false, false, false));
        rows.add(row("framerateLimit", o.framerateLimit(), Integer::valueOf,
                unlimited, unlimited, unlimited, unlimited, unlimited));
        return rows;
    }

    private static String encode(Object value) {
        return value instanceof Enum<?> e ? e.name() : value.toString();
    }

    public static Map<String, String> capture() {
        Options o = client().options;
        Map<String, String> values = new LinkedHashMap<>();
        for (Setting<?> row : settings(o)) values.put(row.key(), encode(row.option().get()));
        values.put(PRESET, o.graphicsPreset().get().name());
        return values;
    }

    public static Map<String, String> preset(int index) {
        if (index < 0 || index > 4) throw new IllegalArgumentException("Unknown video preset");
        Minecraft mc = client();
        Options o = mc.options;
        Map<String, String> values = new LinkedHashMap<>();
        for (Setting<?> row : settings(o)) values.put(row.key(), encode(row.tiers().get(index)));
        values.put(PRESET, GraphicsPreset.CUSTOM.name());
        // Vanilla caps render distance at 16 on small heaps. Passing 32 directly
        // to an unsupported control would silently reset the distance to 12.
        if (o.renderDistance().values() instanceof OptionInstance.IntRange range) {
            int requested = Integer.parseInt(values.get("renderDistance"));
            values.put("renderDistance", Integer.toString(Math.min(requested, range.maxInclusive())));
        }
        if (index >= 3) {
            var device = RenderSystem.getDevice().getDeviceInfo();
            if (device.hintsAndWorkarounds().anisotropyHasKnownIssues() || device.limits().maxAnisotropy() < 2)
                values.put("textureFiltering", TextureFilteringMethod.RGSS.name());
        }
        if (index == 4 && !o.improvedTransparency().get() && mc.getGpuWarnlistManager().hasWarnings())
            values.put("improvedTransparency", "false");
        return values;
    }

    // A non-CUSTOM graphicsPreset.set() replays all vanilla defaults, including
    // unrelated menu blur. Restore just this label after normal typed setters
    // have run their own renderer callbacks and marked the preset CUSTOM.
    private static VarHandle labelHandle() {
        try {
            return MethodHandles.privateLookupIn(OptionInstance.class, MethodHandles.lookup())
                    .findVarHandle(OptionInstance.class, "value", Object.class);
        } catch (ReflectiveOperationException error) {
            throw new IllegalStateException("Cannot restore graphics preset label", error);
        }
    }

    /** The screen owns this state across widget rebuilds and discards it on exit. */
    public interface TextureOwner {
        void delight$deferTextureChanges(TextureChoices before);
        void delight$clearTextureChanges();
    }

    public record TextureChoices(int mipLevel, int anisotropy, TextureFilteringMethod filter) {
        private static TextureChoices capture(Options options) {
            return new TextureChoices(options.mipmapLevels().get(), options.maxAnisotropyBit().get(),
                options.textureFiltering().get());
        }

        public void reloadIfChanged() {
            Minecraft mc = client();
            if (equals(capture(mc.options))) return;
            // Rebuilding the entire texture atlas during 26.x gameplay can end
            // the native Vulkan process. Keep the saved choices for next launch.
            // Leave manual native reloads and unrelated resource packs alone.
            if (mc.level != null) {
                SystemToast.addOrUpdate(mc.gui.toastManager(), TEXTURE_NOTICE,
                    Component.literal("Delight Optimizations"),
                    Component.literal("Restart for texture changes"));
                return;
            }
            mc.updateMaxMipLevel(mc.options.mipmapLevels().get());
            mc.delayTextureReload();
        }
    }

    public static void apply(Map<String, String> values) {
        Minecraft mc = client();
        Options o = mc.options;
        List<Runnable> writes = new ArrayList<>();
        for (Setting<?> row : settings(o)) row.plan(values, writes);
        if (writes.isEmpty() && !values.containsKey(PRESET)) return;
        GraphicsPreset label = GraphicsPreset.valueOf(values.getOrDefault(PRESET, GraphicsPreset.CUSTOM.name()));
        VarHandle restore = label == GraphicsPreset.CUSTOM ? null : labelHandle();
        TextureChoices before = TextureChoices.capture(o);
        writes.forEach(Runnable::run);
        if (o.graphicsPreset().get() != label) {
            if (restore == null) o.graphicsPreset().set(label);
            else restore.set(o.graphicsPreset(), label);
        }
        // Vanilla already compares these three choices in VideoSettingsScreen.removed().
        // Keep all ordinary game callbacks live. Coalesce only the texture reload.
        if (mc.gui.screen() instanceof TextureOwner screen) {
            if (!before.equals(TextureChoices.capture(o))) screen.delight$deferTextureChanges(before);
        } else if (!(mc.gui.screen() instanceof VideoSettingsScreen)) {
            before.reloadIfChanged();
        }
    }

    public static void save() {
        client().options.save();
    }
}
