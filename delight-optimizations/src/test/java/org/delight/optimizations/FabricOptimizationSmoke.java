package org.delight.optimizations;

import java.nio.file.Path;
import net.fabricmc.api.EnvType;
import net.fabricmc.loader.impl.launch.knot.Knot;

/** Loads the production mod via Fabric. Never invokes Minecraft's main method. */
public final class FabricOptimizationSmoke {
    public static void main(String[] args) throws Exception {
        Knot knot = new Knot(EnvType.CLIENT);
        ClassLoader game = knot.init(new String[] { "--gameDir", args[0] });
        boolean active = Boolean.parseBoolean(args[2]);
        verifyShapes(game, active);
        knot.addToClassPath(Path.of(args[1]));
        // The probe must see transformed Minecraft classes through Fabric's class loader.
        Class<?> palette = knot.loadIntoTarget("org.delight.optimizations.PaletteFabricProbe");
        palette.getMethod("run", boolean.class).invoke(null, active);
        if (Boolean.getBoolean("delight.test.shapeJoins")) {
            knot.loadIntoTarget("org.delight.optimizations.ShapeJoinAllocationProbe").getMethod("run").invoke(null);
        }
        System.out.println("Fabric optimization smoke passed (features enabled: " + active + ")");
    }

    private static void verifyShapes(ClassLoader game, boolean active) throws Exception {
        String pkg = "net.minecraft.world.phys.shapes.";
        Class<?> shapeType = game.loadClass(pkg + "CubeVoxelShape");
        Class<?> discreteType = game.loadClass(pkg + "DiscreteVoxelShape");
        Class<?> bitsetType = game.loadClass(pkg + "BitSetDiscreteVoxelShape");
        Class<?> mergerType = game.loadClass(pkg + "DiscreteCubeMerger");
        Class<?> axisType = game.loadClass("net.minecraft.core.Direction$Axis");
        Object xAxis = axisType.getField("X").get(null);
        Object bits = bitsetType.getConstructor(int.class, int.class, int.class).newInstance(4, 6, 8);
        Object shape = shapeType.getConstructor(discreteType).newInstance(bits);
        var getCoords = shapeType.getDeclaredMethod("getCoords", axisType);
        getCoords.setAccessible(true);
        Object coords = getCoords.invoke(shape, xAxis);
        if (active != (coords == getCoords.invoke(shape, xAxis))) {
            throw new AssertionError("CubeVoxelShape did not match the configured coordinate cache");
        }
        var constructor = mergerType.getDeclaredConstructor(int.class, int.class);
        constructor.setAccessible(true);
        Object merger = constructor.newInstance(2, 4);
        Object mergedCoords = mergerType.getMethod("getList").invoke(merger);
        if (active != (coords == mergedCoords)) {
            throw new AssertionError("DiscreteCubeMerger did not match the configured coordinate cache");
        }
        Object firstInteriorPoint = mergedCoords.getClass().getMethod("getDouble", int.class).invoke(mergedCoords, 1);
        if (!Double.valueOf(0.25).equals(firstInteriorPoint)) {
            throw new AssertionError("Wrong merged coordinate " + firstInteriorPoint);
        }
    }
}
