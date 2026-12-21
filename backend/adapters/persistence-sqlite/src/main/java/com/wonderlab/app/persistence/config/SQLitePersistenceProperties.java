
package com.wonderlab.app.persistence.config;

import java.nio.file.Path;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "wonderlab.persistence.sqlite")
public record SQLitePersistenceProperties(
    Path dataDirectory,
    String databaseFilename
) {

    public SQLitePersistenceProperties {
        if (dataDirectory == null) {
            throw new IllegalArgumentException(
                "SQLite data directory must be configured"
            );
        }

        if (databaseFilename == null
            || databaseFilename.isBlank()
            || databaseFilename.contains("/")
            || databaseFilename.contains("\\")
            || Path.of(databaseFilename).isAbsolute()) {
            throw new IllegalArgumentException(
                "SQLite database filename must be a simple filename"
            );
        }
    }
}
