package org.bloomclient.cosmetics;

import java.nio.ByteBuffer;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CapeFrameRowsTest {
    @Test void heldFramesAcrossGridRowsAndAlphaChanges() {
        ByteBuffer sheet = ByteBuffer.allocateDirect(64);
        for (int i = 0; i < 16; i++) sheet.putInt(i * 4, (i % 2) + ((i / 4) % 2) * 2);
        CapeFrameRows frames = new CapeFrameRows(sheet, 2, 2, 2);
        assertTrue(frames.same(1, 2));
        sheet.put(51, (byte) 99);
        assertFalse(frames.same(1, 2));
        ByteBuffer frame = ByteBuffer.allocateDirect(16);
        frames.copy(2, frame);
        assertEquals(0, frame.getInt(0));
        assertEquals(1, frame.getInt(4));
        assertEquals(99, frame.getInt(8));
        assertEquals(3, frame.getInt(12));
        assertEquals(0, frame.position());
        assertEquals(0, sheet.position());
    }
}
