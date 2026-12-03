package org.delight.optimizations;

import java.io.IOException;
import java.io.InputStream;
import java.io.StringReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.util.Properties;
import org.slf4j.Logger;

final class OptimizationConfig {
    private static final String JVM_PREFIX = "delight.optimizations.";
    private static final int MAX_CONFIG_BYTES = 8192;
    private final Properties file;
    private final Properties overrides;

    OptimizationConfig(Properties file, Properties overrides) {
        this.file = file;
        this.overrides = overrides;
    }

    static OptimizationConfig load(Path configDirectory, Logger logger) {
        Properties settings = new Properties();
        Path path = configDirectory.resolve("delight-optimizations.properties");
        try (InputStream input = Files.newInputStream(path)) {
            byte[] data = input.readNBytes(MAX_CONFIG_BYTES + 1);
            if (data.length > MAX_CONFIG_BYTES) throw new IOException("Config exceeds 8 KiB");
            settings.load(new StringReader(new String(data, StandardCharsets.UTF_8)));
        } catch (NoSuchFileException missing) {
            // Every experiment is off in a new instance.
        } catch (IOException | IllegalArgumentException malformed) {
            settings.clear();
            logger.warn("Could not read Delight Optimizations settings. Using defaults.", malformed);
        }
        return new OptimizationConfig(settings, System.getProperties());
    }

    private boolean flag(String key) {
        return Boolean.parseBoolean(overrides.getProperty(JVM_PREFIX + key,
                file.getProperty(key, "false")).strip());
    }

    boolean enabled(String key) {
        return !flag("disabled") && flag(key);
    }
}
