package org.delight.presentation;

import java.io.IOException;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import net.fabricmc.loader.api.FabricLoader;

/** Bind only the rendering knobs owned by the installed client mods. No per-frame reflection. */
public final class ModSettings {
    @FunctionalInterface private interface Write { void set(Object value) throws ReflectiveOperationException, IOException; }
    @FunctionalInterface private interface Save { void run() throws ReflectiveOperationException, IOException; }
    private record Row(String key, Object original, Object[] tiers, Write write) {}
    private final List<Row> rows = new ArrayList<>();
    private final List<Save> saves = new ArrayList<>();

    private static boolean installed(String id) { return FabricLoader.getInstance().isModLoaded(id); }
    private static Object field(Object owner, String name) throws ReflectiveOperationException {
        if (owner instanceof Class<?> cls) return cls.getField(name).get(null);
        return owner.getClass().getField(name).get(owner);
    }
    private static Object call(Object owner, String name) throws ReflectiveOperationException {
        if (owner instanceof Class<?> cls) return cls.getMethod(name).invoke(null);
        return owner.getClass().getMethod(name).invoke(owner);
    }
    private static String encode(Object item) {
        return item instanceof Enum<?> constant ? constant.name() : item.toString();
    }
    private static Object parse(Object value, String text) {
        if (value instanceof Boolean && (text.equals("true") || text.equals("false"))) return Boolean.valueOf(text);
        if (value instanceof Integer) return Integer.valueOf(text);
        if (value instanceof Double) return Double.valueOf(text);
        if (value instanceof Float) return Float.valueOf(text);
        if (value instanceof Enum<?> e) {
            for (Enum<?> v : e.getDeclaringClass().getEnumConstants()) if (v.name().equals(text)) return v;
        }
        throw new IllegalArgumentException("Unrecognized graphics value");
    }

    private void bind(String mod, Object group, String name, Object... tiers) throws ReflectiveOperationException {
        Object owner = group;
        String[] path = name.split("\\.");
        for (int j = 0; j < path.length - 1; j++) owner = field(owner, path[j]);
        Object target = owner;
        Field f = target.getClass().getField(path[path.length - 1]);
        rows.add(new Row(mod + "." + name, Objects.requireNonNull(f.get(target)), tiers, v -> f.set(target, v)));
    }

    private void switches(String mod, Object group, int threshold, String... names) throws ReflectiveOperationException {
        for (String name : names) bind(mod, group, name, threshold <= 0, threshold <= 1, threshold <= 2, threshold <= 3, threshold <= 4);
    }

    private void sodium() throws ReflectiveOperationException {
        Object s = call(Class.forName("net.caffeinemc.mods.sodium.client.SodiumClientMod"), "options");
        switches("sodium", s, 0, "quality.hiddenFluidCulling", "performance.useEntityCulling",
            "performance.useBlockFaceCulling", "performance.useFogOcclusion", "performance.animateOnlyVisibleTextures");
        switches("sodium", s, 3, "quality.improvedFluidShaping", "quality.useClosestPointEntitySort");
        bind("sodium", s, "performance.chunkBuildDeferMode", "ALWAYS", "ALWAYS", "ALWAYS", "ONE_FRAME", "ZERO_FRAMES");
        bind("sodium", s, "performance.quadSplittingMode", "OFF", "SAFE", "SAFE", "SAFE", "UNLIMITED");
        saves.add(() -> s.getClass().getMethod("writeToDisk", s.getClass()).invoke(null, s));
    }

    private void extra() throws ReflectiveOperationException {
        Object s = call(Class.forName("me.flashyreese.mods.sodiumextra.client.SodiumExtraClientMod"), "options");
        switches("sodium-extra", s, 2, "animationSettings.animation", "animationSettings.water",
            "animationSettings.lava", "animationSettings.portal", "animationSettings.fire",
            "animationSettings.blockAnimations", "animationSettings.sculkSensor", "detailSettings.stars",
            "detailSettings.rainSnow", "detailSettings.biomeColors", "detailSettings.skyColors",
            "particleSettings.rainSplash", "renderSettings.enchantingTableBook");
        switches("sodium-extra", s, 1, "particleSettings.particles", "particleSettings.blockBreaking",
            "particleSettings.blockBreak", "detailSettings.sky", "detailSettings.sun", "detailSettings.moon");
        bind("sodium-extra", s, "renderSettings.limitBeaconBeamHeight", true, true, false, false, false);
        // Never disable light updates, player/entity visibility or protected gameplay fog.
        saves.add(() -> call(s, "writeChanges"));
    }

