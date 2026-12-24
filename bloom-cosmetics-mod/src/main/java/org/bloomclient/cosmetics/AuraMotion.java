package org.bloomclient.cosmetics;

import org.joml.Matrix4f;

/** Shared by all supported game renderers. No world particles survive the wearer. */
final class AuraMotion {
    record Settings(int density, int size, int spread, int opacity, int speed, int sway) {
        private static boolean range(int n, int min, int max) { return n >= min && n <= max && n % 5 == 0; }
        boolean valid() {
            return range(density,10,100) && range(size,50,150) && range(spread,50,150)
                && range(opacity,10,100) && range(speed,50,200) && range(sway,0,200);
        }
    }

    static Matrix4f[] frame(DelightWingData.Model model, DelightWingData.Colors colors, long ms, float yaw) {
        Settings s = colors.aura();
        Matrix4f[] frames = model.pose(ms * s.speed / 100);
        Matrix4f facing = new Matrix4f().rotationY((float)Math.toRadians(yaw));
        for (int i=0; i<frames.length; i++) {
            float[] base = model.aura()[i];
            Matrix4f m = frames[i];
            if (base[2] >= s.density / 100f || m.m00()*m.m00()+m.m01()*m.m01()+m.m02()*m.m02() <= .000121f) {
                frames[i] = null;
                continue;
            }
            float x = base[0]*s.spread/100 + (m.m30()-base[0])*s.sway/100;
            float z = base[1]*s.spread/100 + (m.m32()-2-base[1])*s.sway/100;
            m.mulLocal(facing).scale(s.size/100f).setTranslation(x,m.m31(),z+2);
        }
        return frames;
    }

    static int tint(DelightWingData.Colors colors, float mix) {
        int a=colors.forTint("left"), b=colors.forTint("right");
        int out=Math.round(colors.aura().opacity * 2.55f)<<24;
        for (int shift=0; shift<24; shift+=8)
            out |= Math.round((a>>shift&255)*(1-mix)+(b>>shift&255)*mix)<<shift;
        return out;
    }
}
