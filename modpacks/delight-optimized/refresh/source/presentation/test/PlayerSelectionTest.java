package org.delight.presentation;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Random;

public class PlayerSelectionTest {
    private record Entry(int id, double distance, boolean protectedEntry) {}

    public static void main(String[] args) {
        if (PlayerLimit.parse("-1") != 0 || PlayerLimit.parse("129") != 0
                || PlayerLimit.parse("bad") != 0 || PlayerLimit.parse(null) != 0
                || PlayerLimit.parse(" 7 ") != 7 || PlayerLimit.next(0, -1) != 128
                || PlayerLimit.next(128, 1) != 0 || PlayerLimit.next(1, -1) != 0)
            throw new AssertionError("Invalid cap handling");
        var random = new Random(81);
        var nearest = new PlayerSelection();
        for (int frame = 0; frame < 1400; ++frame) {
            int cap = 1 + random.nextInt(PlayerSelection.MAX);
            nearest.begin(cap);
            List<Entry> entries = new ArrayList<>();
            for (int i = 0, n = random.nextInt(340); i < n; ++i)
                entries.add(new Entry(i - 75, random.nextInt(35), i % 8 == 0));
            Collections.shuffle(entries, random);
            var keep = new HashSet<Entry>();
            entries.stream().filter(e -> !e.protectedEntry())
                .sorted(Comparator.comparingDouble(Entry::distance).thenComparingInt(Entry::id))
                .limit(cap).forEach(keep::add);
            for (var e : entries) if (!e.protectedEntry()) nearest.offer(e.id(), e.distance());
            var expected = entries.stream().filter(e -> e.protectedEntry() || keep.contains(e)).toList();
            var actual = new ArrayList<Entry>();
            boolean limited = nearest.finish();
            if (limited != (entries.stream().filter(e -> !e.protectedEntry()).count() > cap))
                throw new AssertionError("Wrong active flag at frame " + frame);
            var it = PlayerSelection.filter(entries,
                e -> !limited || e.protectedEntry() || nearest.contains(e.id())).iterator();
            while (it.hasNext()) {
                if (!it.hasNext()) throw new AssertionError();
                actual.add(it.next());
            }
            if (!expected.equals(actual)) throw new AssertionError("Wrong subset or order at frame " + frame);
        }
        System.out.println("Player limit passed 1400 shuffled frames, ties, dynamic caps and exempt entities");
    }
}
