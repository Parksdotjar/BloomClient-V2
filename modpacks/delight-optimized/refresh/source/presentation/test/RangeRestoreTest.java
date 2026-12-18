package org.delight.presentation;

import java.util.EnumMap;
import org.delight.presentation.ExtraSettings.Key;

/** Only managed fields yield to a simultaneous restore or explicit reapply. */
public final class RangeRestoreTest {
    public static void main(String[] args) {
        var draft = new EnumMap<Key, Integer>(Key.class);
        for (Key key : Key.values()) draft.put(key, key.initial);
        draft.put(Key.ITEMS, 56);
        draft.put(Key.ORBS, 40);
        draft.put(Key.PACING, 0);
        draft.put(Key.HUD, 3);
        ExtraSettings.removeRanges(draft);
        if (draft.size() != Key.values().length - 2 || draft.containsKey(Key.ITEMS)
                || draft.containsKey(Key.ORBS) || draft.get(Key.PACING) != 0 || draft.get(Key.HUD) != 3)
            throw new AssertionError("Wrong precedence for simultaneous edits");
        for (int i = 0; i < 5; ++i)
            if (ExtraSettings.matches(i) != (i == 4))
                throw new AssertionError("Unlimited render distances match only Overdrive");
        System.out.println("Range restore precedence and tier comparison passed");
    }
}
