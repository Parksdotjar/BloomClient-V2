package org.bloomclient.cosmetics;

import java.nio.ByteBuffer;

/** RGBA rows from a validated atlas. Absolute operations leave the image views untouched. */
final class CapeFrameRows {
    private final ByteBuffer source;
    private final int columns, height, rowBytes, stride;

    CapeFrameRows(ByteBuffer source, int columns, int width, int height) {
        this.source = source;
        this.columns = columns;
        this.height = height;
        rowBytes = width * 4;
        stride = rowBytes * columns;
    }

    private int offset(int index) {
        return (index / columns) * height * stride + (index % columns) * rowBytes;
    }

    boolean same(int a, int b) {
        int x = offset(a), y = offset(b);
        for (int row = 0; row < height; row++, x += stride, y += stride) {
            if (!source.slice(x, rowBytes).equals(source.slice(y, rowBytes))) return false;
        }
        return true;
    }

    void copy(int index, ByteBuffer target) {
        int start = offset(index);
        for (int row = 0; row < height; row++) {
            target.put(row * rowBytes, source, start + row * stride, rowBytes);
        }
    }
}
