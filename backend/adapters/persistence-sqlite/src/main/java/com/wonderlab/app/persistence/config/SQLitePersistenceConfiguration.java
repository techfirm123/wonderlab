
package com.wonderlab.app.persistence.config;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import javax.sql.DataSource;

import org.sqlite.SQLiteDataSource;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(SQLitePersistenceProperties.class)
public class SQLitePersistenceConfiguration {

    @Bean
    DataSource wonderLabDataSource(
        SQLitePersistenceProperties properties
    ) throws IOException {

        Path dataDirectory = properties.dataDirectory()
            .toAbsolutePath()
            .normalize();

        Files.createDirectories(dataDirectory);

        Path databaseFile = dataDirectory
            .resolve(properties.databaseFilename())
            .normalize();

        SQLiteDataSource dataSource = new SQLiteDataSource();

        dataSource.setUrl(
            "jdbc:sqlite:"
                + databaseFile
                + "?busy_timeout=5000"
                + "&foreign_keys=on"
                + "&journal_mode=WAL"
                + "&synchronous=NORMAL"
        );

        return dataSource;
    }
}
