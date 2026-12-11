use std::{collections::HashMap, time::Duration};

use async_trait::async_trait;
use reqwest::{Client, Response, redirect::Policy};
use serde::{Deserialize, Serialize, de::DeserializeOwned};
use serde_json::Value;

use super::provider::{
    AiModelCapabilities, AiModelDescriptor, AiProvider, ProviderConnectionStatus, ProviderHealth,
};

const OLLAMA_BASE_URL: &str = "http://127.0.0.1:11434";

const CONNECT_TIMEOUT_SECONDS: u64 = 3;
const REQUEST_TIMEOUT_SECONDS: u64 = 10;

pub struct OllamaProvider {
    client: Client,
}

impl OllamaProvider {
    pub fn new() -> Result<Self, String> {
        let client = Client::builder()
            .connect_timeout(Duration::from_secs(CONNECT_TIMEOUT_SECONDS))
            .timeout(Duration::from_secs(REQUEST_TIMEOUT_SECONDS))
            .redirect(Policy::none())
            .build()
            .map_err(|error| format!("Could not initialize the Ollama HTTP client: {error}"))?;

        Ok(Self { client })
    }

    fn url(&self, path: &str) -> String {
        format!("{OLLAMA_BASE_URL}{path}")
    }

    fn network_error(&self, path: &str, error: reqwest::Error) -> String {
        format!(
            "Could not reach the local Ollama service at {OLLAMA_BASE_URL}{path}. \
             Make sure Ollama is running. Details: {error}"
        )
    }

    async fn decode_json<T: DeserializeOwned>(
        &self,
        response: Response,
        path: &str,
    ) -> Result<T, String> {
        let status = response.status();

        if !status.is_success() {
            let body = response.text().await.unwrap_or_default();

            let detail = body.chars().take(240).collect::<String>();

            return Err(if detail.trim().is_empty() {
                format!("Ollama returned HTTP {status} for {path}.")
            } else {
                format!("Ollama returned HTTP {status} for {path}: {detail}")
            });
        }

        response
            .json::<T>()
            .await
            .map_err(|error| format!("Ollama returned an invalid response for {path}: {error}"))
    }

    async fn get_json<T: DeserializeOwned>(&self, path: &str) -> Result<T, String> {
        let response = self
            .client
            .get(self.url(path))
            .send()
            .await
            .map_err(|error| self.network_error(path, error))?;

        self.decode_json(response, path).await
    }

    async fn post_json<B: Serialize + Sync, T: DeserializeOwned>(
        &self,
        path: &str,
        body: &B,
    ) -> Result<T, String> {
        let response = self
            .client
            .post(self.url(path))
            .json(body)
            .send()
            .await
            .map_err(|error| self.network_error(path, error))?;

        self.decode_json(response, path).await
    }
}

#[derive(Debug, Deserialize)]
struct OllamaVersionResponse {
    version: String,
}

#[derive(Debug, Deserialize)]
struct OllamaTagsResponse {
    #[serde(default)]
    models: Vec<OllamaModelRecord>,
}

#[derive(Debug, Deserialize)]
struct OllamaModelRecord {
    name: String,

    #[serde(default)]
    modified_at: Option<String>,

    #[serde(default)]
    size: Option<u64>,

    #[serde(default)]
    digest: Option<String>,

    #[serde(default)]
    details: Option<OllamaModelDetails>,
}

#[derive(Clone, Debug, Default, Deserialize)]
struct OllamaModelDetails {
    #[serde(default)]
    format: Option<String>,

    #[serde(default)]
    family: Option<String>,

    #[serde(default)]
    families: Option<Vec<String>>,

    #[serde(default)]
    parameter_size: Option<String>,

    #[serde(default)]
    quantization_level: Option<String>,
}

#[derive(Debug, Serialize)]
struct OllamaShowRequest<'a> {
    model: &'a str,
    verbose: bool,
}

#[derive(Debug, Deserialize)]
struct OllamaShowResponse {
    #[serde(default)]
    details: Option<OllamaModelDetails>,

    #[serde(default)]
    capabilities: Vec<String>,

    #[serde(default)]
    model_info: HashMap<String, Value>,
}

fn map_model_records(records: Vec<OllamaModelRecord>) -> Vec<AiModelDescriptor> {
    let mut models: Vec<AiModelDescriptor> = records
        .into_iter()
        .map(|record| {
            let details = record.details.unwrap_or_default();

            AiModelDescriptor {
                name: record.name,
                modified_at: record.modified_at,
                size_bytes: record.size.unwrap_or_default(),
                digest: record.digest,
                format: details.format,
                family: details.family,
                families: details.families.unwrap_or_default(),
                parameter_size: details.parameter_size,
                quantization_level: details.quantization_level,
            }
        })
        .collect();

    // Clippy-compliant case-insensitive sorting.
    models.sort_by_key(|model| model.name.to_lowercase());

    models
}

fn extract_context_length(model_info: &HashMap<String, Value>) -> Option<u64> {
    model_info
        .iter()
        .find(|(key, _)| key.as_str() == "context_length" || key.ends_with(".context_length"))
        .and_then(|(_, value)| {
            value
                .as_u64()
                .or_else(|| value.as_i64().and_then(|number| u64::try_from(number).ok()))
        })
}

