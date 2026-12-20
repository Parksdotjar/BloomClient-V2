package org.bloomclient.cosmetics;

/** One visible wearer. Sample once per game tick, then interpolate in head-local pixels. */
final class HatBounce {
    record Motion(float side, float up) {
        static final Motion REST = new Motion(0, 0);
    }

    private final Spring lift = new Spring(.54, .65, .68);
    private final Spring sway = new Spring(.46, .40, .85);
    private int tick = -1;
    private double x, y, z, yaw, phase, fall;
    private boolean grounded;

    Motion sample(float age, double px, double py, double pz, boolean onGround, float headYaw) {
        int now = (int) age;
        if (now != tick) {
            double stride = Math.hypot(px - x, pz - z);
            double descent = y - py;
            if (tick < 0 || now != tick + 1 || stride > 1.2 || Math.abs(descent) > 4) {
                // Never replay old motion after a teleport or a gap in visibility.
                lift.clear();
                sway.clear();
                fall = phase = 0;
            } else {
                // A turn moves the back of the hat first. Let the tip trail that motion.
                double turn = Math.IEEEremainder(headYaw - yaw, 360);
                double speed = Math.max(0, Math.abs(turn) - .35);
                sway.step(-Math.copySign(.72 * Math.tanh(speed / 23), turn), 0);

                double target = 0, impact = 0;
                if (!grounded) fall = Math.max(0, fall + descent);
                if (onGround) {
                    if (!grounded && fall > .32) {
                        impact = Math.min(.60, .25 + .22 * fall);
                    }
                    fall = 0;
                    if (stride > .012) {
                        phase = (phase + Math.min(1.45, stride * 3.8)) % (2 * Math.PI);
                        if (impact == 0) target = Math.sin(phase) * Math.min(.35, stride * 1.32);
                    }
                }
                lift.step(target, -impact);
            }
            tick = now;
            x = px;
            y = py;
            z = pz;
            yaw = headYaw;
            grounded = onGround;
        }
        float side = sway.at(age - now), up = lift.at(age - now);
        return side == 0 && up == 0 ? Motion.REST : new Motion(side, up);
    }

    private static final class Spring {
        private final double damping, stiffness, limit;
        private double previous, offset, velocity;

        Spring(double damping, double stiffness, double limit) {
            this.damping = damping;
            this.stiffness = stiffness;
            this.limit = limit;
        }

        void step(double target, double impulse) {
            previous = offset;
            velocity = damping * velocity + stiffness * (target - offset) + impulse;
            offset = Math.clamp(previous + velocity, -limit, limit);
            velocity = offset - previous;
            if (target == 0 && Math.abs(offset) + Math.abs(velocity) < .003) offset = velocity = 0;
        }

        float at(float fraction) { return (float) (previous + (offset - previous) * fraction); }
        void clear() { previous = offset = velocity = 0; }
    }
}
