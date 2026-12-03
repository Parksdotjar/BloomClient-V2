package org.delight.optimizations;

import java.util.List;
import java.util.Map;
import java.util.Set;
import net.fabricmc.loader.api.FabricLoader;
import org.objectweb.asm.tree.ClassNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.spongepowered.asm.mixin.extensibility.IMixinConfigPlugin;
import org.spongepowered.asm.mixin.extensibility.IMixinInfo;

public final class OptimizationPlugin implements IMixinConfigPlugin {
    private static final Logger LOG = LoggerFactory.getLogger("Delight Optimizations");
    private static final String SHAPE_COORDS = "org.delight.optimizations.mixin.CubeVoxelShapeMixin";
    private static final String PALETTE = "org.delight.optimizations.mixin.PalettedContainerMixin";
    private static final Map<String, String> FEATURES = Map.of(
            PALETTE, "uniformPalette",
            SHAPE_COORDS, "cubePointRanges",
            "org.delight.optimizations.mixin.DiscreteCubeMergerMixin", "cubePointRanges");
    private OptimizationConfig config;

    @Override
    public void onLoad(String mixinPackage) {
        config = OptimizationConfig.load(FabricLoader.getInstance().getConfigDir(), LOG);
    }

    @Override
    public boolean shouldApplyMixin(String targetClassName, String mixinClassName) {
        String feature = FEATURES.get(mixinClassName);
        if (feature == null) {
            throw new IllegalStateException("Unregistered optimization mixin " + mixinClassName);
        }
        if (!config.enabled(feature)) return false;
        if ((mixinClassName.equals(PALETTE) || mixinClassName.equals(SHAPE_COORDS))
                && FabricLoader.getInstance().isModLoaded("lithium")) {
            LOG.info("Keeping Lithium's implementation of {}", targetClassName);
            return false;
        }
        return true;
    }

    @Override
    public void postApply(String targetClassName, ClassNode targetClass, String mixinClassName,
            IMixinInfo mixinInfo) {
        LOG.info("Applied {} to {}", FEATURES.get(mixinClassName), targetClassName);
    }

    @Override public String getRefMapperConfig() { return null; }
    @Override public List<String> getMixins() { return null; }
    @Override public void acceptTargets(Set<String> myTargets, Set<String> otherTargets) {}
    @Override public void preApply(String name, ClassNode node, String mixin, IMixinInfo info) {}
}
