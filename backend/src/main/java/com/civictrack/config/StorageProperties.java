package com.civictrack.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "civictrack.storage")
public record StorageProperties(
        String uploadDir,
        long maxFileSizeBytes
) {
}
