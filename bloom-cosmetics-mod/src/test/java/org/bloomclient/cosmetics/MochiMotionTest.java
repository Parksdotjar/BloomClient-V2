package org.bloomclient.cosmetics;

import org.joml.Matrix4f;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

final class MochiMotionTest {
    private static DelightWingData.Model model(String id) throws Exception {
        var entry = DelightWingData.catalog().values().stream()
            .filter(item -> id.equals(item.id())).findFirst().orElseThrow();
        return DelightWingData.read(entry).model();
    }

    private static float width(Matrix4f matrix) {
        return matrix.getScale(new org.joml.Vector3f()).x;
    }

    @Test
    void hurtAndJumpAffectOnlyTheWearer() throws Exception {
        var ears = model("mochi-cat-ears").mochi();
        var tail = model("mochi-tail").mochi();
        var wearer = new MochiMotion();
        var other = new MochiMotion();
        for (var motion : java.util.List.of(wearer, other))
            motion.update(0, false, false, true, 0, false);
        for (int i = 1; i <= 6; i++) {
            wearer.update(i, false, false, false, 11 - i, false);
            other.update(i, false, false, true, 0, false);
        }
        assertNotEquals(wearer.pose(ears, true)[1], other.pose(ears, true)[1]);
        assertTrue(java.util.Arrays.stream(wearer.pose(tail, false)).anyMatch(m -> width(m) > 1.4f));
        assertTrue(java.util.Arrays.stream(other.pose(tail, false)).allMatch(m -> width(m) < 1.01f));
    }

    @Test
    void pairedClipsBlendAndRecoverAtDifferentFrameRates() throws Exception {
        var ears = model("mochi-cat-ears").mochi();
        var tail = model("mochi-tail").mochi();
        int tip = tail.parents().length - 1;
        for(int fps:new int[]{30,60,144}) {
            var motion=new MochiMotion();
            float maxWidth=0,after=0,spread=0,minRun=100,maxRun=-100,maxTip=0,earTuck=0,earJump=0;
            for(int i=0;i<fps*12;i++){
                float t=i/(float)fps;
                boolean run=t>=2&&t<4, sneak=t>=5&&t<6.7f,ground=t<7||t>7.7f;
                int hurt=t>=9&&t<9.5f?10-(int)((t-9)*20):0;
                motion.update(t*20,run,sneak,ground,hurt,false);
                var e=motion.pose(ears,true);
                motion.update(t*20,run,sneak,ground,hurt,false);
                var b=motion.pose(tail,false);
                for(Matrix4f m:b) assertTrue(m.isFinite()&&m.determinant()>0.45,"bad matrix");
                if(t<2)spread=Math.max(spread,Math.abs(b[tip].m30()));
                if(t>2.6&&t<4) {minRun=Math.min(minRun,b[tip].m32());maxRun=Math.max(maxRun,b[tip].m32());}
                if(t>5.5&&t<6.5){maxTip=Math.max(maxTip,b[tip].m32());earTuck=Math.max(earTuck,Math.abs(e[1].m12()));}
                if(!ground)earJump=Math.max(earJump,Math.abs(e[1].m12()));
                for(var m:b){
                    if(t>9&&t<10)maxWidth=Math.max(maxWidth,width(m));
                    if(t>11)after=Math.max(after,width(m));
                }
            }
            assertTrue(spread>2&&maxRun<-13&&maxTip>-11&&earTuck>.35&&earJump>.25&&maxWidth>1.45&&after<1.01,"stray motion");
        }
    }
}
