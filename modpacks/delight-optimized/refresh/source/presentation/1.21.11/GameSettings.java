package org.delight.presentation;

import com.mojang.blaze3d.systems.RenderSystem;
import java.lang.invoke.MethodHandles;
import java.lang.invoke.VarHandle;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import net.minecraft.class_310;
import net.minecraft.class_315;
import net.minecraft.class_446;
import net.minecraft.class_4063;
import net.minecraft.class_4066;
import net.minecraft.class_5365;
import net.minecraft.class_6597;
import net.minecraft.class_7172;
import net.minecraft.class_11541;
import net.minecraft.class_12393;

/** Vanilla video settings for 1.21.11 intermediary. Call from the client thread. */
public final class GameSettings {
    private static final String PRESET = "graphicsPreset";

    private GameSettings() {}

    static void playerLimitChanged() { NameplateLayouts.clear(); }

    private static class_310 client() {
        class_310 mc = class_310.method_1551();
        if (!mc.method_18854()) throw new IllegalStateException("Video settings require the client thread");
        return mc;
    }

    private record Setting<T>(String key, class_7172<T> option, Function<String, T> parse, List<T> tiers) {
        void plan(Map<String, String> values, List<Runnable> writes) {
            String text = values.get(key);
            if (text == null) return;
            T value = parse.apply(text);
            if (value.equals(option.method_41753())) return;
            // Validate the entire snapshot before making any live changes. Vanilla
            // silently resets an invalid option to its default inside set().
            if (!allowed(key, option, value)) {
                throw new IllegalArgumentException("Invalid video setting " + key);
            }
            writes.add(() -> option.method_41748(value));
        }
    }

    // ValueSet is package-private on 1.21.11. IntRange exposes its validator.
    // The three mapped sliders use steps of 10 FPS, 25 percent and 50 ms.
    private static boolean allowed(String key, class_7172<?> option, Object value) {
        Object controls = option.method_41754();
        if (value instanceof Integer n) {
            if (controls instanceof class_7172.class_7174 range) return range.method_41761(n).isPresent();
            return key.equals("framerateLimit") && n >= 10 && n <= 260 && n % 10 == 0;
        }
        if (value instanceof Double n) {
            return switch (key) {
                case "entityDistanceScaling" -> n >= .5 && n <= 5 && n * 4 == Math.rint(n * 4);
                case "chunkSectionFadeInTime" -> n >= 0 && n <= 2 && n * 20 == Math.rint(n * 20);
                default -> false;
            };
        }
        return value instanceof Boolean || value instanceof Enum<?>;
    }

