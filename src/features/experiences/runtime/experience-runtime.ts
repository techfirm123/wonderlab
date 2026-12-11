import { invoke } from "@tauri-apps/api/core";

export interface RegisteredExperience {
  id: string;
  version: string;
  title: string;
  description: string;
  stage: string;
  executionMode: string;
  availability: string;
}

export interface DemoOption {
  id: string;
  label: string;
}

export interface DemoChallenge {
  id: string;
  title: string;
  prompt: string;
  sequence: string[];
  options: DemoOption[];
  hint: string;
}

export interface DemoAnswerFeedback {
  challengeId: string;
  challengeTitle: string;
  selectedOptionId: string;
  selectedOptionLabel: string;
  correctOptionLabel: string;
  isCorrect: boolean;
  explanation: string;
}

export interface DemoRunView {
  runId: string;
  experienceId: string;
  status: "running" | "completed" | "abandoned";
  currentStep: number;
  completedSteps: number;
  totalSteps: number;
  score: number;
  currentChallenge: DemoChallenge | null;
  lastFeedback: DemoAnswerFeedback | null;
}

export interface DemoRunEvent {
  eventId: string;
  sequence: number;
  eventType: string;
  payload: Record<string, unknown>;
  occurredAtMs: number;
}

export async function listRegisteredExperiences():
  Promise<RegisteredExperience[]> {
  return invoke<RegisteredExperience[]>(
    "list_registered_experiences",
  );
}

export async function startDemoRun(
  experienceId: string,
): Promise<DemoRunView> {
  return invoke<DemoRunView>(
    "start_demo_run",
    { experienceId },
  );
}

export async function getDemoRun(
  runId: string,
): Promise<DemoRunView> {
  return invoke<DemoRunView>(
    "get_demo_run",
    { runId },
  );
}

export async function getLatestDemoRun(
  experienceId: string,
): Promise<DemoRunView | null> {
  return invoke<DemoRunView | null>(
    "get_latest_demo_run",
    { experienceId },
  );
}

export async function resumeDemoRun(
  runId: string,
): Promise<DemoRunView> {
  return invoke<DemoRunView>(
    "resume_demo_run",
    { runId },
  );
}

export async function submitDemoAnswer(
  runId: string,
  selectedOptionId: string,
): Promise<DemoRunView> {
  return invoke<DemoRunView>(
    "submit_demo_answer",
    {
      runId,
      selectedOptionId,
    },
  );
}

export async function abandonDemoRun(
  runId: string,
): Promise<DemoRunView> {
  return invoke<DemoRunView>(
    "abandon_demo_run",
    { runId },
  );
}

export async function listDemoRunEvents(
  runId: string,
): Promise<DemoRunEvent[]> {
  return invoke<DemoRunEvent[]>(
    "list_demo_run_events",
    { runId },
  );
}

export function getErrorMessage(
  error: unknown,
): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}