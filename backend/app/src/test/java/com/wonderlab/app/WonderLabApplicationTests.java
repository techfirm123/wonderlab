
package com.wonderlab.app;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@SpringBootTest
class WonderLabApplicationTests {

    private static final Path TEST_DATA_DIRECTORY = Path.of(
        System.getProperty("java.io.tmpdir"),
        "wonderlab-tests",
        UUID.randomUUID().toString()
    );

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private Flyway flyway;

    @DynamicPropertySource
    static void configureDatabase(DynamicPropertyRegistry registry) {
        registry.add(
            "wonderlab.persistence.sqlite.data-directory",
            () -> TEST_DATA_DIRECTORY.toString()
        );
    }

    @Test
    void applicationContextLoads() {
        assertThat(jdbcTemplate).isNotNull();
    }

    @Test
    void createsDatabaseFile() {
        Path databaseFile = TEST_DATA_DIRECTORY.resolve(
            "wonderlab.sqlite3"
        );

        assertThat(Files.exists(databaseFile)).isTrue();
        assertThat(Files.isRegularFile(databaseFile)).isTrue();
    }

    @Test
    void appliesFlywayMigrations() {
        assertThat(flyway.info().applied()).hasSize(1);

        Integer tableCount = jdbcTemplate.queryForObject(
            """
            SELECT COUNT(*)
            FROM sqlite_master
            WHERE type = 'table'
              AND name = 'app_settings'
            """,
            Integer.class
        );

        assertThat(tableCount).isEqualTo(1);
    }

    @Test
    void enablesSQLiteForeignKeys() {
        Integer foreignKeysEnabled = jdbcTemplate.queryForObject(
            "PRAGMA foreign_keys",
            Integer.class
        );

        assertThat(foreignKeysEnabled).isEqualTo(1);
    }

    @Test
    void enablesWriteAheadLogging() {
        String journalMode = jdbcTemplate.queryForObject(
            "PRAGMA journal_mode",
            String.class
        );

        assertThat(journalMode).isEqualToIgnoringCase("wal");
    }
}
