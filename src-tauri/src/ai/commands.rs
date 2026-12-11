use std::{
    collections::HashMap,
    sync::Arc,
    time::{SystemTime, UNIX_EPOCH},
};

use serde::Serialize;
use sqlx::{Row, SqlitePool};
use tauri::State;

use crate::database::connection::DatabaseState;

use super::{
    ollama::OllamaProvider,
    provider::{AiModelCapabilities, AiModelDescriptor, AiProvider, ProviderHealth},
};

pub struct AiProviderState {
    providers: HashMap<String, Arc<dyn AiProvider>>,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AiPreferences {
    pub preferred_provider_id: Option<String>,
    pub preferred_model_name: Option<String>,
    pub updated_at_ms: i64,
}

impl AiProviderState {
    pub fn new() -> Result<Self, String> {
        let ollama: Arc<dyn AiProvider> = Arc::new(OllamaProvider::new()?);

        let mut providers: HashMap<String, Arc<dyn AiProvider>> = HashMap::new();

        providers.insert(ollama.provider_id().to_string(), ollama);

        Ok(Self { providers })
    }

    fn provider(&self, provider_id: &str) -> Result<Arc<dyn AiProvider>, String> {
        self.providers
            .get(provider_id)
            .cloned()
            .ok_or_else(|| format!("AI provider '{provider_id}' is not registered."))
    }
}

fn current_time_ms() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| i64::try_from(duration.as_millis()).unwrap_or(i64::MAX))
        .unwrap_or_default()
}

async fn get_ai_preferences_with_pool(pool: &SqlitePool) -> Result<AiPreferences, String> {
    let row = sqlx::query(
        "SELECT
            preferred_provider_id,
            preferred_model_name,
            updated_at_ms
         FROM ai_preferences
         WHERE preference_id = 1",
    )
    .fetch_one(pool)
    .await
    .map_err(|error| format!("Could not read AI preferences: {error}"))?;

    let preferred_provider_id: Option<String> = row
        .try_get("preferred_provider_id")
        .map_err(|error| format!("Could not decode preferred AI provider: {error}"))?;

    let preferred_model_name: Option<String> = row
        .try_get("preferred_model_name")
        .map_err(|error| format!("Could not decode preferred AI model: {error}"))?;

    let updated_at_ms: i64 = row
        .try_get("updated_at_ms")
        .map_err(|error| format!("Could not decode AI preference timestamp: {error}"))?;

    Ok(AiPreferences {
        preferred_provider_id,
        preferred_model_name,
        updated_at_ms,
    })
}

async fn persist_preferred_ai_model_with_pool(
    pool: &SqlitePool,
    provider_id: &str,
    model_name: &str,
) -> Result<AiPreferences, String> {
    let result = sqlx::query(
        "UPDATE ai_preferences
         SET preferred_provider_id = ?,
             preferred_model_name = ?,
             updated_at_ms = ?
         WHERE preference_id = 1",
    )
    .bind(provider_id)
    .bind(model_name)
    .bind(current_time_ms())
    .execute(pool)
    .await
    .map_err(|error| format!("Could not save the preferred AI model: {error}"))?;

    if result.rows_affected() != 1 {
        return Err("The AI preference record could not be found.".to_string());
    }

    get_ai_preferences_with_pool(pool).await
}

async fn clear_preferred_ai_model_with_pool(pool: &SqlitePool) -> Result<AiPreferences, String> {
    let result = sqlx::query(
        "UPDATE ai_preferences
         SET preferred_provider_id = NULL,
             preferred_model_name = NULL,
             updated_at_ms = ?
         WHERE preference_id = 1",
    )
    .bind(current_time_ms())
    .execute(pool)
    .await
    .map_err(|error| format!("Could not clear the preferred AI model: {error}"))?;

    if result.rows_affected() != 1 {
        return Err("The AI preference record could not be found.".to_string());
    }

    get_ai_preferences_with_pool(pool).await
}

#[tauri::command]
pub async fn get_local_ai_provider_health(
    state: State<'_, AiProviderState>,
) -> Result<ProviderHealth, String> {
    let provider = state.provider("ollama")?;

    Ok(provider.health().await)
}

#[tauri::command]
pub async fn list_local_ai_models(
    state: State<'_, AiProviderState>,
) -> Result<Vec<AiModelDescriptor>, String> {
    let provider = state.provider("ollama")?;

    provider.list_models().await
}

