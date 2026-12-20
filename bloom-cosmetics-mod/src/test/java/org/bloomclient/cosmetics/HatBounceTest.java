package org.bloomclient.cosmetics;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

final class HatBounceTest {
    @Test void walkingInterpolatesOncePerTickThenSleeps() {
        HatBounce motion = new HatBounce();
        assertEquals(0f, motion.sample(0, 0, 0, 0, true, 0).up());
        float midpoint = motion.sample(1.5f, .2, 0, 0, true, 0).up();
        assertTrue(midpoint > 0);
        assertEquals(midpoint, motion.sample(1.5f, .2, 0, 0, true, 0).up());
        assertEquals(midpoint * 1.5f, motion.sample(1.75f, .2, 0, 0, true, 0).up(), .00001f);
        for (int i = 2; i < 60; ++i) motion.sample(i, .2, 0, 0, true, 0);
        assertEquals(0f, motion.sample(60, .2, 0, 0, true, 0).up());
    }

    @Test void landingCompressesReboundsAndSettlesWithoutAnIdleLoop() {
        HatBounce motion = new HatBounce();
        motion.sample(0, 0, 2, 0, false, 0);
        motion.sample(1, 0, 1, 0, false, 0);
        assertTrue(motion.sample(2.9f, 0, 0, 0, true, 0).up() < -.45f);
        float peak = 0;
        for (int i = 3; i < 60; i++) {
            float value = motion.sample(i, 0, 0, 0, true, 0).up();
            assertTrue(Math.abs(value) <= .68f);
            peak = Math.max(value, peak);
        }
        assertTrue(peak > .17f);
        assertEquals(0f, motion.sample(60, 0, 0, 0, true, 0).up());
    }

    @Test void skippedTicksAndTeleportsDoNotTriggerImpulses() {
        HatBounce motion = new HatBounce();
        motion.sample(10, 0, 2, 0, false, 0);
        assertEquals(0f, motion.sample(30.5f, 0, 0, 0, true, 0).up());
        assertEquals(0f, motion.sample(31.5f, 100, 0, 0, true, 0).up());
    }

    @Test void turnSpeedControlsLagAndWraparoundUsesTheShortestArc() {
        float slow = turn(0, 4), fast = turn(0, 32);
        assertTrue(fast < slow && slow < 0);
        assertEquals(-fast, turn(0, -32), .00001f);
        assertEquals(turn(0, 2), turn(179, -179), .00001f);
        assertEquals(0f, turn(0, .2f));
    }

    private float turn(float start, float end) {
        HatBounce m = new HatBounce();
        assertSame(HatBounce.Motion.REST, m.sample(0, 0, 0, 0, true, start));
        var first = m.sample(1.5f, 0, 0, 0, true, end);
        assertEquals(0f, first.up());
        assertEquals(first, m.sample(1.5f, 0, 0, 0, true, end));
        return first.side();
    }

    @Test void rapidTurnsStayBoundedAndRecoverAfterStoppingOrSkipping() {
        HatBounce m = new HatBounce();
        for (int i = 0; i < 40; i++) {
            var pose = m.sample(i + .6f, i * .215, 0, 0, true, i * 88);
            assertTrue(Math.abs(pose.side()) <= .85f);
            assertTrue(Math.abs(pose.up()) <= .68f);
        }
        for (int i = 40; i < 85; i++) m.sample(i, 40 * .215, 0, 0, true, 40 * 88);
        assertSame(HatBounce.Motion.REST, m.sample(85, 40 * .215, 0, 0, true, 40 * 88));
        assertTrue(m.sample(86.5f, 40 * .215, 0, 0, true, 40 * 88 - 50).side() > 0);
        assertSame(HatBounce.Motion.REST, m.sample(96.5f, 0, 0, 0, true, 0));
    }

    @Test void walkingHasASmallerPeakThanAJumpLandingAndTurnsDoNotAlterLift() {
        HatBounce straight = new HatBounce(), turning = new HatBounce();
        float peak = 0;
        for (int i = 0; i < 32; i++) {
            float up = straight.sample(i, i * .215, 0, 0, true, 0).up();
            assertEquals(up, turning.sample(i, i * .215, 0, 0, true, i * 15).up());
            peak = Math.max(peak, Math.abs(up));
        }
        assertTrue(peak > .44f && peak < .52f);
    }
}
