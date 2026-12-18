package org.delight.presentation;

import net.minecraft.class_2561;
import net.minecraft.class_5250;
import net.minecraft.class_8828;

/**
 * Vanilla resolves a fresh decorated player name each frame. Reuse a private, deeply
 * copied literal tree only on exact equality. MutableComponent then reuses its own
 * language-aware visual order while the normal renderer still positions each label.
 */
public final class LiteralLabels {
    private static final Class<?> LITERAL = class_8828.method_54232("x").getClass();
    private static volatile LiteralLabels current;
    private final Thread thread = Thread.currentThread();
    private final class_5250[] slots = new class_5250[256];
    private int remaining, hash;

    static void clear() { current = null; }

    public static class_2561 forDrawing(class_2561 name) {
        LiteralLabels table = current;
        if (table == null) current = table = new LiteralLabels();
        if (Thread.currentThread() != table.thread) return name;
        table.remaining = 128;
        table.hash = 1;
        if (!table.check(name, 0)) return name;
        int h = table.hash;
        int i = (((h ^ (h >>> 16)) * 0x9e3779b9) >>> 25) * 2;
        class_5250 a = table.slots[i], b = table.slots[i + 1];
        if (name.equals(a)) return a;
        if (!name.equals(b)) b = snapshot(name);
        table.slots[i + 1] = a;
        return table.slots[i] = b;
    }

    private boolean check(class_2561 text, int depth) {
        if (depth > 8 || !(text instanceof class_5250)
                || !(text.method_10851() instanceof class_8828 content)
                || (content != class_8828.field_46625 && content.getClass() != LITERAL)) return false;
        String value = content.comp_737();
        remaining -= 1 + value.length();
        if (remaining < 0) return false;
        hash = 31 * hash + value.hashCode();
        var siblings = text.method_10855();
        for (int i = 0; i < siblings.size(); ++i)
            if (!check(siblings.get(i), depth + 1)) return false;
        return true;
    }

    private static class_5250 snapshot(class_2561 text) {
        var copy = class_5250.method_43477(text.method_10851()).method_10862(text.method_10866());
        for (var child : text.method_10855()) copy.method_10852(snapshot(child));
        return copy;
    }
}