    private void vulkan() throws ReflectiveOperationException {
        Object v = field(Class.forName("net.vulkanmod.Initializer"), "CONFIG");
        bind("vulkanmod", v, "advCulling", 1, 1, 2, 2, 3);
        bind("vulkanmod", v, "ambientOcclusion", 0, 0, 1, 1, 1);
        switches("vulkanmod", v, 2, "textureAnimations");
        switches("vulkanmod", v, 0, "indirectDraw", "backFaceCulling", "entityCulling");
        // Leave the chosen physical device, window and frame queue sizing intact.
        saves.add(() -> call(v, "write"));
    }

    private void moreCulling() throws ReflectiveOperationException {
        Class<?> mod = Class.forName("ca.fxco.moreculling.MoreCulling");
        Object c = field(mod, "CONFIG");
        switches("moreculling", c, 0, "useBlockStateCulling", "rainCulling", "itemFrameMapCulling");
        bind("moreculling", c, "leavesCullingMode", "FAST", "CHECK", "DEFAULT", "DEFAULT", "DEFAULT");
        bind("moreculling", c, "signTextCulling", true, true, false, false, false);
        bind("moreculling", c, "useItemFrameLOD", false, false, false, false, false);
        bind("moreculling", c, "useItemFrame3FaceCulling", false, false, false, false, false);
        Method save = mod.getMethod("saveConfig");
        if (java.lang.reflect.Modifier.isStatic(save.getModifiers())) {
            saves.add(() -> save.invoke(null));
        } else {
            // 1.21.11 uses Cloth AutoConfig through an instance method.
            Object holder = Class.forName("me.shedaniel.autoconfig.AutoConfig")
                .getMethod("getConfigHolder", Class.class).invoke(null, c.getClass());
            Method persist = Class.forName("me.shedaniel.autoconfig.ConfigHolder").getMethod("save");
            saves.add(() -> persist.invoke(holder));
        }
    }

    private void entities() throws ReflectiveOperationException {
        Object mod = field(Class.forName("dev.tr7zw.entityculling.EntityCullingModBase"), "instance");
        Object c = field(mod, "config");
        // Don't change entity exemptions or the cull volume while the worker uses it.
        bind("entityculling", c, "sleepDelay", 20, 15, 10, 8, 5);
        bind("entityculling", c, "captureRate", 10, 8, 5, 4, 3);
        bind("entityculling", c, "tickCulling", true, true, true, true, false);
        switches("entityculling", c, 5, "skipEntityCulling", "skipBlockEntityCulling");
        saves.add(() -> call(mod, "writeConfig"));
    }

    private void obeOption(Class<?> manager, String name, Object... tiers) throws ReflectiveOperationException {
        Object opt = field(manager, name);
        Method setter = opt.getClass().getMethod("setValue", Object.class);
        rows.add(new Row("obe." + name, call(opt, "getValue"), tiers, value -> setter.invoke(opt, value)));
    }

    private void blockEntities() throws ReflectiveOperationException {
        Class<?> m = Class.forName("fr.madu59.obe.client.config.SettingsManager");
        obeOption(m, "BLOCK_ENTITY_RENDER_DISTANCE", 32, 48, 64, 96, 128);
        obeOption(m, "SIGN_TEXT_CULLING", true, true, false, false, false);
        for (String type : List.of("CHEST", "BANNER", "SIGN", "SHULKER_BOX", "SKULL", "BED", "BELL", "DECORATED_POT", "COPPER_GOLEM"))
            obeOption(m, type + "_AMBIENT_OCCLUSION", false, false, false, true, true);
        saves.add(() -> call(m, "saveSettings"));
    }

    private void particleOption(Object impl, String name, Object... tiers) throws ReflectiveOperationException {
        Field slot = impl.getClass().getDeclaredField(name);
        if (!slot.trySetAccessible()) throw new IllegalAccessException(name);
        Object option = slot.get(impl);
        Method setter = option.getClass().getMethod("accept", Object.class);
        rows.add(new Row("particle_core." + name, call(option, "get"), tiers, v -> setter.invoke(option, v)));
    }

