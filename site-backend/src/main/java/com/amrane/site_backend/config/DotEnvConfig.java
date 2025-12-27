package com.amrane.site_backend.config;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DotEnvConfig {

    static {
        try {
            Dotenv dotenv = Dotenv.configure()
                    .directory("./")           // project root (where .env is)
                    .ignoreIfMissing()         // don't fail if no .env
                    .load();

            // This makes variables available to @Value
            dotenv.entries().forEach(entry ->
                    System.setProperty(entry.getKey(), entry.getValue())
            );

            System.out.println("Successfully loaded .env file");
        } catch (Exception e) {
            System.err.println("Could not load .env: " + e.getMessage());
        }
    }
}