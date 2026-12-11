use std::{fs, path::Path, time::Duration};

use serde::Serialize;
use sqlx::{
    migrate::Migrator,
    sqlite::{
        SqliteConnectOptions, SqliteJournalMode, SqlitePool, SqlitePoolOptions, SqliteSynchronous,
    },
};
use tauri::State;

static MIGRATOR: Migrator = sqlx::migrate!("./migrations");

const MAX_CONNECTIONS: u32 = 5;
const MIN_CONNECTIONS: u32 = 1;
const BUSY_TIMEOUT_SECONDS: u64 = 5;

#[derive(Clone)]
pub struct DatabaseState {
    pool: SqlitePool,
}

impl DatabaseState {
    pub fn pool(&self) -> &SqlitePool {
        &self.pool
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DatabaseHealth {
    pub status: String,
    pub engine: String,
    pub schema_version: i64,
    pub journal_mode: String,
    pub foreign_keys_enabled: bool,
}

/// Opens the application database and applies all pending migrations.
///
/// The parent directory is created automatically. The connection pool
/// is returned only after migrations complete successfully.
pub async fn initialize_database(database_path: &Path) -> Result<DatabaseState, String> {
    let database_directory = database_path
        .parent()
        .ok_or_else(|| "The database path does not have a parent directory.".to_string())?;

    fs::create_dir_all(database_directory)
        .map_err(|error| format!("Could not create the application data directory: {error}"))?;

    let options = SqliteConnectOptions::new()
        .filename(database_path)
        .create_if_missing(true)
        .foreign_keys(true)
        .journal_mode(SqliteJournalMode::Wal)
        .synchronous(SqliteSynchronous::Normal)
        .busy_timeout(Duration::from_secs(BUSY_TIMEOUT_SECONDS));

    let pool = SqlitePoolOptions::new()
        .min_connections(MIN_CONNECTIONS)
        .max_connections(MAX_CONNECTIONS)
        .acquire_timeout(Duration::from_secs(10))
        .connect_with(options)
        .await
        .map_err(|error| format!("Could not open the WonderLab database: {error}"))?;

    if let Err(error) = MIGRATOR.run(&pool).await {
        pool.close().await;

        return Err(format!(
            "Could not apply WonderLab database migrations: {error}"
        ));
    }

    Ok(DatabaseState { pool })
}

/// Returns a small diagnostic snapshot of the active database.
///
/// This command deliberately exposes no filesystem paths or database
/// contents to the frontend.
#[tauri::command]
pub async fn get_database_health(
    state: State<'_, DatabaseState>,
) -> Result<DatabaseHealth, String> {
    let schema_version: i64 =
        sqlx::query_scalar("SELECT COALESCE(MAX(version), 0) FROM _sqlx_migrations")
            .fetch_one(state.pool())
            .await
            .map_err(|error| format!("Could not read database schema version: {error}"))?;

    let journal_mode: String = sqlx::query_scalar("PRAGMA journal_mode")
        .fetch_one(state.pool())
        .await
        .map_err(|error| format!("Could not read SQLite journal mode: {error}"))?;

    let foreign_keys_value: i64 = sqlx::query_scalar("PRAGMA foreign_keys")
        .fetch_one(state.pool())
        .await
        .map_err(|error| format!("Could not read SQLite foreign-key setting: {error}"))?;

    Ok(DatabaseHealth {
        status: "ready".to_string(),
        engine: "SQLite".to_string(),
        schema_version,
        journal_mode: journal_mode.to_ascii_lowercase(),
        foreign_keys_enabled: foreign_keys_value == 1,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    use std::time::{SystemTime, UNIX_EPOCH};

    #[test]
    fn database_initializes_migrates_and_reopens() {
        let timestamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .expect("System clock should be after UNIX epoch")
            .as_nanos();

        let test_directory = std::env::temp_dir().join(format!(
            "wonderlab-database-test-{}-{timestamp}",
            std::process::id()
        ));

        let database_path = test_directory.join("wonderlab.sqlite3");

        let result = tauri::async_runtime::block_on(async {
            let first = initialize_database(&database_path).await?;

            let table_count: i64 = sqlx::query_scalar(
                "SELECT COUNT(*) \
                 FROM sqlite_master \
                 WHERE type = 'table' \
                 AND name IN (\
                    'experience_sessions', \
                    'experience_events', \
                    'ai_preferences'\
                 )",
            )
            .fetch_one(first.pool())
            .await
            .map_err(|error| error.to_string())?;

            assert_eq!(
                table_count, 3,
                "Experience persistence and AI preference tables should exist."
            );

            let migration_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM _sqlx_migrations")
                .fetch_one(first.pool())
                .await
                .map_err(|error| error.to_string())?;

            assert_eq!(
                migration_count, 2,
                "Both database migrations should be recorded."
            );

            let journal_mode: String = sqlx::query_scalar("PRAGMA journal_mode")
                .fetch_one(first.pool())
                .await
                .map_err(|error| error.to_string())?;

            assert_eq!(
                journal_mode.to_ascii_lowercase(),
                "wal",
                "The database should use WAL mode."
            );

            let foreign_keys_enabled: i64 = sqlx::query_scalar("PRAGMA foreign_keys")
                .fetch_one(first.pool())
                .await
                .map_err(|error| error.to_string())?;

            assert_eq!(
                foreign_keys_enabled, 1,
                "Foreign-key enforcement should be enabled."
            );

            first.pool.close().await;

            // Reopening must not apply the same migrations again.
            let reopened = initialize_database(&database_path).await?;

            let reopened_migration_count: i64 =
                sqlx::query_scalar("SELECT COUNT(*) FROM _sqlx_migrations")
                    .fetch_one(reopened.pool())
                    .await
                    .map_err(|error| error.to_string())?;

            assert_eq!(
                reopened_migration_count, 2,
                "Reopening should not duplicate migrations."
            );

            reopened.pool.close().await;

            Ok::<(), String>(())
        });

        let _ = fs::remove_dir_all(&test_directory);

        result.expect("Database initialization and migration validation should pass.");
    }
}
