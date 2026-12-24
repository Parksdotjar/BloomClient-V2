package org.bloomclient.cosmetics;

import org.joml.Matrix4f;

/** One clock per wearer. The first 480 ms of the packaged clip open the wings. */
final class NightfangMotion {
    private float lastAge = -1;
    private int tick;
    private double x, y, z;
    private boolean moving;
    private float hold, open, phase;

    float progress() { return open; }
    float phase() { return phase; }

    void update(float age, double px, double py, double pz, boolean flying) {
        int now = (int) age;
        boolean reset = lastAge < 0 || age < lastAge || age - lastAge > 10;
        if (reset) {
            moving = false;
            hold = open = phase = 0;
        } else if (tick != now) {
            double dx = px-x, dy = py-y, dz = pz-z;
            double threshold = (moving ? .004 : .009) * (now-tick);
            moving = dx*dx + dy*dy + dz*dz > threshold*threshold;
        }
        if (reset || now != tick) {
            tick = now;
            x = px; y = py; z = pz;
        }
        float elapsed = reset ? 0 : (age-lastAge)*50;
        lastAge = age;
        if (moving || flying) {
            hold = 125;
            open = Math.min(1, open + elapsed/475);
        } else {
            open = Math.max(0, open - Math.max(0, elapsed-hold)/650);
            hold = Math.max(0, hold-elapsed);
        }
        phase = open == 0 ? 0 : (phase + elapsed)%1600;
    }

    Matrix4f[] sample(DelightWingData.Model model) {
        long beat = 480 + Math.floorMod(Math.round(phase)-480, 1600);
        if (open >= 1) return model.pose(beat);
        var opening = model.pose(Math.round(open*480));
        if (open > .75f) {
            var loop = model.pose(beat);
            float t = (open-.75f)*4;
            for (int i=0; i<loop.length; i++) opening[i].lerp(loop[i], t*t*(3-2*t));
        }
        return opening;
    }
}