    private void particles() throws ReflectiveOperationException {
        Object owner = field(Class.forName("me.fzzyhmstrs.particle_core.PcConfig"), "INSTANCE");
        Object cfg = call(owner, "getImpl");
        particleOption(cfg, "maxParticlesPerSheet", 1024, 4096, 8192, 16384, 16384);
        particleOption(cfg, "particleRenderDistanceMultiplier", 0.25, 0.5, 0.75, 1.0, 1.0);
        particleOption(cfg, "reduceDecreasedChance", 0.75f, 0.35f, 0f, 0f, 0f);
        particleOption(cfg, "reduceAllChance", 0.5f, 0.15f, 0f, 0f, 0f);
        saves.add(() -> { call(cfg, "setupParticleViewDistance"); call(cfg, "save"); });
    }

    // Bootstrap options take effect on restart. Only touch keys the installed
    // mod has written, preserving other configuration and unknown fields.
    private void startup(String mod, String name, String key, Object... tiers) throws IOException {
        Path path = FabricLoader.getInstance().getConfigDir().resolve(name);
        if (!Files.isRegularFile(path)) return;
        Pattern pattern = Pattern.compile("(?m)^(\\h*\"?" + Pattern.quote(key)
                + "\"?\\h*:\\h*)(true|false)(\\h*,?\\h*)$");
        Matcher found = pattern.matcher(Files.readString(path));
        if (!found.find()) return;
        boolean old = Boolean.parseBoolean(found.group(2));
        rows.add(new Row(mod + "." + key, old, tiers, v -> {
            String text = Files.readString(path);
            Matcher current = pattern.matcher(text);
            if (!current.find()) throw new IOException("Missing graphics option " + key);
            Presets.write(path, text.substring(0, current.start(2)) + v + text.substring(current.end(2)));
        }));
    }

    private ModSettings() throws ReflectiveOperationException, IOException {
        if (installed("sodium")) sodium();
        if (installed("sodium-extra")) extra();
        if (installed("vulkanmod")) vulkan();
        if (installed("moreculling")) moreCulling();
        if (installed("entityculling")) entities();
        if (installed("obe")) blockEntities();
        if (installed("particle_core")) particles();
        if (installed("immediatelyfast"))
            startup("immediatelyfast", "immediatelyfast.json", "skip_text_translucency_sorting", true, true, true, false, false);
        if (installed("badoptimizations")) {
            for (String opt : List.of("enable_lightmap_caching", "enable_sky_color_caching", "enable_sky_angle_caching_in_worldrenderer"))
                startup("badoptimizations", "badoptimizations.txt", opt, true, true, false, false, false);
        }
    }
    private static ModSettings current() {
        try { return new ModSettings(); }
        catch (ReflectiveOperationException | IOException failure) {
            throw new IllegalStateException("Could not inspect a mod's graphics settings", failure);
        }
    }
    public static Map<String,String> capture() {
        Map<String,String> map = new LinkedHashMap<>();
        for (Row row : current().rows) map.put(row.key, encode(row.original));
        return map;
    }
    static boolean matches(int index) {
        for (Row row : current().rows)
            if (!encode(row.original).equals(encode(row.tiers[index]))) return false;
        return true;
    }
    static Map<String,String> preset(int index) {
        Map<String,String> map = new LinkedHashMap<>();
        for (Row row : current().rows) map.put(row.key, encode(row.tiers[index]));
        return map;
    }
    static void apply(Map<String,String> map) throws ReflectiveOperationException, IOException {
        ModSettings settings = current();
        Map<Row,Object> changes = new LinkedHashMap<>();
        for (Row row : settings.rows) {
            String requested = map.get(row.key);
            if (requested == null || requested.equals(encode(row.original))) continue;
            Object value = parse(row.original, requested);
            if (value instanceof Number num && (!Double.isFinite(num.doubleValue()) || num.doubleValue() < 0
                    || num.doubleValue() > Integer.MAX_VALUE)) throw new IllegalArgumentException(row.key);
            changes.put(row, value);
        }
        for (var entry : changes.entrySet()) entry.getKey().write.set(entry.getValue());
        for (Save save : settings.saves) save.run();
    }
}
