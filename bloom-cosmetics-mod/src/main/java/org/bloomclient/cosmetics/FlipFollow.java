package org.bloomclient.cosmetics;

/**
 * Shoulder-relative inertia for Flip and Nimbus. Give each wearer a separate instance.
 * Positions are measured in world blocks. Motion is integrated in model pixels
 * along the world axes. Rotate into the torso frame once, at presentation.
 */
final class FlipFollow {
    record Offset(double x, double y, double z, double pitch, double roll) {
        static final Offset REST = new Offset(0, 0, 0, 0, 0);
    }

    private static final double DT = .05, PIXELS = 16;
    private static final double CARRIED = .68;
    private static final Kernel HORIZONTAL = new Kernel(2.70, .73);
    private static final Kernel VERTICAL = new Kernel(4.95, .945);
    private static final Kernel TILT = new Kernel(6.0, .76);
    private final Axis east = new Axis(), south = new Axis(), height = new Axis();
    private final Axis previousHeight = new Axis();
    private final Axis pitch = new Axis(), bank = new Axis();
    private long last = Long.MIN_VALUE;
    private double x, y, z, yaw, oldYaw;
    private boolean grounded;

    private void reset() {
        east.clear(); south.clear(); height.clear(); previousHeight.clear(); pitch.clear(); bank.clear();
        last = Long.MIN_VALUE;
    }

    void tick(long tick, double worldX, double worldY, double worldZ,
                     double bodyYawDegrees, boolean onGround) {
        if (tick == last) return;
        if (!Double.isFinite(worldX) || !Double.isFinite(worldY)
                || !Double.isFinite(worldZ) || !Double.isFinite(bodyYawDegrees)) {
            reset();
            return;
        }
        double dx=worldX-x, dy=worldY-y, dz=worldZ-z;
        double heading = Math.toRadians(bodyYawDegrees % 360);
        boolean jump = grounded && !onGround && dy>.075;
        if (last == Long.MIN_VALUE || tick!=last+1 || Math.hypot(dx,dz)>1.2 || Math.abs(dy)>4) {
            reset();
            oldYaw=heading;
        } else {
            oldYaw=yaw;
            // A change in the player's velocity leaves some momentum with
            // the buddy. A constant run pulls him back to the actual shoulder.
            east.follow(dx*PIXELS/DT);
            south.follow(dz*PIXELS/DT);

            // The main lift travels with the wearer. The free part receives
            // one upward impulse, then settles with no separate landing pose.
            double rise = onGround && grounded ? 0 : dy*PIXELS;
            if (jump) {
                double kick = .50*Math.min(145, rise/DT);
                // Successive hops catch him at different heights. Transfer less
                // of the next kick when he is already high above the shoulder.
                height.v = Math.max(height.v, kick - 9.1*Math.max(0,height.p));
            }
            previousHeight.copyCurve(height);
            height.fly(.048 * rise);
            double c=Math.cos(heading),s=Math.sin(heading);
            double fore=south.p*c-east.p*s, side=east.p*c+south.p*s;
            if (jump) pitch.v -= Math.min(85, rise*12);
            pitch.swing(clamp(-2.55*fore - .029*height.v,-15,15));
            bank.swing(clamp(1.5*side,-8,8));
        }
        last=tick;
        x=worldX; y=worldY; z=worldZ; yaw=heading;
        grounded=onGround;
    }

    Offset frame(double partialTick) {
        return frame(partialTick,false,false);
    }

    Offset frame(double partialTick, boolean wideHat, boolean wings) {
        return frame(partialTick, wideHat, wings, false);
    }

