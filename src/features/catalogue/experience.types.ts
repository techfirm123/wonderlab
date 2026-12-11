export type ExperienceCategoryId =
  | "intelligence"
  | "creativity"
  | "agents"
  | "vision"
  | "audio"
  | "worlds";

export type ArtworkVariant =
  | "intelligence"
  | "creativity"
  | "agents"
  | "vision"
  | "audio"
  | "worlds";

export type ExperienceStage =
  | "comparison"
  | "workflow"
  | "creative-canvas"
  | "guided"
  | "environment";

export interface ExperienceCategory {
  id: ExperienceCategoryId;
  label: string;
  description: string;
  tagline: string;
}

export interface ExperienceSummary {
  id: string;
  title: string;
  tagline: string;
  description: string;

  category: ExperienceCategoryId;
  categoryLabel: string;

  stage: ExperienceStage;
  stageLabel: string;

  artwork: ArtworkVariant;

  phaseLabel: string;
  isFlagship: boolean;
  isSurpriseEligible: boolean;

  discoveries: string[];
}