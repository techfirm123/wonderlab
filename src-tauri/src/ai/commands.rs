use std::{collections::HashMap, sync::Arc};

use tauri::State;

use super::{
    ollama::OllamaProvider,
    provider::{AiModelCapabilities, AiModelDescriptor, AiProvider, ProviderHealth},
};

pub struct AiProviderState {
    providers: HashMap<String, Arc<dyn AiProvider>>,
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
