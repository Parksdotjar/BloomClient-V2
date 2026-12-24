package org.bloomclient.cosmetics;

import org.junit.jupiter.api.Test;
import java.util.Set;
import java.util.HashSet;
import static org.junit.jupiter.api.Assertions.*;

class AuraMotionTest {
    @Test void approvedEffectsAnimateAndRespectSettings() throws Exception {
        var ids = new HashSet<String>();
        for (var item : DelightWingData.catalog().values()) {
            if (!"aura".equals(item.slot())) continue;
            ids.add(item.id());
            var model = DelightWingData.read(item).model();
            var colors = item.defaults();
            var custom = new DelightWingData.Colors("#000000","#ffffff",null,null,null,null,
                new AuraMotion.Settings(50,150,100,50,200,100));
            custom.validate(false,true);
            assertEquals(0x80808080, AuraMotion.tint(custom, .5f));
            int observed=0, suppressed=0;
            for(int time=0;time<3000;time+=125) {
                var full = AuraMotion.frame(model,colors,time*2,0);
                var half = AuraMotion.frame(model,custom,time,90);
                for(int i=0;i<full.length;i++){
                    if(full[i]==null) { assertNull(half[i]); continue; }
                    if(model.aura()[i][2]>=.5f){assertNull(half[i]);suppressed++;continue;}
                    observed++;
                    assertEquals(full[i].m31(),half[i].m31(),.001f);
                    assertEquals(full[i].m30(),half[i].m30(),.001f);
                    assertTrue(half[i].isFinite());
                }
            }
            assertTrue(observed>0 && suppressed>0);
        }
        assertEquals(Set.of("snow-aura","waffle-flurry"),ids);
        assertFalse(new AuraMotion.Settings(105,100,100,100,100,100).valid());
    }
}
