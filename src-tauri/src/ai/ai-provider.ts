import { invoke } from "@tauri-apps/api/core";

export type ProviderConnectionStatus =
  | "connected"
  | "disconnected";

export interface ProviderHealth {
  providerId: string;
  displayName: string;
  isLocal: boolean;
  endpoint: string;
  status: ProviderConnectionStatus;
  version: string | null;
  errorMessage: string | null;
}

export interface AiModelDescriptor {
  name: string;
  modifiedAt: string | null;
  sizeBytes: number;
  digest: string | null;
  format: string | null;
  family: string | null;
  families: string[];
  parameterSize: string | null;
  quantizationLevel: string | null;
}

export interface AiModelCapabilities {
  modelName: string;
  capabilities: string[];
  contextLength: number | null;
  format: string | null;
  family: string | null;
  parameterSize: string | null;
  quantizationLevel: string | null;
}

export async function getLocalAiProviderHealth():
  Promise<ProviderHealth> {
  return invoke<ProviderHealth>(
    "get_local_ai_provider_health",
  );
}

export async function listLocalAiModels():
  Promise<AiModelDescriptor[]> {
  return invoke<AiModelDescriptor[]>(
    "list_local_ai_models",
  );
}

export async function inspectLocalAiModel(
  modelName: string,
): Promise<AiModelCapabilities> {
  return invoke<AiModelCapabilities>(
    "inspect_local_ai_model",
    { modelName },
  );
}

export function getAiProviderErrorMessage(
  error: unknown,
): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}