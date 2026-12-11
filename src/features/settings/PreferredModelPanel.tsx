import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import AppIcon from "../../components/ui/AppIcon";

import {
  clearPreferredAiModel,
  getAiPreferences,
  getAiProviderErrorMessage,
  setPreferredAiModel,
  type AiModelDescriptor,
  type AiPreferences,
} from "../ai/ai-provider";

import "./PreferredModelPanel.css";

interface PreferredModelPanelProps {
  models: AiModelDescriptor[];
  connected: boolean;
  inventoryReady: boolean;
}

export default function PreferredModelPanel({
  models,
  connected,
  inventoryReady,
}: PreferredModelPanelProps) {
  const [preferences, setPreferences] =
    useState<AiPreferences | null>(null);

  const [selectedModelName, setSelectedModelName] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState<string | null>(null);

  const initialLoadPromiseRef =
    useRef<Promise<void> | null>(null);

  const loadPreferences = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const currentPreferences =
        await getAiPreferences();

      setPreferences(currentPreferences);

      setSelectedModelName(
        currentPreferences.preferredProviderId === "ollama"
          ? currentPreferences.preferredModelName ?? ""
          : "",
      );
    } catch (cause: unknown) {
      setError(getAiProviderErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Avoid duplicate preference reads during React StrictMode
    // development effect setup and cleanup.
    if (!initialLoadPromiseRef.current) {
      initialLoadPromiseRef.current = loadPreferences();
    }

    void initialLoadPromiseRef.current;
  }, [loadPreferences]);

  const savedProviderId =
    preferences?.preferredProviderId ?? null;

  const savedModelName =
    savedProviderId === "ollama"
      ? preferences?.preferredModelName ?? null
      : null;

  const hasSavedPreference =
    Boolean(savedProviderId && savedModelName);

  const isSavedSelection =
    Boolean(
      selectedModelName &&
      savedProviderId === "ollama" &&
      savedModelName === selectedModelName,
    );

  const savedModelIsInstalled =
    savedModelName !== null &&
    models.some((model) => model.name === savedModelName);

  const savedModelIsUnavailable =
    inventoryReady &&
    savedModelName !== null &&
    !savedModelIsInstalled;

  async function handleSavePreferredModel() {
    if (
      !selectedModelName ||
      !connected ||
      !inventoryReady ||
      saving
    ) {
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const nextPreferences = await setPreferredAiModel(
        "ollama",
        selectedModelName,
      );

      setPreferences(nextPreferences);

      setMessage(
        `${selectedModelName} is now your default local model.`,
      );
    } catch (cause: unknown) {
      setError(getAiProviderErrorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  async function handleClearPreferredModel() {
    if (saving) {
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const nextPreferences =
        await clearPreferredAiModel();

      setPreferences(nextPreferences);
      setSelectedModelName("");

      setMessage("Your default local model has been cleared.");
    } catch (cause: unknown) {
      setError(getAiProviderErrorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="ai-preferred-model-panel">
      <div className="ai-preferred-model-heading">
        <div className="ai-preferred-model-icon">
          <AppIcon name="sparkles" size={19} />
        </div>

        <div>
          <span className="settings-eyebrow">
            MODEL PREFERENCE
          </span>

          <h3>Default local model</h3>

          <p>
            Choose the model WonderLab should use by default
            when an AI experience needs a local model.
          </p>
        </div>
      </div>

      <div className="ai-preferred-model-current">
        <span>Current default</span>

        <strong>
          {loading
            ? "Loading preference..."
            : savedModelName ?? "Not configured"}
        </strong>
      </div>

      <div className="ai-preferred-model-controls">
        <label htmlFor="preferred-ai-model">
          Select an installed model
        </label>

        <select
          id="preferred-ai-model"
          value={selectedModelName}
          onChange={(event) => {
            setSelectedModelName(event.target.value);
            setError(null);
            setMessage(null);
          }}
          disabled={
            loading ||
            saving ||
            !connected ||
            !inventoryReady ||
            models.length === 0
          }
        >
          <option value="">
            Choose a local model
          </option>

          {savedModelName && !savedModelIsInstalled && (
            <option value={savedModelName}>
              Saved selection — {savedModelName}
            </option>
          )}

          {models.map((model) => (
            <option
              value={model.name}
              key={model.name}
            >
              {model.name}
            </option>
          ))}
        </select>

        <div className="ai-preferred-model-actions">
          <button
            type="button"
            className="ai-preferred-model-save"
            onClick={() => void handleSavePreferredModel()}
            disabled={
              loading ||
              saving ||
              !connected ||
              !inventoryReady ||
              models.length === 0 ||
              !selectedModelName ||
              isSavedSelection
            }
          >
            {saving
              ? "Saving..."
              : isSavedSelection
                ? "Default model selected"
                : "Save as default"}
          </button>

          {hasSavedPreference && (
            <button
              type="button"
              className="ai-preferred-model-clear"
              onClick={() => void handleClearPreferredModel()}
              disabled={saving || loading}
            >
              Clear preference
            </button>
          )}
        </div>
      </div>

      {!connected && (
        <p className="ai-preferred-model-hint">
          Start Ollama and refresh the connection to change
          your local model preference.
        </p>
      )}

      {connected && inventoryReady && models.length === 0 && (
        <p className="ai-preferred-model-hint">
          No installed models are available. Install a model
          with Ollama before selecting a default.
        </p>
      )}

      {savedModelIsUnavailable && (
        <p className="ai-preferred-model-warning" role="status">
          Your saved model is no longer in the installed
          inventory. Choose another model or clear the
          preference.
        </p>
      )}

      {error && (
        <p className="ai-preferred-model-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="ai-preferred-model-success" role="status">
          {message}
        </p>
      )}
    </section>
  );
}