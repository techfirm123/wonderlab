import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import AppIcon from "../../components/ui/AppIcon";

import {
  getLocalAiProviderHealth,
  listLocalAiModels,
  inspectLocalAiModel,
  getAiProviderErrorMessage,
  type ProviderHealth,
  type AiModelDescriptor,
  type AiModelCapabilities,
} from "../ai/ai-provider";

import PreferredModelPanel from "./PreferredModelPanel";

import "./SettingsPage.css";

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "Size unavailable";
  }

  const units = ["B", "KB", "MB", "GB", "TB"];

  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  const fractionDigits = unitIndex >= 2 ? 1 : 0;

  return `${value.toFixed(fractionDigits)} ${units[unitIndex]}`;
}

function formatModelMetadata(
  value: string | null,
  fallback = "Not reported",
): string {
  return value?.trim() || fallback;
}

function ProviderConnectionIndicator({
  health,
}: {
  health: ProviderHealth | null;
}) {
  if (!health) {
    return (
      <span className="ai-provider-status ai-provider-status--checking">
        <span className="ai-provider-status-dot" />
        Checking connection
      </span>
    );
  }

  const connected = health.status === "connected";

  return (
    <span
      className={[
        "ai-provider-status",
        connected
          ? "ai-provider-status--connected"
          : "ai-provider-status--disconnected",
      ].join(" ")}
    >
      <span className="ai-provider-status-dot" />

      {connected ? "Connected" : "Unavailable"}
    </span>
  );
}

