package org.delight.optimizations;

import com.sun.management.ThreadMXBean;
import java.io.DataOutputStream;
import java.io.OutputStream;
import java.lang.management.ManagementFactory;
import java.nio.file.Path;
import java.security.DigestOutputStream;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;
import net.minecraft.core.IdMapper;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.nbt.NbtIo;
import net.minecraft.nbt.Tag;
import net.minecraft.util.SimpleBitStorage;
import net.minecraft.world.level.chunk.PalettedContainer;
import net.minecraft.world.level.chunk.PalettedContainerRO.PackedData;
import net.minecraft.world.level.chunk.Strategy;

/** Runs against the transformed Minecraft classes in the isolated Fabric smoke. */
public final class PaletteFabricProbe {
    private static volatile Object packedResult;

    public static void run(boolean uniformPaletteEnabled) throws Exception {
        var ids = new IdMapper<Object>();
        Object first = new Object();
        Object second = new Object();
        ids.add(first);
        ids.add(second);
        for (var strategy : List.of(Strategy.createForBlockStates(ids), Strategy.createForBiomes(ids))) {
            var uniform = new PalettedContainer<>(first, strategy);
            var saved = uniform.pack(strategy);
            check(saved.bitsPerEntry() == 0 && saved.storage().isEmpty(), "uniform section contains indices");
            check(saved.paletteEntries().equals(List.of(first)), "uniform palette changed");
            Object loaded = PalettedContainer.unpack(strategy, saved).getOrThrow().get(0, 0, 0);
            check(loaded == first, "uniform data changed during round-trip");

            int side = strategy.entryCount() == 4096 ? 16 : 4;
            var mixed = new PalettedContainer<>(first, strategy);
            for (int x = 0; x < side; x++) {
                for (int z = 0; z < side; z++) mixed.set(x, (x + z) % side, z, second);
            }
            var mixedSave = mixed.pack(strategy);
            check(mixedSave.bitsPerEntry() > 0 && mixedSave.storage().isPresent(), "missing mixed storage");
            var decoded = PalettedContainer.unpack(strategy, mixedSave).getOrThrow();
            for (int x = 0; x < side; x++) {
                for (int y = 0; y < side; y++) {
                    for (int z = 0; z < side; z++) {
                        check(mixed.get(x, y, z) == decoded.get(x, y, z), "mixed round-trip differs");
                    }
                }
            }
            var heap = ManagementFactory.getPlatformMXBean(ThreadMXBean.class);
            if (heap != null && heap.isThreadAllocatedMemorySupported()) {
                heap.setThreadAllocatedMemoryEnabled(true);
                for (int i = 0; i < 512; i++) packedResult = uniform.pack(strategy);
                long before = heap.getCurrentThreadAllocatedBytes();
                int samples = 1024;
                for (int i = 0; i < samples; i++) packedResult = uniform.pack(strategy);
                long bytesPerSave = (heap.getCurrentThreadAllocatedBytes() - before) / samples;
                System.out.printf("Uniform section %d: %d allocated bytes/save (%d saves)%n",
                        strategy.entryCount(), bytesPerSave, samples);
                if (side == 16) {
                    check((bytesPerSave < 4096 * Integer.BYTES) == uniformPaletteEnabled,
                            "allocation did not match expected palette hook state");
                }
            }
        }
        String sample = System.getProperty("delight.test.savedPaletteSample");
        if (sample != null) replaySavedPalettes(Path.of(sample));
    }

    private static void replaySavedPalettes(Path sample) throws Exception {
        var inputs = NbtIo.read(sample);
        var digest = MessageDigest.getInstance("SHA-256");
        int totalCells = 0;
        try (var output = new DataOutputStream(new DigestOutputStream(OutputStream.nullOutputStream(), digest))) {
            for (String kind : List.of("block_states_uniform", "block_states_mixed", "biomes_uniform", "biomes_mixed")) {
                int size = kind.startsWith("block_states") ? 4096 : 64;
                var sections = inputs.getList(kind).orElseThrow();
                check(!sections.isEmpty(), "no samples for " + kind);
                output.writeUTF(kind);
                output.writeInt(sections.size());
                for (Tag tag : sections) replaySavedContainer((CompoundTag) tag, size, output);
                totalCells += sections.size() * size;
                System.out.println(kind + " sampled containers=" + sections.size());
            }
        }
        System.out.println("verifiedSavedCells=" + totalCells + " savedPaletteDigest=" + HexFormat.of().formatHex(digest.digest()));
    }

    /** Compare source indices to the round trip, and hash the game's actual palette order, width and packed words. */
    private static void replaySavedContainer(CompoundTag encoded, int size, DataOutputStream output) throws Exception {
        var palette = List.copyOf(encoded.getList("palette").orElseThrow());
        var ids = new IdMapper<Tag>();
        palette.forEach(ids::add);
        var strategy = size == 4096 ? Strategy.createForBlockStates(ids) : Strategy.createForBiomes(ids);
        var sourceData = encoded.getLongArray("data");
        int width = Math.max(size == 4096 ? 4 : 1, 32 - Integer.numberOfLeadingZeros(palette.size() - 1));
        var sourceIndices = sourceData.map(data -> new SimpleBitStorage(width, size, data)).orElse(null);
        var original = PalettedContainer.unpack(strategy, new PackedData<>(palette, sourceData.map(Arrays::stream))).getOrThrow();
        var packed = original.pack(strategy);
        Optional<long[]> words = packed.storage().map(stream -> stream.toArray());
        output.writeInt(packed.bitsPerEntry());
        output.writeInt(packed.paletteEntries().size());
        for (Tag value : packed.paletteEntries()) {
            int originalId = ids.getId(value);
            check(originalId >= 0, "new palette entry in packed saved section");
            output.writeInt(originalId);
        }
        output.writeBoolean(words.isPresent());
        if (words.isPresent()) {
            output.writeInt(words.get().length);
            for (long word : words.get()) output.writeLong(word);
        }
        var decoded = PalettedContainer.unpack(strategy, new PackedData<>(packed.paletteEntries(),
                words.map(Arrays::stream), packed.bitsPerEntry())).getOrThrow();
        int side = size == 4096 ? 16 : 4;
        for (int y = 0; y < side; y++) {
            for (int z = 0; z < side; z++) {
                for (int x = 0; x < side; x++) {
                    int index = (y * side + z) * side + x;
                    var expected = palette.get(sourceIndices == null ? 0 : sourceIndices.get(index));
                    check(expected.equals(decoded.get(x, y, z)), "cell changed from original saved NBT");
                }
            }
        }
    }

    private static void check(boolean passed, String message) {
        if (!passed) throw new AssertionError(message);
    }
}
