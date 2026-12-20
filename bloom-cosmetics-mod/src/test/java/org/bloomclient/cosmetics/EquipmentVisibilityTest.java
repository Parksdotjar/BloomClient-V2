package org.bloomclient.cosmetics;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import static org.junit.jupiter.api.Assertions.*;

final class EquipmentVisibilityTest {
    @Test void helmetsArePersonalAndSpecialHeadsStayVisible() {
        assertTrue(EquipmentVisibility.showHat(true, false, true));
        assertFalse(EquipmentVisibility.showHat(false, false, true));
        assertFalse(EquipmentVisibility.showHat(true, false, false));
        assertTrue(EquipmentVisibility.showHat(false, true, false));
    }

    @Test void choicesReloadIndependentlyAndSurviveInterruptedWrites(@TempDir Path dir) throws Exception {
        var visibility = new EquipmentVisibility();
        Path file = dir.resolve("hats.json");
        visibility.refresh(null);
        assertFalse(visibility.hideHelmet("santa-hat"));
        for (String data : new String[]{"[\"santa-hat\"]", "[", " ".repeat(9000), "[null]"}) {
            Files.writeString(file, data);
            visibility.refresh(file.toString());
            assertTrue(visibility.hideHelmet("santa-hat"));
            assertFalse(visibility.hideHelmet("bunny-ears"));
        }
        Files.writeString(file, "[\"bunny-ears\"]");
        visibility.refresh(file.toString());
        assertFalse(visibility.hideHelmet("santa-hat"));
        assertTrue(visibility.hideHelmet("bunny-ears"));
    }
}
