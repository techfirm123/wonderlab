import {
  useEffect,
  useRef,
  useState,
} from "react";

import AppIcon from "../../../components/ui/AppIcon";

import {
  abandonDemoRun,
  getLatestDemoRun,
  resumeDemoRun,
  startDemoRun,
  submitDemoAnswer,
  getErrorMessage,
  type DemoRunView,
} from "../runtime/experience-runtime";

import "./PatternObservatoryPage.css";

const EXPERIENCE_ID = "pattern-observatory";

function readRunId(): string | null {
  const hash = window.location.hash;
  const queryIndex = hash.indexOf("?");

  if (queryIndex < 0) {
    return null;
  }

  const params = new URLSearchParams(
    hash.slice(queryIndex + 1),
  );

  return params.get("runId");
}

function updateRunUrl(runId: string): void {
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${window.location.search}` +
      `#/pattern-observatory?runId=${encodeURIComponent(runId)}`,
  );
}

export default function PatternObservatoryPage() {
  const [run, setRun] =
    useState<DemoRunView | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [hintVisible, setHintVisible] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  // React StrictMode runs effects an additional time in development.
  // Keep one initialization promise across that setup/cleanup cycle.
  const initializationPromiseRef =
    useRef<Promise<DemoRunView> | null>(null);

  useEffect(() => {
    let active = true;

    if (!initializationPromiseRef.current) {
      initializationPromiseRef.current = (async () => {
        const existingRunId = readRunId();

        if (existingRunId) {
          // Restore the exact session represented by the URL.
          return resumeDemoRun(existingRunId);
        }

        // Otherwise, continue the most recent unfinished session.
        const latestRun =
          await getLatestDemoRun(EXPERIENCE_ID);

        if (latestRun) {
          const resumedRun =
            await resumeDemoRun(latestRun.runId);

          updateRunUrl(resumedRun.runId);

          return resumedRun;
        }

        const newRun =
          await startDemoRun(EXPERIENCE_ID);

        updateRunUrl(newRun.runId);

        return newRun;
      })();
    }

    const initialization =
      initializationPromiseRef.current;

    void initialization
      .then((result) => {
        if (active) {
          setRun(result);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(getErrorMessage(cause));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function restartRun() {
    setLoading(true);
    setError(null);
    setHintVisible(false);

    try {
      const nextRun =
        await startDemoRun(EXPERIENCE_ID);

      setRun(nextRun);
      updateRunUrl(nextRun.runId);
    } catch (cause: unknown) {
      setError(getErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  }

  async function handleAnswer(
    optionId: string,
  ) {
    if (!run || submitting || run.status !== "running") {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const updatedRun = await submitDemoAnswer(
        run.runId,
        optionId,
      );

      setRun(updatedRun);
      setHintVisible(false);
    } catch (cause: unknown) {
      setError(getErrorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  async function leaveRun() {
    if (!run || submitting || run.status !== "running") {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const abandonedRun =
        await abandonDemoRun(run.runId);

      setRun(abandonedRun);
      setHintVisible(false);
    } catch (cause: unknown) {
      setError(getErrorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  const progress = run
    ? Math.round(
        (run.completedSteps / run.totalSteps) * 100,
      )
    : 0;

  const challenge = run?.currentChallenge;

  return (
    <div className="pattern-observatory">
      <div className="pattern-topline">
        <div className="pattern-breadcrumb">
          <span>INTELLIGENCE</span>

          <AppIcon
            name="chevron-right"
            size={13}
          />

          <span>PATTERN OBSERVATORY</span>
        </div>

        <span className="pattern-local-badge">
          <span />
          LOCAL DEMONSTRATION
        </span>
      </div>

      <header className="pattern-header">
        <div className="pattern-header-icon">
          <AppIcon
            name="orbit"
            size={30}
            strokeWidth={1.4}
          />
        </div>

        <div>
          <span className="pattern-eyebrow">
            A WONDERLAB INTERACTIVE EXPERIENCE
          </span>

          <h2>Pattern Observatory</h2>

          <p>
            Find the hidden patterns. Follow the clues.
            Discover the logic.
          </p>
        </div>
      </header>

      <section className="pattern-information">
        <div className="pattern-information-item">
          <AppIcon name="layers" size={17} />
          <span>3 challenges</span>
        </div>

        <div className="pattern-information-item">
          <AppIcon name="sparkles" size={17} />
          <span>Hints and explanations</span>
        </div>

        <div className="pattern-information-item">
          <AppIcon name="orbit" size={17} />
          <span>Deterministic execution</span>
        </div>
      </section>

      {loading ? (
        <section className="pattern-state-card" aria-live="polite">
          <div className="pattern-loading-orbit">
            <AppIcon
              name="orbit"
              size={34}
            />
          </div>

          <h3>Preparing your observatory...</h3>

          <p>
            Restoring your local experience session.
          </p>
        </section>
      ) : error && !run ? (
        <section className="pattern-state-card pattern-state-error">
          <div className="pattern-state-symbol">
            <AppIcon
              name="sparkles"
              size={27}
            />
          </div>

          <h3>We couldn't open this experience.</h3>

          <p>{error}</p>

          <button
            type="button"
            onClick={() =>
              window.location.hash = "/discover"
            }
          >
            Return to Discover

            <AppIcon
              name="arrow-right"
              size={16}
            />
          </button>
        </section>
      ) : run?.status === "completed" ? (
        <section className="pattern-completion">
          <div className="pattern-completion-glow" />

          <div className="pattern-completion-content">
            <div className="pattern-completion-icon">
              <AppIcon
                name="sparkles"
                size={34}
              />
            </div>

            <span className="pattern-eyebrow">
              EXPERIENCE COMPLETED
            </span>

            <h3>You've explored the patterns.</h3>

            <p>
              Every sequence had a hidden structure.
              You discovered all three challenges.
            </p>

            <div className="pattern-score-card">
              <strong>
                {run.score}
                <span> / {run.totalSteps}</span>
              </strong>

              <span>Correct answers</span>
            </div>

            <p className="pattern-completion-message">
              {run.score === run.totalSteps
                ? "Perfect exploration. Every pattern was uncovered."
                : run.score > 0
                  ? "A good exploration. Every challenge is an opportunity to discover something new."
                  : "Every exploration starts with curiosity. Try another round and look for the hidden rules."}
            </p>

            {run.lastFeedback && (
              <div className="pattern-final-feedback">
                <strong>
                  Final challenge:{" "}
                  {run.lastFeedback.isCorrect
                    ? "Correct"
                    : "Not quite"}
                </strong>

                <p>
                  {run.lastFeedback.explanation}
                </p>
              </div>
            )}

            <div className="pattern-completion-actions">
              <button
                type="button"
                className="pattern-primary-button"
                onClick={() => void restartRun()}
              >
                Explore again

                <AppIcon
                  name="arrow-right"
                  size={16}
                />
              </button>

              <button
                type="button"
                className="pattern-secondary-button"
                onClick={() =>
                  window.location.hash = "/discover"
                }
              >
                Back to Discover
              </button>
            </div>
          </div>
        </section>
      ) : run?.status === "abandoned" ? (
        <section className="pattern-state-card">
          <div className="pattern-state-symbol">
            <AppIcon
              name="orbit"
              size={27}
            />
          </div>

          <span className="pattern-eyebrow">
            SESSION ENDED
          </span>

          <h3>You ended this exploration.</h3>

          <p>
            Your previous session is safely stored.
            Start a new exploration whenever curiosity calls.
          </p>

          <button
            type="button"
            onClick={() => void restartRun()}
          >
            Start a new exploration

            <AppIcon
              name="arrow-right"
              size={16}
            />
          </button>

          <button
            type="button"
            className="pattern-secondary-button"
            onClick={() =>
              window.location.hash = "/discover"
            }
          >
            Back to Discover
          </button>
        </section>
      ) : run && challenge ? (
        <>
          <section className="pattern-progress">
            <div className="pattern-progress-heading">
              <span>YOUR EXPLORATION</span>

              <span>
                {run.completedSteps} OF {run.totalSteps} COMPLETED
              </span>

              <button
                type="button"
                className="pattern-hint-button"
                disabled={submitting}
                onClick={() => void leaveRun()}
              >
                End exploration
              </button>
            </div>

            <div
              className="pattern-progress-track"
              role="progressbar"
              aria-label="Challenge progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <div
                className="pattern-progress-value"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>

            <div className="pattern-progress-meta">
              <span>
                Challenge {run.currentStep} of {run.totalSteps}
              </span>

              <span>
                Current score: {run.score}
              </span>
            </div>
          </section>

          {run.lastFeedback && (
            <section
              className={[
                "pattern-feedback",
                run.lastFeedback.isCorrect
                  ? "pattern-feedback--correct"
                  : "pattern-feedback--incorrect",
              ].join(" ")}
              aria-live="polite"
            >
              <div className="pattern-feedback-icon">
                <AppIcon
                  name="sparkles"
                  size={20}
                />
              </div>

              <div>
                <strong>
                  {run.lastFeedback.isCorrect
                    ? "That's correct!"
                    : `The correct answer was ${run.lastFeedback.correctOptionLabel}.`}
                </strong>

                <p>
                  {run.lastFeedback.explanation}
                </p>
              </div>
            </section>
          )}

          <section className="pattern-challenge">
            <div className="pattern-challenge-heading">
              <div>
                <span className="pattern-eyebrow">
                  CHALLENGE {run.currentStep}
                </span>

                <h3>{challenge.title}</h3>
              </div>

              <span className="pattern-challenge-number">
                {String(run.currentStep).padStart(2, "0")}
                <span> / 03</span>
              </span>
            </div>

            <p className="pattern-challenge-prompt">
              {challenge.prompt}
            </p>

            <div
              className="pattern-sequence"
              aria-label={`Number sequence: ${challenge.sequence.join(", ")}`}
            >
              {challenge.sequence.map((value, index) => (
                <div
                  className={[
                    "pattern-sequence-item",
                    value === "?"
                      ? "pattern-sequence-item--unknown"
                      : "",
                  ].join(" ")}
                  key={`${challenge.id}-${index}`}
                  aria-current={
                    value === "?" ? "step" : undefined
                  }
                >
                  {value}
                </div>
              ))}
            </div>

            <div className="pattern-answer-heading">
              <h4>What comes next?</h4>

              <button
                type="button"
                className="pattern-hint-button"
                onClick={() =>
                  setHintVisible((visible) => !visible)
                }
                aria-expanded={hintVisible}
              >
                <AppIcon
                  name="sparkles"
                  size={15}
                />

                {hintVisible ? "Hide hint" : "Need a hint?"}
              </button>
            </div>

            {hintVisible && (
              <div className="pattern-hint">
                <AppIcon
                  name="sparkles"
                  size={16}
                />

                <p>{challenge.hint}</p>
              </div>
            )}

            <div className="pattern-options">
              {challenge.options.map((option, index) => (
                <button
                  key={option.id}
                  type="button"
                  className="pattern-option"
                  disabled={submitting}
                  onClick={() =>
                    void handleAnswer(option.id)
                  }
                >
                  <span className="pattern-option-letter">
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span>{option.label}</span>

                  <AppIcon
                    name="arrow-right"
                    size={16}
                  />
                </button>
              ))}
            </div>

            {error && (
              <p
                className="pattern-inline-error"
                role="alert"
              >
                {error}
              </p>
            )}
          </section>
        </>
      ) : null}

      <footer className="pattern-footer">
        <div>
          <AppIcon
            name="sparkles"
            size={15}
          />

          <span>
            Curiosity is the beginning of discovery.
          </span>
        </div>

        <span>
          NO AI INFERENCE · NO NETWORK CALLS
        </span>
      </footer>
    </div>
  );
}