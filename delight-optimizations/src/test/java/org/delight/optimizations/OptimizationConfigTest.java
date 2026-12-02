package org.delight.optimizations;

import java.util.Properties;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.slf4j.LoggerFactory;

public final class OptimizationConfigTest {
    public static void main(String[] args) throws IOException {
        Properties file = new Properties();
        Properties jvm = new Properties();
        OptimizationConfig config = new OptimizationConfig(file, jvm);
        assert !config.enabled("sample");
        file.setProperty("sample", " true ");
        assert config.enabled("sample");
        jvm.setProperty("delight.optimizations.sample", "false");
        assert !config.enabled("sample");
        jvm.setProperty("delight.optimizations.sample", "true");
        file.setProperty("disabled", "true");
        assert !config.enabled("sample");
        file.remove("disabled");
        jvm.setProperty("delight.optimizations.disabled", "true");
        assert !config.enabled("sample");

        Path directory = Files.createTempDirectory("delight-optimization-config");
        Path path = directory.resolve("delight-optimizations.properties");
        var logger = LoggerFactory.getLogger(OptimizationConfigTest.class);
        try {
            assert !OptimizationConfig.load(directory, logger).enabled("sample");
            Files.writeString(path, "sample=true\n");
            assert OptimizationConfig.load(directory, logger).enabled("sample");
            Files.writeString(path, "sample=true\nunused=" + "x".repeat(8192));
            assert !OptimizationConfig.load(directory, logger).enabled("sample");
            Files.writeString(path, "sample=true\nunused=" + (char) 92 + "uNOPE");
            assert !OptimizationConfig.load(directory, logger).enabled("sample");
        } finally {
            Files.deleteIfExists(path);
            Files.delete(directory);
        }
    }
}
