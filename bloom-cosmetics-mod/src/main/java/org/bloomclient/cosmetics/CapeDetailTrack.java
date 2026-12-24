package org.bloomclient.cosmetics;

import java.nio.ByteBuffer;
import java.util.List;
import java.util.ArrayList;

/** A read-only index over compressed frames. Holds share an offset, never a decoded copy. */
final class CapeDetailTrack {
    private final List<ByteBuffer> frames = new ArrayList<>();

    CapeDetailTrack(byte[] bytes, int width, int count) {
        ByteBuffer input = ByteBuffer.wrap(bytes);
        if (input.getInt() != 0x44434831 || input.getShort() != width ||
            input.getShort() != width * 8 / 5 || input.getShort() != count ||
            width < 160 || width > 1280 || width % 10 != 0 || count < 2 || count > 120)
            throw new IllegalArgumentException("Invalid cape detail header");
        for (int i = 0; i < count; i++) {
            int length = input.getInt();
            if (length == 0 && i > 0) {
                frames.add(frames.getLast());
                continue;
            }
            if (length < 24 || length > 12 * 1024 * 1024 || length > input.remaining())
                throw new IllegalArgumentException("Invalid cape frame");
            frames.add(input.slice(input.position(), length).asReadOnlyBuffer());
            input.position(input.position() + length);
        }
        if (input.hasRemaining()) throw new IllegalArgumentException("Unexpected cape data");
    }

    ByteBuffer frame(int index) { return frames.get(index); }

    // Hysteresis around both transitions prevents oscillation near a boundary.
    static int widthAt(double squaredDistance, int previous, int maxWidth) {
        if (!(squaredDistance >= 0) || squaredDistance > (previous > 0 ? 196 : 144)) return 0;
        if (squaredDistance <= (previous == maxWidth ? 11 * 11 : 10 * 10)) return maxWidth;
        return Math.min(320, maxWidth);
    }

    static int packedBytes(int width) { return 22 * 17 * (width / 10) * (width / 10) * 4; }
}
