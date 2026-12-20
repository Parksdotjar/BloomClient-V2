package org.bloomclient.cosmetics;

import com.google.gson.Gson;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;

/** Local helmet choices. Only the existing background refresh worker reads the file. */
final class EquipmentVisibility {
    private static final int LIMIT = 8192;
    private static final Gson JSON = new Gson();
    private volatile Set<String> hidden = Set.of();
    private String previous;

    static boolean showHat(boolean self, boolean empty, boolean armor) {
        return empty || (self && armor);
    }

    boolean hideHelmet(String hatId) {
        return hidden.contains(hatId);
    }

    void refresh(String file) {
        if (file == null) return;
        try (var input = Files.newInputStream(Path.of(file))) {
            byte[] bytes = input.readNBytes(LIMIT + 1);
            if (bytes.length > LIMIT) return;
            String data = new String(bytes, StandardCharsets.UTF_8);
            if (data.equals(previous)) return;
            String[] ids = JSON.fromJson(data, String[].class);
            if (ids == null || ids.length > 80) return;
            for (String id : ids) {
                if (id == null || !id.matches("[a-z0-9][a-z0-9_-]{0,63}")) return;
            }
            hidden = Set.of(ids);
            previous = data;
        } catch (IOException | RuntimeException ignored) {
            // Keep the last complete settings if a local file is temporarily unavailable.
        }
    }
}
