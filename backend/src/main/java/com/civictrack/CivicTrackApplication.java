package com.civictrack;

import com.civictrack.config.StorageProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(StorageProperties.class)
public class CivicTrackApplication {

    public static void main(String[] args) {
        SpringApplication.run(CivicTrackApplication.class, args);
    }
}
