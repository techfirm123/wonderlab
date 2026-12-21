
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Archive,
  Check,
  Compass,
  FolderKanban,
  LoaderCircle,
  Plus,
  Save,
  Sparkles,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { apiGet } from "../../lib/api";
import {
  useSpaces,
  type Space,
} from "./SpacesContext";

export default function SpacePage() {
  const { spaceId } = useParams();
  const navigate = useNavigate();

  const {
    createSpace,
    updateSpace,
    archiveSpace,
  } = useSpaces();

  const isNew = spaceId === "new";

  const [space, setSpace] = useState<Space | null>(null);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [archiveDialogOpen, setArchiveDialogOpen] =
    useState(false);

  useEffect(() => {
    if (!spaceId || isNew) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadSpace() {
      setLoading(true);
      setError(null);

      try {
        const response = await apiGet<Space>(
          `/api/v1/spaces/${spaceId}`,
          controller.signal,
        );

        setSpace(response.data);
        setName(response.data.name);
        setDescription(response.data.description);
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load this Space.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadSpace();

    return () => controller.abort();
  }, [spaceId, isNew]);

  async function handleCreate(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSaving(true);
    setError(null);

    try {
      const created = await createSpace({
        name: name.trim(),
        description: description.trim(),
      });

      navigate(`/spaces/${created.id}`, {
        replace: true,
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to create this Space.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!space || saving) return;

    setSaving(true);
    setError(null);

    try {
      const updated = await updateSpace(space.id, {
        name: name.trim(),
        description: description.trim(),
      });

      setSpace(updated);
      setEditing(false);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to update this Space.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive() {
    if (!space || saving) return;

    setSaving(true);
    setError(null);

    try {
      await archiveSpace(space.id);

      setArchiveDialogOpen(false);

      navigate("/discover", {
        replace: true,
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to archive this Space.",
      );

      setSaving(false);
    }
  }

  if (isNew) {
    return (
      <div className="space-page">
        <button
          type="button"
          className="back-link"
          onClick={() => navigate("/discover")}
        >
          <ArrowLeft size={16} />
          Back to Discover
        </button>

        <div className="space-empty-state">
          <span className="space-empty-icon">
            <Plus size={25} />
          </span>

          <span className="content-eyebrow">
            YOUR NEXT ENVIRONMENT
          </span>

          <h1>Create a Space.</h1>

          <p>
            Give an idea, goal or area of interest its own
            environment for conversations, knowledge,
            activities and progress.
          </p>

          <div className="space-feature-list">
            <span>
              <Sparkles size={16} />
              A purpose of its own
            </span>

            <span>
              <FolderKanban size={16} />
              Organised knowledge and artifacts
            </span>

            <span>
              <Compass size={16} />
              An adaptive workspace
            </span>
          </div>
        </div>

        <form
          className="space-form"
          onSubmit={handleCreate}
        >
          <div className="space-form-heading">
            <div>
              <span className="content-eyebrow">
                GET STARTED
              </span>
              <h2>Name your Space</h2>
            </div>
          </div>

          <label className="space-form-field">
            <span>Space name</span>

            <input
              autoFocus
              required
              minLength={1}
              maxLength={80}
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="e.g. AI Research, Career Growth, Personal Learning"
            />

            <small>{name.length}/80 characters</small>
          </label>

          <label className="space-form-field">
            <span>
              Description <em>Optional</em>
            </span>

            <textarea
              maxLength={500}
              rows={3}
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="What would you like to explore or accomplish here?"
            />

            <small>
              {description.length}/500 characters
            </small>
          </label>

          {error && (
            <div className="space-error" role="alert">
              {error}
            </div>
          )}

          <div className="space-form-actions">
            <button
              type="button"
              className="space-secondary-button"
              onClick={() => navigate("/discover")}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="space-primary-button"
              disabled={saving || !name.trim()}
            >
              {saving ? (
                <LoaderCircle
                  size={16}
                  className="spin"
                />
              ) : (
                <Plus size={16} />
              )}
              Create Space
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-page space-loading">
        <LoaderCircle size={22} className="spin" />
        <span>Loading Space…</span>
      </div>
    );
  }

  if (error && !space) {
    return (
      <div className="space-page">
        <div className="space-empty-state">
          <span className="content-eyebrow">
            SPACE UNAVAILABLE
          </span>

          <h1>We couldn't open this Space.</h1>
          <p>{error}</p>

          <button
            className="inline-action"
            type="button"
            onClick={() => navigate("/discover")}
          >
            <ArrowLeft size={15} />
            Return to Discover
          </button>
        </div>
      </div>
    );
  }

  if (!space) return null;

  const archived = space.status === "ARCHIVED";

  return (
    <>
      <div className="space-page">
        <button
          type="button"
          className="back-link"
          onClick={() => navigate("/discover")}
        >
          <ArrowLeft size={16} />
          Back to Discover
        </button>

        <div className="space-detail-heading">
          <span className="large-experience-icon violet">
            <FolderKanban size={25} />
          </span>

          <span className="content-eyebrow">
            YOUR SPACE
          </span>

          <div className="space-title-line">
            <h1>{space.name}</h1>

            <span
              className={`space-status ${
                archived ? "archived" : ""
              }`}
            >
              {space.status}
            </span>
          </div>

          <p>
            {space.description ||
              "A dedicated environment for your ideas, knowledge and ongoing work."}
          </p>
        </div>

        {error && (
          <div className="space-error" role="alert">
            {error}
          </div>
        )}

        {archived ? (
          <div className="coming-soon-panel">
            <Archive size={23} />

            <span className="content-eyebrow">
              ARCHIVED SPACE
            </span>

            <h2>This Space is preserved.</h2>

            <p>
              It is no longer active, but its details remain
              available. Archived Spaces cannot currently
              be modified.
            </p>
          </div>
        ) : (
          <section className="space-form space-detail-panel">
            <div className="space-form-heading">
              <div>
                <span className="content-eyebrow">
                  SPACE DETAILS
                </span>

                <h2>
                  {editing
                    ? "Edit Space"
                    : "About this Space"}
                </h2>
              </div>

              {!editing && (
                <button
                  type="button"
                  className="space-secondary-button"
                  onClick={() => setEditing(true)}
                >
                  Edit details
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleUpdate}>
                <label className="space-form-field">
                  <span>Space name</span>

                  <input
                    required
                    maxLength={80}
                    value={name}
                    onChange={(event) =>
                      setName(event.target.value)
                    }
                  />

                  <small>
                    {name.length}/80 characters
                  </small>
                </label>

                <label className="space-form-field">
                  <span>
                    Description <em>Optional</em>
                  </span>

                  <textarea
                    maxLength={500}
                    rows={4}
                    value={description}
                    onChange={(event) =>
                      setDescription(event.target.value)
                    }
                  />

                  <small>
                    {description.length}/500 characters
                  </small>
                </label>

                <div className="space-form-actions">
                  <button
                    type="button"
                    className="space-secondary-button"
                    onClick={() => {
                      setName(space.name);
                      setDescription(space.description);
                      setEditing(false);
                      setError(null);
                    }}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="space-primary-button"
                    disabled={saving || !name.trim()}
                  >
                    {saving ? (
                      <LoaderCircle
                        size={16}
                        className="spin"
                      />
                    ) : (
                      <Save size={16} />
                    )}
                    Save changes
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p className="space-description">
                  {space.description ||
                    "No description has been added yet."}
                </p>

                <div className="space-metadata">
                  <span>
                    Created{" "}
                    {new Date(
                      space.createdAt,
                    ).toLocaleString()}
                  </span>

                  <span>
                    Updated{" "}
                    {new Date(
                      space.updatedAt,
                    ).toLocaleString()}
                  </span>
                </div>
              </>
            )}
          </section>
        )}

        {!archived && (
          <section className="space-danger-zone">
            <div>
              <strong>Archive this Space</strong>

              <p>
                Remove it from your active Spaces.
                Its data will be preserved.
              </p>
            </div>

            <button
              type="button"
              className="space-archive-button"
              onClick={() =>
                setArchiveDialogOpen(true)
              }
              disabled={saving}
            >
              <Archive size={15} />
              Archive
            </button>
          </section>
        )}

        {saving && (
          <div className="space-saving-indicator">
            <LoaderCircle
              size={14}
              className="spin"
            />
            Saving…
          </div>
        )}

        {!archived && (
          <div className="space-foundation-note">
            <Check size={16} />

            Space persistence is active. Conversations,
            objectives, knowledge and artifacts will be
            added in upcoming milestones.
          </div>
        )}
      </div>

      <ConfirmDialog
        open={archiveDialogOpen}
        title="Archive this Space?"
        description={`"${space.name}" will be removed from your active Spaces. Its data will be preserved, and you can still access this archived Space using its direct link.`}
        confirmLabel="Archive Space"
        cancelLabel="Keep Space"
        busy={saving}
        onConfirm={() => void handleArchive()}
        onCancel={() => setArchiveDialogOpen(false)}
      />
    </>
  );
}
