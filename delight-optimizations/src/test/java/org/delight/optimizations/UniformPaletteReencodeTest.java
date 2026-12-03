package org.delight.optimizations;

import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.List;
import net.minecraft.core.IdMapper;
import net.minecraft.util.BitStorage;
import net.minecraft.util.SimpleBitStorage;
import net.minecraft.util.ZeroBitStorage;
import net.minecraft.world.level.chunk.HashMapPalette;
import net.minecraft.world.level.chunk.Palette;
import net.minecraft.world.level.chunk.PalettedContainer;
import net.minecraft.world.level.chunk.SingleValuePalette;
import net.minecraft.world.level.chunk.Strategy;

public final class UniformPaletteReencodeTest {
    public static void main(String[] args) throws ReflectiveOperationException {
        var ids = new IdMapper<Object>();
        Object value = new Object();
        ids.add(value);
        Method reference = PalettedContainer.class.getDeclaredMethod("reencodeContents",
                BitStorage.class, Palette.class, Palette.class);
        reference.setAccessible(true);
        for (Strategy<Object> strategy : List.of(Strategy.createForBiomes(ids), Strategy.createForBlockStates(ids))) {
            int size = strategy.entryCount();
            var storage = new ZeroBitStorage(size);
            var source = new SingleValuePalette<>(List.of(value));
            var expected = new HashMapPalette<Object>(0);
            int[] vanillaIndices = (int[]) reference.invoke(null, storage, source, expected);
            var actual = new HashMapPalette<Object>(0);
            check(UniformPalettePacking.populateIfUniform(storage, source, actual), "uniform case skipped");
            check(actual.getEntries().equals(expected.getEntries()), "palette differs");
            check(Arrays.equals(vanillaIndices, new int[size]), "indices differ");
            var chunk = new PalettedContainer<>(value, strategy);
            var packed = chunk.pack(strategy);
            check(packed.paletteEntries().equals(actual.getEntries()), "serialized palette differs");
            check(packed.bitsPerEntry() == 0 && packed.storage().isEmpty(), "expected no index stream");
            var decoded = PalettedContainer.unpack(strategy, packed).getOrThrow();
            check(decoded.get(0, 0, 0) == value, "round-trip changed value");

            var prefilled = new HashMapPalette<>(1, List.of(new Object()));
            check(!UniformPalettePacking.populateIfUniform(storage, source, prefilled), "nonempty palette accepted");
            check(prefilled.getSize() == 1, "fallback mutated palette");
            for (BitStorage other : List.of(new ZeroBitStorage(0), new ZeroBitStorage(23),
                    new ZeroBitStorage(size) {}, new SimpleBitStorage(1, size))) {
                var untouched = new HashMapPalette<Object>(0);
                check(!UniformPalettePacking.populateIfUniform(other, source, untouched), "unsupported storage accepted");
                check(untouched.getSize() == 0, "fallback populated the output");
            }
            var multi = new HashMapPalette<>(1, List.of(value));
            check(!UniformPalettePacking.populateIfUniform(storage, multi, new HashMapPalette<>(0)),
                    "custom source palette accepted");
        }
        System.out.println("26.3 block and biome palettes agree with vanilla and round-trip successfully.");
    }

    private static void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