fn map_model_capabilities(model_name: &str, response: OllamaShowResponse) -> AiModelCapabilities {
    let details = response.details.unwrap_or_default();

    AiModelCapabilities {
        model_name: model_name.to_string(),
        capabilities: response.capabilities,
        context_length: extract_context_length(&response.model_info),
        format: details.format,
        family: details.family,
        parameter_size: details.parameter_size,
        quantization_level: details.quantization_level,
    }
}

#[async_trait]
impl AiProvider for OllamaProvider {
    fn provider_id(&self) -> &'static str {
        "ollama"
    }

    fn display_name(&self) -> &'static str {
        "Ollama"
    }

    fn endpoint(&self) -> &'static str {
        OLLAMA_BASE_URL
    }

    fn is_local(&self) -> bool {
        true
    }

    async fn health(&self) -> ProviderHealth {
        match self.get_json::<OllamaVersionResponse>("/api/version").await {
            Ok(response) => ProviderHealth {
                provider_id: self.provider_id().to_string(),
                display_name: self.display_name().to_string(),
                is_local: self.is_local(),
                endpoint: self.endpoint().to_string(),
                status: ProviderConnectionStatus::Connected,
                version: Some(response.version),
                error_message: None,
            },

            Err(error) => ProviderHealth {
                provider_id: self.provider_id().to_string(),
                display_name: self.display_name().to_string(),
                is_local: self.is_local(),
                endpoint: self.endpoint().to_string(),
                status: ProviderConnectionStatus::Disconnected,
                version: None,
                error_message: Some(error),
            },
        }
    }

    async fn list_models(&self) -> Result<Vec<AiModelDescriptor>, String> {
        let response = self.get_json::<OllamaTagsResponse>("/api/tags").await?;

        Ok(map_model_records(response.models))
    }

    async fn inspect_model(&self, model_name: &str) -> Result<AiModelCapabilities, String> {
        let response = self
            .post_json::<OllamaShowRequest<'_>, OllamaShowResponse>(
                "/api/show",
                &OllamaShowRequest {
                    model: model_name,
                    verbose: false,
                },
            )
            .await?;

        Ok(map_model_capabilities(model_name, response))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn maps_local_model_inventory() {
        let response: OllamaTagsResponse = serde_json::from_str(
            r#"
                {
                    "models": [
                        {
                            "name": "qwen3:14b",
                            "modified_at": "2026-12-11T10:00:00Z",
                            "size": 9300000000,
                            "digest": "abc123",
                            "details": {
                                "format": "gguf",
                                "family": "qwen3",
                                "families": ["qwen3"],
                                "parameter_size": "14B",
                                "quantization_level": "Q4_K_M"
                            }
                        }
                    ]
                }
                "#,
        )
        .expect("Ollama model list should deserialize.");

        let models = map_model_records(response.models);

        assert_eq!(models.len(), 1);

        let model = &models[0];

        assert_eq!(model.name, "qwen3:14b");
        assert_eq!(model.size_bytes, 9_300_000_000);
        assert_eq!(model.family.as_deref(), Some("qwen3"));
        assert_eq!(model.parameter_size.as_deref(), Some("14B"));
        assert_eq!(model.quantization_level.as_deref(), Some("Q4_K_M"));
    }

    #[test]
    fn sorts_models_case_insensitively() {
        let response: OllamaTagsResponse = serde_json::from_str(
            r#"
                {
                    "models": [
                        { "name": "z-model:latest" },
                        { "name": "A-model:latest" },
                        { "name": "m-model:latest" }
                    ]
                }
                "#,
        )
        .expect("Ollama model list should deserialize.");

        let models = map_model_records(response.models);

        let names: Vec<&str> = models.iter().map(|model| model.name.as_str()).collect();

        assert_eq!(
            names,
            vec!["A-model:latest", "m-model:latest", "z-model:latest"]
        );
    }

    #[test]
    fn maps_model_capabilities_and_context_length() {
        let response: OllamaShowResponse = serde_json::from_str(
            r#"
                {
                    "capabilities": [
                        "completion",
                        "vision",
                        "tools"
                    ],
                    "details": {
                        "format": "gguf",
                        "family": "llama",
                        "parameter_size": "8B",
                        "quantization_level": "Q4_K_M"
                    },
                    "model_info": {
                        "llama.context_length": 32768
                    }
                }
                "#,
        )
        .expect("Ollama model details should deserialize.");

        let result = map_model_capabilities("llama3:latest", response);

        assert_eq!(result.model_name, "llama3:latest");
        assert_eq!(result.capabilities, vec!["completion", "vision", "tools"]);
        assert_eq!(result.context_length, Some(32768));
        assert_eq!(result.family.as_deref(), Some("llama"));
        assert_eq!(result.parameter_size.as_deref(), Some("8B"));
    }

    #[test]
    fn context_length_is_optional() {
        let model_info = HashMap::new();

        assert_eq!(extract_context_length(&model_info), None);
    }
}