    Offset frame(double partialTick, boolean wideHat, boolean wings, boolean swimming) {
        double f=Double.isFinite(partialTick)?clamp(partialTick,0,1):0;
        double a=oldYaw+f*Math.IEEEremainder(yaw-oldYaw,Math.PI*2);
        double c=Math.cos(a),s=Math.sin(a);
        double dx=east.at(f),dz=south.at(f);
        double lift=soft(height.at(f),4.6,5.8);
        double fore=soft(dz*c-dx*s,3.6,5.3);
        double side=dx*c+dz*s;
        double lean=pitch.at(f), roll=bank.at(f);
        if (swimming) {
            // Compare at the same sub-tick on the preceding curve. Pitch is
            // driven by vertical velocity, independent of render frequency.
            double before = soft(previousHeight.at(f), 4.6, 5.8);
            lean = .65 * lean - 10 * Math.tanh((lift - before) / (DT * 23));
        }
        if (lift==0 && fore==0 && side==0 && lean==0 && roll==0) return Offset.REST;

        // Do not apply an artificial horizontal jump path. Only broaden the
        // clearance for a large equipped hat, or when approaching the face.
        double outward=.14*Math.abs(fore)+.045*Math.abs(roll);
        if (wideHat) {
            // Clear the brim and any inward bank only with oversized headwear.
            outward += 1.90*smooth(lift,0,1.38) + .052*Math.abs(fore)
                    + .082*Math.min(1,Math.abs(side));
        }
        if (wings && fore<0) fore=soft(fore,1.35,2.3);
        double lateral = side<0 ? soft(.6*side,1.2,2.3) : .045*Math.tanh(2*side);
        return new Offset(lateral-outward,lift,fore,lean,roll);
    }

    private static double clamp(double x,double lo,double hi) {
        return Math.max(lo,Math.min(hi,x));
    }
    private static double soft(double x,double knee,double max) {
        double a=Math.abs(x);
        if(a<=knee)return x;
        return Math.copySign(knee+(max-knee)*Math.tanh((a-knee)/(max-knee)),x);
    }
    private static double smooth(double x,double lo,double hi) {
        double t=clamp((x-lo)/(hi-lo),0,1);
        return t*t*(3-2*t);
    }

    // Exact solution for a mass and a linearly moving equilibrium over one
    // simulation tick. Hermite rendering holds both position and velocity.
    private static final class Kernel {
        final double k, drag, aa, ab, ba, bb;
        Kernel(double omega, double damping) {
            double alpha=omega*damping;
            double w=omega*Math.sqrt(1-damping*damping);
            double scale=Math.exp(-alpha*DT);
            double cos=scale*Math.cos(w*DT),sin=scale*Math.sin(w*DT)/w;
            k=omega*omega;
            drag=2*alpha;
            aa=cos+alpha*sin;
            ab=sin;
            ba=-k*sin;
            bb=cos-alpha*sin;
        }
    }

    private static final class Axis {
        // p is displacement from the current point. v is world speed.
        double p,v,lastSpeed,p0,d0,d1;
        void follow(double speed) {
            v += CARRIED*(speed-lastSpeed);
            advance(HORIZONTAL, speed, 0);
        }
        void fly(double delta) {
            double speed=delta/DT;
            // Damping relative to still air, even when the anchor is rising.
            advance(VERTICAL, speed, -VERTICAL.drag*speed/VERTICAL.k);
            if(p<0) {
                p=0;
                v=Math.max(v,speed);
                d1=v-speed;
            }
            // Bound separation on sustained drops, outside the normal jump arc.
            if(p>7){p=7;v=Math.min(speed,v);d1=v-speed;}
        }
        void swing(double target) { advance(TILT,0,target); }
        void advance(Kernel k,double speed,double equilibrium) {
            double relative=v-speed, delta=p-equilibrium;
            p0=p;d0=relative;
            p=equilibrium+k.aa*delta+k.ab*relative;
            d1=k.ba*delta+k.bb*relative;
            v=d1+speed;
            lastSpeed=speed;
            if(equilibrium==0 && Math.abs(p)+Math.abs(d1)<.0008) {
                p=0;d1=0;v=speed;
            }
        }
        void copyCurve(Axis source) {
            p0 = source.p0;
            p = source.p;
            d0 = source.d0;
            d1 = source.d1;
        }
        double at(double f) {
            double r=1-f;
            return p0+(p-p0)*f*f*(3-2*f)+DT*r*f*(d0*r-d1*f);
        }
        void clear() {p=v=lastSpeed=p0=d0=d1=0;}
    }
}
