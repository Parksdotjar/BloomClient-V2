package org.bloomclient.cosmetics;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

final class NightfangMotionTest {
    @Test void hoverAndLanding() {
        var wings = new NightfangMotion();
        for (int i=0; i<=50; i++) wings.update(i,0,0,0,true);
        assertEquals(1f,wings.progress());
        wings.update(52,0,0,0,false);
        assertEquals(1f,wings.progress());
        for (int i=53; i<=100; i++) wings.update(i,0,0,0,false);
        assertEquals(0f,wings.progress());
        assertEquals(0f,wings.phase());
    }
    @Test void movementAndInterruptedFold() {
        var wings = new NightfangMotion();
        for (int i=0; i<=20; i++) wings.update(i,i*.1,0,0,false);
        assertEquals(1f,wings.progress());
        for (int i=21; i<=27; i++) wings.update(i,2,0,0,false);
        float partial = wings.progress();
        assertTrue(partial>0 && partial<1);
        wings.update(28,2.1,0,0,false);
        assertTrue(wings.progress()>partial && wings.progress()<1);
        wings.update(100,20,0,0,false);
        assertEquals(0f,wings.progress());
    }
}