function ModelCapabilitiesPanel({
  details,
  loading,
  error,
}: {
  details: AiModelCapabilities | null;
  loading: boolean;
  error: string | null;
}) {
  if (loading) {
    return (
      <div className="ai-model-capability-state">
        <span className="ai-loading-indicator" />
        Inspecting model capabilities...
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="ai-model-capability-error"
        role="alert"
      >
        {error}
      </div>
    );
  }

  if (!details) {
    return null;
  }

  return (
    <div className="ai-model-capabilities">
      <div className="ai-model-capability-heading">
        <AppIcon name="sparkles" size={16} />
        <strong>Reported capabilities</strong>
      </div>

      {details.capabilities.length > 0 ? (
        <div className="ai-capability-list">
          {details.capabilities.map((capability) => (
            <span
              className="ai-capability-chip"
              key={capability}
            >
              {capability}
            </span>
          ))}
        </div>
      ) : (
        <p className="ai-model-capability-muted">
          Ollama did not report any capabilities for this model.
        </p>
      )}

      <div className="ai-model-detail-grid">
        <div>
          <span>Context length</span>
          <strong>
            {details.contextLength
              ? details.contextLength.toLocaleString("en-US")
              : "Not reported"}
          </strong>
        </div>

        <div>
          <span>Architecture family</span>
          <strong>
            {formatModelMetadata(details.family)}
          </strong>
        </div>

        <div>
          <span>Parameter size</span>
          <strong>
            {formatModelMetadata(details.parameterSize)}
          </strong>
        </div>

        <div>
          <span>Quantization</span>
          <strong>
            {formatModelMetadata(details.quantizationLevel)}
          </strong>
        </div>

        <div>
          <span>Model format</span>
          <strong>
            {formatModelMetadata(details.format)}
          </strong>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [health, setHealth] =
    useState<ProviderHealth | null>(null);

  const [models, setModels] =
    useState<AiModelDescriptor[]>([]);

  const [refreshing, setRefreshing] =
    useState(true);

  const [providerError, setProviderError] =
    useState<string | null>(null);

  const [modelListError, setModelListError] =
    useState<string | null>(null);

  const [expandedModel, setExpandedModel] =
    useState<string | null>(null);

  const [modelDetails, setModelDetails] =
    useState<Record<string, AiModelCapabilities>>({});

  const [inspectingModel, setInspectingModel] =
    useState<string | null>(null);

  const [modelDetailsError, setModelDetailsError] =
    useState<string | null>(null);

  const initialLoadPromiseRef =
    useRef<Promise<void> | null>(null);

  const refreshProvider = useCallback(async () => {
    setRefreshing(true);
    setProviderError(null);
    setModelListError(null);

    try {
      const nextHealth =
        await getLocalAiProviderHealth();

      setHealth(nextHealth);

      if (nextHealth.status !== "connected") {
        setModels([]);
        setExpandedModel(null);
        return;
      }

      try {
        const localModels =
          await listLocalAiModels();

        setModels(localModels);
      } catch (cause: unknown) {
        setModels([]);
        setModelListError(
          getAiProviderErrorMessage(cause),
        );
      }
    } catch (cause: unknown) {
      setHealth(null);
      setModels([]);
      setProviderError(
        getAiProviderErrorMessage(cause),
      );
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Reuse the same initial request during React StrictMode's
    // development-only effect setup/cleanup cycle.
    if (!initialLoadPromiseRef.current) {
      initialLoadPromiseRef.current = refreshProvider();
    }

    void initialLoadPromiseRef.current;
  }, [refreshProvider]);

  async function handleInspectModel(modelName: string) {
    if (inspectingModel) {
      return;
    }

    if (expandedModel === modelName) {
      setExpandedModel(null);
      setModelDetailsError(null);
      return;
    }

    setExpandedModel(modelName);
    setModelDetailsError(null);

    const cachedDetails = modelDetails[modelName];

    if (cachedDetails) {
      return;
    }

    setInspectingModel(modelName);

    try {
      const details =
        await inspectLocalAiModel(modelName);

      setModelDetails((current) => ({
        ...current,
        [modelName]: details,
      }));
    } catch (cause: unknown) {
      setModelDetailsError(
        getAiProviderErrorMessage(cause),
      );
    } finally {
      setInspectingModel(null);
    }
  }

  const connected =
    health?.status === "connected";

  const inventoryReady =
    Boolean(connected && !refreshing && !modelListError);

  return (
    <div className="settings-page">
      <header className="settings-page-heading">
        <span className="settings-eyebrow">
          PREFERENCES / INTELLIGENCE
        </span>

        <h2>Local AI providers</h2>

        <p>
          Connect WonderLab to local AI engines and discover
          the models available on this device.
        </p>
      </header>

      <section className="ai-provider-panel">
        <div className="ai-provider-panel-heading">
          <div className="ai-provider-brand">
            <div className="ai-provider-icon">
              <AppIcon name="bot" size={25} />
            </div>

            <div>
              <span className="settings-eyebrow">
                LOCAL INFERENCE PROVIDER
              </span>

              <h3>Ollama</h3>

              <p>
                Run AI models locally on your device.
              </p>
            </div>
          </div>

          <ProviderConnectionIndicator health={health} />
        </div>

        <div className="ai-provider-details">
          <div>
            <span>Connection endpoint</span>

            <strong>
              {health?.endpoint ?? "127.0.0.1:11434"}
            </strong>
          </div>

          <div>
            <span>Ollama version</span>

            <strong>
              {health?.version ?? "Not detected"}
            </strong>
          </div>

          <div>
            <span>Installed models</span>

            <strong>
              {connected
                ? models.length.toString()
                : "—"}
            </strong>
          </div>
        </div>

        <div className="ai-provider-actions">
          <button
            type="button"
            className="ai-provider-refresh"
            onClick={() => void refreshProvider()}
            disabled={refreshing}
          >
            <AppIcon
              name="orbit"
              size={15}
            />

            {refreshing
              ? "Checking..."
              : "Refresh connection"}
          </button>

          <span
            className={[
              "ai-provider-local-note",
              connected
                ? "ai-provider-local-note--connected"
                : "ai-provider-local-note--idle",
            ].join(" ")}
          >
            <span />
            {connected ? "LOCAL CONNECTION" : "LOCAL ENDPOINT"}
          </span>
        </div>

        {providerError && (
          <div
            className="ai-provider-error"
            role="alert"
          >
            {providerError}
          </div>
        )}

        {!refreshing &&
          health?.status === "disconnected" && (
            <div className="ai-provider-guidance">
              <strong>Ollama is not reachable.</strong>

              <p>
                Make sure Ollama is installed and running
                on this device, then refresh the connection.
              </p>

              <p>
                The default local service endpoint is
                {" "}
                <code>http://127.0.0.1:11434</code>.
              </p>
            </div>
          )}
      </section>

      <PreferredModelPanel
        models={models}
        connected={connected}
        inventoryReady={inventoryReady}
      />

      <section className="ai-model-library">
        <div className="ai-model-library-heading">
          <div>
            <span className="settings-eyebrow">
              LOCAL MODEL INVENTORY
            </span>

            <h3>Installed models</h3>

            <p>
              Models available in your local Ollama library.
            </p>
          </div>

          {connected && (
            <span className="ai-model-count">
              {models.length}{" "}
              {models.length === 1 ? "MODEL" : "MODELS"}
            </span>
          )}
        </div>

        {refreshing ? (
          <div className="ai-provider-empty-state">
            <span className="ai-loading-indicator" />

            <strong>Discovering local models...</strong>

            <p>
              Checking the Ollama model library.
            </p>
          </div>
        ) : !connected ? (
          <div className="ai-provider-empty-state">
            <AppIcon name="bot" size={30} />

            <strong>Connect Ollama to discover models.</strong>

            <p>
              Installed models will appear here when the
              local provider is available.
            </p>
          </div>
        ) : modelListError ? (
          <div
            className="ai-provider-empty-state ai-provider-empty-state--error"
            role="alert"
          >
            <AppIcon name="database" size={28} />

            <strong>Could not load the model inventory.</strong>

            <p>{modelListError}</p>

            <button
              type="button"
              onClick={() => void refreshProvider()}
            >
              Try again
            </button>
          </div>
        ) : models.length === 0 ? (
          <div className="ai-provider-empty-state">
            <AppIcon name="database" size={30} />

            <strong>No local models found.</strong>

            <p>
              Install a model using Ollama, then refresh
              this page to discover it.
            </p>

            <code>ollama pull model-name</code>
          </div>
        ) : (
          <div className="ai-model-grid">
            {models.map((model) => {
              const expanded =
                expandedModel === model.name;

              const details =
                modelDetails[model.name] ?? null;

              const inspecting =
                inspectingModel === model.name;

              return (
                <article
                  className={[
                    "ai-model-card",
                    expanded
                      ? "ai-model-card--expanded"
                      : "",
                  ].join(" ")}
                  key={model.name}
                >
                  <div className="ai-model-card-heading">
                    <div className="ai-model-icon">
                      <AppIcon name="layers" size={19} />
                    </div>

                    <span className="ai-model-local-label">
                      LOCAL
                    </span>
                  </div>

                  <h4>{model.name}</h4>

                  <p className="ai-model-family">
                    {formatModelMetadata(model.family, "Unknown family")}
                  </p>

                  <div className="ai-model-meta">
                    <div>
                      <span>Parameters</span>

                      <strong>
                        {formatModelMetadata(model.parameterSize)}
                      </strong>
                    </div>

                    <div>
                      <span>Quantization</span>

                      <strong>
                        {formatModelMetadata(model.quantizationLevel)}
                      </strong>
                    </div>

                    <div>
                      <span>File size</span>

                      <strong>
                        {formatBytes(model.sizeBytes)}
                      </strong>
                    </div>

                    <div>
                      <span>Format</span>

                      <strong>
                        {formatModelMetadata(model.format)}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="ai-model-inspect-button"
                    onClick={() =>
                      void handleInspectModel(model.name)
                    }
                    disabled={
                      inspectingModel !== null &&
                      !inspecting
                    }
                    aria-expanded={expanded}
                  >
                    {inspecting
                      ? "Inspecting..."
                      : expanded
                        ? "Hide capabilities"
                        : "Inspect capabilities"}

                    <AppIcon
                      name="arrow-right"
                      size={15}
                    />
                  </button>

                  {expanded && (
                    <ModelCapabilitiesPanel
                      details={details}
                      loading={inspecting}
                      error={modelDetailsError}
                    />
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="ai-provider-privacy">
        <div className="ai-provider-privacy-icon">
          <AppIcon name="database" size={19} />
        </div>

        <div>
          <strong>Local-first inference boundary</strong>

          <p>
            This provider integration communicates only with
            Ollama on the local loopback interface. No cloud
            provider, remote inference endpoint or automatic
            cloud fallback is configured.
          </p>

          <p>
            This stage supports provider diagnostics, model
            discovery and local preference storage. It does
            not send prompts or generate model responses.
          </p>
        </div>
      </section>
    </div>
  );
}