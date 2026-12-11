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
  status: "running" | "completed";
  currentStep: number;
  completedSteps: number;
  totalSteps: number;
  score: number;
  currentChallenge: DemoChallenge | null;
  lastFeedback: DemoAnswerFeedback | null;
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

export function getErrorMessage(
  error: unknown,
): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}