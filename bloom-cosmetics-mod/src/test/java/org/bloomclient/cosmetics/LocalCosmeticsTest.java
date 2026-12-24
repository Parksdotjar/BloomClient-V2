package org.bloomclient.cosmetics;

import java.util.UUID;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

final class LocalCosmeticsTest {
    @Test void onlySelfStaysResidentBetweenViews() {
        UUID self = UUID.randomUUID(), other = UUID.randomUUID();
        var seen = new ConcurrentHashMap<UUID, Long>();
        seen.put(self, 0L);
        seen.put(other, 0L);
        assertEquals(List.of(self), BloomCosmeticsRuntime.activePlayers(seen, self));
        assertTrue(seen.isEmpty());
        assertTrue(BloomCosmeticsRuntime.activePlayers(seen, null).isEmpty());
        BloomCosmeticsRuntime.observe(seen, self);
        assertEquals(List.of(self), BloomCosmeticsRuntime.activePlayers(seen, null));
        assertEquals(List.of(self), BloomCosmeticsRuntime.activePlayers(seen, self));
        seen.put(self, 0L);
        BloomCosmeticsRuntime.observe(seen, other);
        assertEquals(List.of(other), BloomCosmeticsRuntime.activePlayers(seen, null));
    }

    @Test void fullLobbyKeepsOneLocalSlotWithinRequestLimit() {
        UUID self = UUID.randomUUID();
        var seen = new ConcurrentHashMap<UUID, Long>();
        for (int i = 0; i < 120; i++) BloomCosmeticsRuntime.observe(seen, UUID.randomUUID());
        var active = BloomCosmeticsRuntime.activePlayers(seen, self);
        assertEquals(100, active.size());
        assertEquals(self, active.getFirst());
        assertEquals(100, active.stream().distinct().count());
    }
}