#[tauri::command]
pub async fn inspect_local_ai_model(
    model_name: String,
    state: State<'_, AiProviderState>,
) -> Result<AiModelCapabilities, String> {
    let provider = state.provider("ollama")?;

    provider.inspect_model(&model_name).await
}

#[tauri::command]
pub async fn get_ai_preferences(
    database: State<'_, DatabaseState>,
) -> Result<AiPreferences, String> {
    get_ai_preferences_with_pool(database.pool()).await
}

#[tauri::command]
pub async fn set_preferred_ai_model(
    provider_id: String,
    model_name: String,
    providers: State<'_, AiProviderState>,
    database: State<'_, DatabaseState>,
) -> Result<AiPreferences, String> {
    if provider_id.trim().is_empty() {
        return Err("An AI provider must be selected.".to_string());
    }

    if model_name.trim().is_empty() {
        return Err("An AI model must be selected.".to_string());
    }

    let provider = providers.provider(&provider_id)?;

    // Never persist a model name based only on frontend input.
    // Confirm that the provider currently reports the model as installed.
    let installed_models = provider.list_models().await?;

    let model_is_installed = installed_models
        .iter()
        .any(|model| model.name == model_name);

    if !model_is_installed {
        return Err(format!(
            "Model '{model_name}' is not currently installed with provider '{provider_id}'."
        ));
    }

    persist_preferred_ai_model_with_pool(database.pool(), &provider_id, &model_name).await
}

#[tauri::command]
pub async fn clear_preferred_ai_model(
    database: State<'_, DatabaseState>,
) -> Result<AiPreferences, String> {
    clear_preferred_ai_model_with_pool(database.pool()).await
}

#[cfg(test)]
mod tests {
    use super::*;

    use crate::database::connection::initialize_database;

    use std::{fs, path::PathBuf};

    fn test_database_path(test_name: &str) -> (PathBuf, PathBuf) {
        let timestamp = current_time_ms();

        let directory = std::env::temp_dir().join(format!(
            "wonderlab-ai-preferences-{test_name}-{}-{timestamp}",
            std::process::id()
        ));

        let database_path = directory.join("wonderlab.sqlite3");

        (directory, database_path)
    }

    #[test]
    fn preferred_model_persists_across_database_reopen_and_can_be_cleared() {
        tauri::async_runtime::block_on(async {
            let (directory, database_path) = test_database_path("persistent-selection");

            let database = initialize_database(&database_path)
                .await
                .expect("Test database should initialize.");

            let pool = database.pool().clone();
            drop(database);

            let initial_preferences = get_ai_preferences_with_pool(&pool)
                .await
                .expect("Initial AI preferences should be available.");

            assert_eq!(initial_preferences.preferred_provider_id, None);
            assert_eq!(initial_preferences.preferred_model_name, None);

            let saved_preferences =
                persist_preferred_ai_model_with_pool(&pool, "ollama", "qwen3.5:9b")
                    .await
                    .expect("Preferred model should be saved.");

            assert_eq!(
                saved_preferences.preferred_provider_id.as_deref(),
                Some("ollama")
            );

            assert_eq!(
                saved_preferences.preferred_model_name.as_deref(),
                Some("qwen3.5:9b")
            );

            assert!(saved_preferences.updated_at_ms > 0);

            pool.close().await;

            // Preferences must survive closing and reopening the database.
            let reopened_database = initialize_database(&database_path)
                .await
                .expect("Database should reopen.");

            let reopened_pool = reopened_database.pool().clone();
            drop(reopened_database);

            let restored_preferences = get_ai_preferences_with_pool(&reopened_pool)
                .await
                .expect("Saved preferences should be restored.");

            assert_eq!(
                restored_preferences.preferred_provider_id.as_deref(),
                Some("ollama")
            );

            assert_eq!(
                restored_preferences.preferred_model_name.as_deref(),
                Some("qwen3.5:9b")
            );

            let cleared_preferences = clear_preferred_ai_model_with_pool(&reopened_pool)
                .await
                .expect("Preferred model should be cleared.");

            assert_eq!(cleared_preferences.preferred_provider_id, None);
            assert_eq!(cleared_preferences.preferred_model_name, None);

            reopened_pool.close().await;

            let _ = fs::remove_dir_all(&directory);
        });
    }
}