    private static <T> Setting<T> row(String key, class_7172<T> option, Function<String, T> parse,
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

    private static List<Setting<?>> settings(class_315 o) {
        var rows = new ArrayList<Setting<?>>();
        // Potato, Performance, Balanced, Quality, Overdrive
        int unlimited = class_315.field_38300;
        rows.add(row("renderDistance", o.method_42503(), Integer::valueOf, 6, 10, 16, 24, 32));
        rows.add(row("simulationDistance", o.method_42510(), Integer::valueOf, 5, 5, 8, 12, 16));
        rows.add(row("entityDistanceScaling", o.method_42517(), Double::valueOf, .5, .75, 1.0, 2.0, 5.0));
        rows.add(row("cloudStatus", o.method_42528(), class_4063::valueOf,
                class_4063.field_18162, class_4063.field_18162, class_4063.field_18163, class_4063.field_18164, class_4063.field_18164));
        rows.add(row("cloudRange", o.method_71270(), Integer::valueOf, 2, 8, 32, 64, 128));
        rows.add(row("weatherRadius", o.method_75333(), Integer::valueOf, 3, 4, 6, 8, 10));
        rows.add(row("particles", o.method_42475(), class_4066::valueOf,
                class_4066.field_18199, class_4066.field_18198, class_4066.field_18197, class_4066.field_18197, class_4066.field_18197));
        rows.add(row("biomeBlendRadius", o.method_41805(), Integer::valueOf, 0, 0, 2, 4, 7));
        rows.add(row("mipmapLevels", o.method_42563(), Integer::valueOf, 0, 2, 4, 4, 4));
        rows.add(row("maxAnisotropyBit", o.method_76247(), Integer::valueOf, 1, 1, 2, 2, 3));
        rows.add(row("textureFiltering", o.method_76747(), class_12393::valueOf,
                class_12393.field_64663, class_12393.field_64663, class_12393.field_64664,
                class_12393.field_64665, class_12393.field_64665));
        rows.add(row("chunkSectionFadeInTime", o.method_76253(), Double::valueOf, 0.0, 0.0, .25, .5, .75));
        rows.add(row("prioritizeChunkUpdates", o.method_41798(), class_6597::valueOf,
                class_6597.field_34788, class_6597.field_34788, class_6597.field_34789,
                class_6597.field_34789, class_6597.field_34790));
        rows.add(row("ambientOcclusion", o.method_41792(), GameSettings::bool, false, false, true, true, true));
        rows.add(row("cutoutLeaves", o.method_75334(), GameSettings::bool, false, false, true, true, true));
        rows.add(row("entityShadows", o.method_42435(), GameSettings::bool, false, false, true, true, true));
        rows.add(row("improvedTransparency", o.method_75337(), GameSettings::bool, false, false, false, false, true));
        rows.add(row("enableVsync", o.method_42433(), GameSettings::bool, false, false, false, false, false));
        rows.add(row("framerateLimit", o.method_42524(), Integer::valueOf,
                unlimited, unlimited, unlimited, unlimited, unlimited));
        return rows;
    }

    private static String encode(Object value) {
        return value instanceof Enum<?> e ? e.name() : value.toString();
    }

    public static Map<String, String> capture() {
        class_315 o = client().field_1690;
        Map<String, String> values = new LinkedHashMap<>();
        for (Setting<?> row : settings(o)) values.put(row.key(), encode(row.option().method_41753()));
        values.put(PRESET, o.method_75329().method_41753().name());
        return values;
    }

    public static Map<String, String> preset(int index) {
        if (index < 0 || index > 4) throw new IllegalArgumentException("Unknown video preset");
        class_310 mc = client();
        class_315 o = mc.field_1690;
        Map<String, String> values = new LinkedHashMap<>();
        for (Setting<?> row : settings(o)) values.put(row.key(), encode(row.tiers().get(index)));
        values.put(PRESET, class_5365.field_63461.name());
        // Vanilla caps render distance at 16 on small heaps. Passing 32 directly
        // to an unsupported control would silently reset the distance to 12.
        Object rangeValues = o.method_42503().method_41754();
        if (rangeValues instanceof class_7172.class_7174 range) {
            int requested = Integer.parseInt(values.get("renderDistance"));
            values.put("renderDistance", Integer.toString(Math.min(requested, range.comp_594())));
        }
        if (index >= 3) {
            var device = RenderSystem.getDevice();
            if (class_11541.method_72243(device).method_76745() || device.getMaxSupportedAnisotropy() < 2)
                values.put("textureFiltering", class_12393.field_64664.name());
        }
        if (index == 4 && !o.method_75337().method_41753() && mc.method_30049().method_30055())
            values.put("improvedTransparency", "false");
        return values;
    }

    // A non-CUSTOM graphicsPreset.set() replays all vanilla defaults, including
    // unrelated menu blur. Restore just this label after normal typed setters
    // have run their own renderer callbacks and marked the preset CUSTOM.
    private static VarHandle labelHandle() {
        try {
            return MethodHandles.privateLookupIn(class_7172.class, MethodHandles.lookup())
                    .findVarHandle(class_7172.class, "field_37868", Object.class);
        } catch (ReflectiveOperationException error) {
            throw new IllegalStateException("Cannot restore graphics preset label", error);
        }
    }

    public static void apply(Map<String, String> values) {
        class_310 mc = client();
        class_315 o = mc.field_1690;
        List<Runnable> writes = new ArrayList<>();
        for (Setting<?> row : settings(o)) row.plan(values, writes);
        if (writes.isEmpty() && !values.containsKey(PRESET)) return;
        class_5365 label = class_5365.valueOf(values.getOrDefault(PRESET, class_5365.field_63461.name()));
        VarHandle restore = label == class_5365.field_63461 ? null : labelHandle();
        int oldMip = o.method_42563().method_41753();
        int oldAnisotropy = o.method_76247().method_41753();
        class_12393 oldFilter = o.method_76747().method_41753();
        writes.forEach(Runnable::run);
        if (o.method_75329().method_41753() != label) {
            if (restore == null) o.method_75329().method_41748(label);
            else restore.set(o.method_75329(), label);
        }
        // Same deferred texture refresh as class_446.removed(). Leave
        // level invalidation, sampler resets and FPS tracking to the options.
        boolean texturesChanged = oldMip != o.method_42563().method_41753() || oldAnisotropy != o.method_76247().method_41753()
                || oldFilter != o.method_76747().method_41753();
        if (texturesChanged && !(mc.field_1755 instanceof class_446)) {
            mc.method_24041(o.method_42563().method_41753());
            mc.method_1513();
        }
    }

    public static void save() {
        client().field_1690.method_1640();
    }
}
