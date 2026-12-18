package org.delight.presentation;

import net.minecraft.class_124;
import net.minecraft.class_2561;
import net.minecraft.class_5250;

/** Drive the real game text classes, including mutable team prefix trees. */
public final class LiteralLabelsTest {
    private static class_5250 player(String name) {
        return class_2561.method_43470("[R] ").method_10852(
            class_2561.method_43470(name).method_27692(class_124.field_1061));
    }

    public static void main(String[] args) {
        class_5250 original = player("Aa");
        var saved = LiteralLabels.forDrawing(original);
        assert original != saved && original.equals(saved);
        assert LiteralLabels.forDrawing(player("Aa")) == saved;
        ((class_5250)original.method_10855().get(0)).method_27693("!");
        assert !saved.equals(original);
        assert LiteralLabels.forDrawing(original).equals(original);
        var alternate = player("Aa").method_27692(class_124.field_1060);
        assert LiteralLabels.forDrawing(alternate).equals(alternate);
        assert "Aa".hashCode() == "BB".hashCode();
        for (int i = 0; i < 500; i++) {
            var value = player((i & 1) == 0 ? "Aa" : "BB");
            assert value.equals(LiteralLabels.forDrawing(value));
        }
        var dynamic = class_2561.method_43471("menu.multiplayer");
        assert LiteralLabels.forDrawing(dynamic) == dynamic;
        var longName = player("a".repeat(129));
        assert LiteralLabels.forDrawing(longName) == longName;
        var deep = player("x");
        for (int i = 0; i < 10; i++) deep = class_2561.method_43470("").method_10852(deep);
        assert LiteralLabels.forDrawing(deep) == deep;
        var before = LiteralLabels.forDrawing(player("Aa"));
        LiteralLabels.clear();
        assert LiteralLabels.forDrawing(player("Aa")) != before;
        System.out.println("Nameplate tree changes, collisions, boundaries and invalidation passed.");
    }
}
