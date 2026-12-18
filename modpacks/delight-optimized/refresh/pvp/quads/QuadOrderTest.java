package org.delight.presentation;

import java.util.Arrays;
import java.util.Random;
import net.minecraft.class_11899;
import net.minecraft.class_8251;

public final class QuadOrderTest {
    public static void main(String[] args) {
        Random r = new Random(26412111);
        QuadOrder order = new QuadOrder();
        int count = 0;
        for (int n : new int[]{0, 1, 16, 17, 28, 64, 127, 128, 129, 193, 762, 1024, 2048, 4095, 4096}) {
            class_11899 v = new class_11899(n);
            for(int j = 0; j < 90; j++) {
                for (int i = 0; i < n; i++) {
                    float f = switch(j % 5) {
                        case 0 -> 0f;
                        case 1 -> Float.intBitsToFloat(r.nextInt());
                        case 2 -> r.nextInt(6) - 3f;
                        case 3 -> -i;
                        default -> i;
                    };
                    v.method_74172(i, j % 2 == 0 ? 0f : r.nextFloat(), 1f, f);
                }
                for (boolean ortho : new boolean[]{true, false}) {
                    var vanilla = ortho ? class_8251.field_43361 : class_8251.field_43360;
                    for (int pass = 0; pass < 3; pass++) {
                        if (pass == 2 && n > 0)
                            v.method_74172(r.nextInt(n), Float.NaN, -0.0f, pass % 2 == 0 ? -0f : Float.POSITIVE_INFINITY);
                        int[] a = vanilla.sort(v), b = order.permutation(v, ortho);
                        if (!Arrays.equals(a,b)) throw new AssertionError(n + " " + pass + " " + ortho);
                        count++;
                    }
                }
            }
        }
        System.out.println(count + " index sequences matched the pinned game sorter.");
    }
}
