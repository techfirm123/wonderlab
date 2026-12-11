import {
  useEffect,
  useRef,
  useState,
} from "react";

import AppIcon from "../../components/ui/AppIcon";
import ExperienceArtwork from "../catalogue/ExperienceArtwork";

import type {
  ExperienceSummary,
} from "../catalogue/experience.types";

import {
  getLatestDemoRun,
  listRegisteredExperiences,
  resumeDemoRun,
  startDemoRun,
  getErrorMessage,
  type DemoRunView,
} from "./runtime/experience-runtime";

import "./ExperiencePreviewDialog.css";

interface ExperiencePreviewDialogProps {
  experience: ExperienceSummary | null;
  onClose: () => void;
}

const EXPERIENCE_ROUTES: Record<string, string> = {
  "pattern-observatory": "/pattern-observatory",
};

export default function ExperiencePreviewDialog({
  experience,
  onClose,
}: ExperiencePreviewDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  const [runtimeAvailable, setRuntimeAvailable] =
    useState(false);

  const [checkingRegistry, setCheckingRegistry] =
    useState(false);

  const [launching, setLaunching] =
    useState(false);

  const [activeRun, setActiveRun] =
    useState<DemoRunView | null>(null);

  const [sessionLookupFailed, setSessionLookupFailed] =
    useState(false);

  const [launchError, setLaunchError] =
    useState<string | null>(null);

  const experienceId = experience?.id;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (
      typeof experienceId !== "string" ||
      experienceId.length === 0
    ) {
      setRuntimeAvailable(false);
      setActiveRun(null);
      setSessionLookupFailed(false);
      setCheckingRegistry(false);
      setLaunchError(null);
      return;
    }

    // Explicit annotation guarantees a string inside
    // the asynchronous function below.
    const selectedExperienceId: string = experienceId;

    let active = true;

    setCheckingRegistry(true);
    setRuntimeAvailable(false);
    setActiveRun(null);
    setSessionLookupFailed(false);
    setLaunchError(null);

    async function checkAvailabilityAndSession(): Promise<void> {
      try {
        const registered =
          await listRegisteredExperiences();

        if (!active) {
          return;
        }

        const isAvailable = registered.some(
          (item) =>
            item.id === selectedExperienceId &&
            item.availability === "available",
        );

        setRuntimeAvailable(isAvailable);

        if (!isAvailable) {
          return;
        }

        try {
          const latestRun =
            await getLatestDemoRun(selectedExperienceId);

          if (active) {
            setActiveRun(latestRun);
          }
        } catch (cause: unknown) {
          if (active) {
            setSessionLookupFailed(true);
            setLaunchError(
              `Could not check your saved session: ${getErrorMessage(cause)}`,
            );
          }
        }
      } catch (cause: unknown) {
        if (active) {
          setRuntimeAvailable(false);
          setLaunchError(
            `Could not check experience availability: ${getErrorMessage(cause)}`,
          );
        }
      } finally {
        if (active) {
          setCheckingRegistry(false);
        }
      }
    }

    void checkAvailabilityAndSession();

    return () => {
      active = false;
    };
  }, [experienceId]);

  useEffect(() => {
    if (!experience) {
      return;
    }

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyboard(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusable =
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );

      if (!focusable || focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (
        event.shiftKey &&
        document.activeElement === first
      ) {
        event.preventDefault();
        last?.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyboard);

    return () => {
      document.removeEventListener("keydown", handleKeyboard);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [experience?.id]);

  if (!experience) {
    return null;
  }

  const selectedExperience = experience;

  async function handlePrimaryAction(): Promise<void> {
    if (
      checkingRegistry ||
      launching ||
      sessionLookupFailed
    ) {
      return;
    }

    if (!runtimeAvailable) {
      onClose();
      window.location.hash = "/discover";
      return;
    }

    const destination =
      EXPERIENCE_ROUTES[selectedExperience.id];

    if (!destination) {
      setLaunchError(
        "This registered experience does not yet have a launch screen.",
      );
      return;
    }

    setLaunching(true);
    setLaunchError(null);

    try {
      const run = activeRun
        ? await resumeDemoRun(activeRun.runId)
        : await startDemoRun(selectedExperience.id);

      onClose();

      window.location.hash =
        `${destination}?runId=${encodeURIComponent(run.runId)}`;
    } catch (cause: unknown) {
      setLaunchError(getErrorMessage(cause));
    } finally {
      setLaunching(false);
    }
  }

  const primaryLabel = checkingRegistry
    ? "Checking availability..."
    : launching
      ? activeRun
        ? "Restoring experience..."
        : "Preparing experience..."
      : sessionLookupFailed
        ? "Session unavailable"
        : activeRun
          ? "Continue experience"
          : runtimeAvailable
            ? "Start experience"
            : "Explore catalogue";

  return (
    <div
      className="experience-dialog-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="experience-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="experience-dialog-title"
        aria-describedby="experience-dialog-description"
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="experience-dialog-close"
          onClick={onClose}
          aria-label="Close experience preview"
        >
          ×
        </button>

        <ExperienceArtwork
          variant={selectedExperience.artwork}
          className="experience-dialog-artwork"
        />

        <div className="experience-dialog-content">
          <div className="experience-dialog-meta">
            <span>
              {selectedExperience.categoryLabel}
            </span>

            <span className="meta-divider" />

            <span>
              {selectedExperience.stageLabel}
            </span>
          </div>

          <h2 id="experience-dialog-title">
            {selectedExperience.title}
          </h2>

          <p
            id="experience-dialog-description"
            className="experience-dialog-tagline"
          >
            {selectedExperience.tagline}
          </p>

          <p className="experience-dialog-description">
            {selectedExperience.description}
          </p>

          <section className="experience-discoveries">
            <h3>What you'll explore</h3>

            <ul>
              {selectedExperience.discoveries.map(
                (discovery) => (
                  <li key={discovery}>
                    <AppIcon
                      name="sparkles"
                      size={15}
                    />
                    <span>{discovery}</span>
                  </li>
                ),
              )}
            </ul>
          </section>

          <div className="experience-roadmap">
            <div className="roadmap-icon">
              <AppIcon
                name="layers"
                size={18}
              />
            </div>

            <div>
              <span>
                {activeRun
                  ? "ACTIVE SESSION"
                  : runtimeAvailable
                    ? "EXPERIENCE STATUS"
                    : "EXPERIENCE ROADMAP"}
              </span>

              <strong>
                {activeRun
                  ? "Your exploration is ready to continue"
                  : runtimeAvailable
                    ? "Available to explore now"
                    : `Planned for ${selectedExperience.phaseLabel}`}
              </strong>

              {activeRun && (
                <small>
                  Challenge {activeRun.currentStep} of{" "}
                  {activeRun.totalSteps}
                  {" · "}
                  {activeRun.completedSteps} completed
                </small>
              )}
            </div>
          </div>

          <p className="experience-preview-notice">
            {activeRun
              ? "Your progress is saved locally. Continue where you left off."
              : runtimeAvailable
                ? "This demonstration runs locally. It does not use an AI model or make network requests."
                : "This is an experience preview. Interactive execution is not available in this build yet."}
          </p>

          {launchError && (
            <p
              className="experience-launch-error"
              role="alert"
            >
              {launchError}
            </p>
          )}

          <div className="experience-dialog-actions">
            <button
              type="button"
              className="experience-dialog-primary"
              onClick={() => void handlePrimaryAction()}
              disabled={
                checkingRegistry ||
                launching ||
                sessionLookupFailed
              }
            >
              {primaryLabel}

              <AppIcon
                name="arrow-right"
                size={17}
              />
            </button>

            <button
              type="button"
              className="experience-dialog-secondary"
              onClick={onClose}
              disabled={launching}
            >
              Close preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}