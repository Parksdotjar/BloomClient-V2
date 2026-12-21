package org.bloomclient.cosmetics;

import org.joml.Matrix4f;

import java.io.IOException;
import java.util.Map;

/** Blend the wearer's local transforms before composing the ear or tail joint chain. */
final class MochiMotion {
    record Rig(int[] parents, Map<String, float[][][]> clips) {
        void validate(String id, String slot, int joints) throws IOException {
            boolean ears = "hat".equals(slot) && "mochi-cat-ears".equals(id);
            if (!ears && !("back".equals(slot) && "mochi-tail".equals(id)))
                throw new IOException("Unexpected Mochi rig");
            if (parents.length + 1 != joints) throw new IOException("Mochi joint count mismatch");
            for (int i = 0; i < parents.length; i++)
                if (parents[i] < 0 || parents[i] > i) throw new IOException("Invalid Mochi joint parent");
            var required = ears ? java.util.Set.of("listen", "spring", "sneak")
                : java.util.Set.of("idle", "sprint", "crouch", "puff");
            if (!clips.keySet().equals(required)) throw new IOException("Missing Mochi clip");
            for (var clip : clips.values()) {
                if (clip.length < 2 || clip.length > 1001) throw new IOException("Invalid Mochi duration");
                for (var sample : clip) {
                    if (sample.length != parents.length) throw new IOException("Invalid Mochi pose");
                    for (var joint : sample) {
                        if (joint.length != 9) throw new IOException("Invalid Mochi transform");
                        for (float component : joint)
                            if (!Float.isFinite(component) || Math.abs(component) > 1024)
                                throw new IOException("Invalid Mochi component");
                    }
                }
            }
        }

        void blend(float[][] pose, String name, float ms, float weight) {
            if (weight <= 0) return;
            float[][][] clip = clips.get(name);
            float sample = Math.clamp(ms * .1f, 0f, (float)clip.length - 1);
            int index = (int)sample;
            float[][] a = clip[index], b = clip[Math.min(index+1, clip.length-1)];
            for (int i=0; i<parents.length; i++) {
                for (int j=0; j<9; j++) {
                    float value = a[i][j] + (sample-index)*(b[i][j]-a[i][j]);
                    pose[i][j] += weight*(value-pose[i][j]);
                }
            }
        }
        Matrix4f[] compose(float[][] pose) {
            float rad = (float)(Math.PI/180);
            Matrix4f[] result = new Matrix4f[parents.length+1];
            result[0] = new Matrix4f();
            for (int i=0; i<parents.length; i++) {
                float[] v = pose[i];
                result[i+1] = new Matrix4f(result[parents[i]]).translate(v[0],v[1],v[2])
                    .rotateXYZ(v[3]*rad,v[4]*rad,v[5]*rad).scale(v[6],v[7],v[8]);
            }
            return result;
        }
    }

    private float last = -1, sprint, crouch, damage = -5000, takeoff = -5000, land = -5000, rest;
    private int previousHurt;
    private boolean ground;
    private float[][] local = new float[0][];

    private static float smooth(float x) {
        x = Math.clamp(x,0f,1f);
        return x*x*(3-2*x);
    }
    private static float approach(float value, boolean on, float step) {
        return Math.clamp(value+(on?step:-step),0f,1f);
    }

    void update(float age, boolean running, boolean sneaking, boolean grounded, int hurt, boolean riding) {
        if (age == last) return;
        float elapsed = (age-last)*50f;
        if (last < 0 || elapsed > 500 || elapsed < 0 || riding) {
            ground = grounded;
            previousHurt = hurt;
            damage = land = takeoff = -5000;
            sprint = running && !riding ? 1 : 0;
            crouch = sneaking && !riding ? 1 : 0;
            elapsed = rest = 0;
        }
        last = age;
        if (riding) return;
        if (hurt > previousHurt) damage = age;
        if (ground && !grounded) takeoff = age;
        if (!ground && grounded) land = age;
        previousHurt = hurt;
        ground = grounded;
        sprint = approach(sprint,running && !sneaking,elapsed/410);
        crouch = approach(crouch,sneaking,elapsed/340);
        rest = running || sneaking || !grounded || hurt>0 ? 0 : rest+elapsed;
    }
    Matrix4f[] pose(Rig rig, boolean ears) {
        if (local.length < rig.parents.length) local = new float[rig.parents.length][9];
        float clock = last*50f;
        float hit = (last-damage)*50f;
        if (ears) {
            float idle = rest%6700;
            rig.blend(local,"listen",idle<2030?idle:0,1);
            float jump = (last-takeoff)*50f, landed = (last-land)*50f;
            if (!ground && jump < 30000) rig.blend(local,"spring",Math.min(950,250+jump),1);
            if (ground && landed < 820) rig.blend(local,"spring",1080+landed,1);
            rig.blend(local,"sneak",900+170*(float)Math.sin(clock*.004),smooth(crouch));
            if (hit<1120) rig.blend(local,"sneak",170+hit*1.78f,1);
        } else {
            rig.blend(local,"idle",clock%5000,1);
            rig.blend(local,"sprint",clock%1000,smooth(sprint));
            rig.blend(local,"crouch",clock%5000,smooth(crouch));
            if (hit<1400) rig.blend(local,"puff",230+hit,smooth(hit/155)*smooth((1400-hit)/590));
        }
        return rig.compose(local);
    }
}
