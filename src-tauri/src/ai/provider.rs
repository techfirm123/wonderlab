use async_trait::async_trait;
use serde::Serialize;

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum ProviderConnectionStatus {
    Connected,
    Disconnected,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProviderHealth {
    pub provider_id: String,
    pub display_name: String,
    pub is_local: bool,
    pub endpoint: String,
    pub status: ProviderConnectionStatus,
    pub version: Option<String>,
    pub error_message: Option<String>,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AiModelDescriptor {
    pub name: String,
    pub modified_at: Option<String>,
    pub size_bytes: u64,
    pub digest: Option<String>,
    pub format: Option<String>,
    pub family: Option<String>,
    pub families: Vec<String>,
    pub parameter_size: Option<String>,
    pub quantization_level: Option<String>,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AiModelCapabilities {
    pub model_name: String,
    pub capabilities: Vec<String>,
    pub context_length: Option<u64>,
    pub format: Option<String>,
    pub family: Option<String>,
    pub parameter_size: Option<String>,
    pub quantization_level: Option<String>,
}

#[async_trait]
pub trait AiProvider: Send + Sync {
    fn provider_id(&self) -> &'static str;

    fn display_name(&self) -> &'static str;

    fn endpoint(&self) -> &'static str;

    fn is_local(&self) -> bool {
        false
    }

    async fn health(&self) -> ProviderHealth;

    async fn list_models(&self) -> Result<Vec<AiModelDescriptor>, String>;

    async fn inspect_model(&self, model_name: &str) -> Result<AiModelCapabilities, String>;
}
