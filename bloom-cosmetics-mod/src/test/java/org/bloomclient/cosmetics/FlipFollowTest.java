package org.bloomclient.cosmetics;

import org.joml.Matrix4f;
import org.joml.Vector3f;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

final class FlipFollowTest {
    @Test void singleImpulseFloatsPastLandingWithoutMovingSideways() {
        var buddy = new FlipFollow();
        buddy.tick(0, 0, 64, 0, 0, true);
        double y = 0, v = .42, peak = 0;
        int top = 0;
        for (int t = 1; t <= 65; t++) {
            y = Math.max(0, y + v);
            v = (v - .08) * .98;
            var previous = buddy.frame(1);
            buddy.tick(t, 0, 64 + y, 0, 0, y == 0);
            assertEquals(previous.y(), buddy.frame(0).y(), 1e-8);
            var frame = buddy.frame(1);
            assertEquals(0, frame.x(), 1e-8);
            assertEquals(0, frame.z(), 1e-8);
            if (frame.y() > peak) { peak = frame.y(); top = t; }
            if (t == 12) assertEquals(2.63, frame.y(), .10);
        }
        assertEquals(4.4, peak, .08);
        assertEquals(4, top);
        assertSame(FlipFollow.Offset.REST, buddy.frame(1));
    }

    @Test void runFallsBehindThenCatchesUpAndCoastsOnBraking() {
        var buddy = new FlipFollow();
        buddy.tick(0, 0, 0, 0, 0, true);
        for (int t = 1; t <= 220; t++) {
            buddy.tick(t, 0, 0, .28 * Math.min(t, 100), 0, true);
            var position = buddy.frame(1);
            if (t == 8) {
                assertTrue(position.z() < -4);
                assertTrue(buddy.frame(1, false, true).z() > -2.31);
                assertTrue(buddy.frame(1, true, false).x() < position.x());
            }
            if (t == 100) assertEquals(0, position.z(), .01);
            if (t == 108) assertTrue(position.z() > 4);
        }
        assertSame(FlipFollow.Offset.REST, buddy.frame(1));
    }

    @Test void independentWearersAndFrameRatesGiveTheSameMotionAcrossHeadings() {
        var north = new FlipFollow();
        var east = new FlipFollow();
        for (int t = 0; t < 45; t++) {
            north.tick(t, 0, 5, -t * .28, t % 2 == 0 ? 180 : -180, true);
            east.tick(t, t * .28, 18, 0, -90, true);
            var expected = north.frame(.5);
            for (int i = 0; i < 12; i++) {
                north.tick(t, 92, 11, 0, 0, false);
                north.frame(i / 12d);
            }
            assertEquals(expected, north.frame(.5));
            assertEquals(expected.z(), east.frame(.5).z(), 1e-7);
            assertEquals(expected.x(), east.frame(.5).x(), 1e-7);
            assertEquals(expected.pitch(), east.frame(.5).pitch(), 1e-7);
        }
    }

    @Test void noStaleImpulsesAfterTravelOrGapsAndNoKickOnSteps() {
        var buddy = new FlipFollow();
        buddy.tick(0, 1, 0, 1, 0, true);
        buddy.tick(1, 1, .5, 1, 0, true);
        assertSame(FlipFollow.Offset.REST, buddy.frame(.5));
        buddy.tick(2, 1, .92, 1, 0, false);
        assertTrue(buddy.frame(.5).y() > 0);
        buddy.tick(3, 1, 1, 30, 0, true);
        assertSame(FlipFollow.Offset.REST, buddy.frame(.5));
        buddy.tick(4, 1, 1.42, 30, 0, false);
        buddy.tick(10, 1, 1, 30, 0, true);
        assertSame(FlipFollow.Offset.REST, buddy.frame(1));
        buddy.tick(11, 1, 1.42, 30, 0, false);
        buddy.tick(12, 1, Double.NaN, 30, 0, false);
        assertSame(FlipFollow.Offset.REST, buddy.frame(.5));
    }

    @Test void nimbusKeepsDriftAndPitchesIntoTheJumpAtAnyFrameRate() {
        var buddy = new FlipFollow();
        buddy.tick(0, 0, 64, 0, 0, true);
        double y = 0, v = .42;
        for (int t = 1; t <= 26; ++t) {
            y = Math.max(0, y + v);
            v = (v - .08) * .98;
            var before = buddy.frame(.35);
            buddy.tick(t, 0, 64 + y, .28 * Math.min(t, 12), 0, y == 0);
            var flip = buddy.frame(.35);
            var nimbus = buddy.frame(.35, false, false, true);
            assertEquals(flip.x(), nimbus.x());
            assertEquals(flip.y(), nimbus.y());
            assertEquals(flip.z(), nimbus.z());
            double expected = .65 * flip.pitch() - 10 * Math.tanh((flip.y() - before.y()) / .05 / 23);
            assertEquals(expected, nimbus.pitch(), 1e-7);
            if (t == 2) assertTrue(nimbus.pitch() < -5);
            buddy.frame(.91, false, false, true);
            assertEquals(nimbus, buddy.frame(.35, false, false, true));
        }
        buddy.tick(30, 0, 64, 12, 0, true);
        assertSame(FlipFollow.Offset.REST, buddy.frame(.5, false, false, true));
    }

    @Test void nimbusPivotsAtTheShoulderAnchor() {
        var anchor = new Vector3f(-8.62f, 9.3f, 1.85f);
        var joints = new Matrix4f[]{new Matrix4f().translation(anchor)};
        DelightWingLayer.applyFollow(joints, new FlipFollow.Offset(0, 3, 0, -20, 9), true);
        assertTrue(joints[0].getTranslation(new Vector3f()).equals(anchor.add(0, 3, 0), 1e-5f));
    }

    @Test void shiftUsesTheAuthoredPivotAndMovesAllJointsTogether() {
        var p = new Vector3f(-6.78f, 9.29f, 1.5f);
        var joints = new Matrix4f[] { new Matrix4f().translation(p), new Matrix4f().translation(p).translate(1, 0, 0) };
        DelightWingLayer.applyFollow(joints, new FlipFollow.Offset(-.25, 2, -1, 90, 90), false);
        var a = joints[0].getTranslation(new Vector3f());
        var b = joints[1].getTranslation(new Vector3f());
        assertTrue(a.equals(p.add(-.25f, 2, -1), 1e-5f));
        assertTrue(b.sub(a).equals(new Vector3f(0, 0, 1), 1e-5f));
    }
}
