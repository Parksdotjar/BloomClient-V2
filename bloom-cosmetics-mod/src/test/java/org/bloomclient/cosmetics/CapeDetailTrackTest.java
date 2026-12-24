package org.bloomclient.cosmetics;

import java.nio.ByteBuffer;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CapeDetailTrackTest {
    @Test void distanceHysteresis() {
        assertEquals(1280,CapeDetailTrack.widthAt(100,0,1280));
        assertEquals(1280,CapeDetailTrack.widthAt(100,320,1280));
        assertEquals(320,CapeDetailTrack.widthAt(100.01,320,1280));
        assertEquals(1280,CapeDetailTrack.widthAt(121,1280,1280));
        assertEquals(320,CapeDetailTrack.widthAt(121.01,1280,1280));
        assertEquals(320,CapeDetailTrack.widthAt(144,0,1280));
        assertEquals(0,CapeDetailTrack.widthAt(144.01,0,1280));
        assertEquals(320,CapeDetailTrack.widthAt(196,320,1280));
        assertEquals(0,CapeDetailTrack.widthAt(225,320,1280));
        assertEquals(0,CapeDetailTrack.widthAt(Double.NaN,0,1280));
        assertEquals(160,CapeDetailTrack.widthAt(1,0,160));
    }
    @Test void compactTextureDoesNotScaleWithDuration() {
        assertEquals(24510464,CapeDetailTrack.packedBytes(1280));
        assertEquals(1531904,CapeDetailTrack.packedBytes(320));
        ByteBuffer data=ByteBuffer.allocate(10+24+4*120);
        data.putInt(0x44434831).putShort((short)1280).putShort((short)2048).putShort((short)120);
        data.putInt(24).put(new byte[24]);
        var clip=new CapeDetailTrack(data.array(),1280,120);
        assertSame(clip.frame(0),clip.frame(119));
        assertTrue(clip.frame(119).isReadOnly());
        assertThrows(IllegalArgumentException.class,()->new CapeDetailTrack(data.array(),640,120));
        data.putInt(10,0);
        assertThrows(IllegalArgumentException.class,()->new CapeDetailTrack(data.array(),1280,120));
    }

    @Test void decodeRealFrames() throws Exception {
        var face=new java.awt.image.BufferedImage(1280,2048,java.awt.image.BufferedImage.TYPE_INT_RGB);
        var detail=new CapeDetail("", "", 0, 1280, 2, 12, true, 0,
            new java.util.concurrent.atomic.AtomicLong(), java.util.List.of());
        for(String format:java.util.List.of("jpg","png")) {
            var data=new java.io.ByteArrayOutputStream();
            assertTrue(javax.imageio.ImageIO.write(face,format,data));
            for(int size:new int[]{1280,320}) {
                try(var image=detail.decode(ByteBuffer.wrap(data.toByteArray()),size)) {
                    assertEquals(22*size/10,image.getWidth());
                    assertEquals(17*size/10,image.getHeight());
                }
            }
        }
    }
}
