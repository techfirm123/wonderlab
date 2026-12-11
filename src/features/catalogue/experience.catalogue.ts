import type {
  ExperienceCategory,
  ExperienceCategoryId,
  ExperienceSummary,
} from "./experience.types";

export const EXPERIENCE_CATEGORIES: ExperienceCategory[] = [
  {
    id: "intelligence",
    label: "Intelligence",
    tagline: "Think differently.",
    description:
      "Reasoning, language, knowledge and fascinating model comparisons.",
  },
  {
    id: "creativity",
    label: "Creativity",
    tagline: "Imagine beyond limits.",
    description:
      "Stories, characters, imagination and creative exploration.",
  },
  {
    id: "agents",
    label: "Agents",
    tagline: "Meet intelligent collaborators.",
    description:
      "Discover planning, collaboration and multi-agent missions.",
  },
  {
    id: "vision",
    label: "Vision",
    tagline: "See through AI's eyes.",
    description:
      "Explore visual perception, image understanding and interpretation.",
  },
  {
    id: "audio",
    label: "Audio",
    tagline: "Discover a world of sound.",
    description:
      "Explore voice, speech, music and audio intelligence.",
  },
  {
    id: "worlds",
    label: "Worlds",
    tagline: "Enter another reality.",
    description:
      "Explore simulations, intelligent characters and interactive environments.",
  },
];

export const EXPERIENCE_CATALOGUE: ExperienceSummary[] = [
  {
    id: "intelligence-arena",
    title: "Three Models, One Challenge",
    tagline:
      "What happens when different AI minds face the same problem?",
    description:
      "Challenge multiple AI models with the same problem and explore their different approaches, answers and interpretations.",
    category: "intelligence",
    categoryLabel: "Intelligence",
    stage: "comparison",
    stageLabel: "Comparison experience",
    artwork: "intelligence",
    phaseLabel: "PHASE 2",
    isFlagship: true,
    isSurpriseEligible: true,
    discoveries: [
      "Compare different model responses.",
      "Observe how different models approach the same challenge.",
      "Explore response characteristics and differences.",
    ],
  },

  {
    id: "pattern-observatory",
    title: "Pattern Observatory",
    tagline:
      "A little pattern can reveal a lot.",
    description:
      "Explore three interactive number-pattern challenges. Discover hidden sequences, test your reasoning and understand the logic behind each answer.",
    category: "intelligence",
    categoryLabel: "Intelligence",
    stage: "guided",
    stageLabel: "Interactive demonstration",
    artwork: "intelligence",
    phaseLabel: "AVAILABLE NOW",
    isFlagship: false,
    isSurpriseEligible: true,
    discoveries: [
      "Spot number patterns.",
      "Test your reasoning with interactive challenges.",
      "Explore the explanation behind each answer.",
    ],
  },

  {
    id: "agent-adventure",
    title: "Send Agents on a Mission",
    tagline:
      "What happens when intelligent agents work together?",
    description:
      "Give specialized AI agents an objective and explore how they plan, coordinate, divide responsibilities and collaborate.",
    category: "agents",
    categoryLabel: "Agents",
    stage: "workflow",
    stageLabel: "Workflow experience",
    artwork: "agents",
    phaseLabel: "PHASE 3",
    isFlagship: true,
    isSurpriseEligible: true,
    discoveries: [
      "Explore different agent roles.",
      "Observe mission planning and task assignments.",
      "Discover how agents collaborate.",
    ],
  },

  {
    id: "creative-universe",
    title: "Build a World from One Idea",
    tagline:
      "Turn one small idea into an entire universe.",
    description:
      "Start with a simple thought and develop an imaginative world containing characters, stories, locations and creative possibilities.",
    category: "creativity",
    categoryLabel: "Creativity",
    stage: "creative-canvas",
    stageLabel: "Creative experience",
    artwork: "creativity",
    phaseLabel: "PHASE 4",
    isFlagship: true,
    isSurpriseEligible: true,
    discoveries: [
      "Develop original characters.",
      "Create imaginative worlds and stories.",
      "Explore alternative creative directions.",
    ],
  },

  {
    id: "beyond-what-we-see",
    title: "Beyond What We See",
    tagline:
      "Discover how artificial intelligence interprets images.",
    description:
      "Explore visual perception, image understanding and how AI can interpret the world through visual information.",
    category: "vision",
    categoryLabel: "Vision",
    stage: "guided",
    stageLabel: "Guided experience",
    artwork: "vision",
    phaseLabel: "PHASE 5",
    isFlagship: false,
    isSurpriseEligible: true,
    discoveries: [
      "Explore image interpretation.",
      "Investigate visual understanding.",
      "Discover differences in visual descriptions.",
    ],
  },

  {
    id: "universe-of-sound",
    title: "A Universe of Sound",
    tagline:
      "Explore the fascinating possibilities of AI audio.",
    description:
      "Discover how AI can work with speech, sound, voice and music through interactive audio experiences.",
    category: "audio",
    categoryLabel: "Audio",
    stage: "guided",
    stageLabel: "Guided experience",
    artwork: "audio",
    phaseLabel: "PHASE 5",
    isFlagship: false,
    isSurpriseEligible: true,
    discoveries: [
      "Explore speech and voice.",
      "Discover sound generation.",
      "Experiment with audio understanding.",
    ],
  },

  {
    id: "worlds-within-worlds",
    title: "Worlds Within Worlds",
    tagline:
      "Step into environments that respond to exploration.",
    description:
      "Discover simulations, imaginative environments and intelligent characters inside interactive AI worlds.",
    category: "worlds",
    categoryLabel: "Worlds",
    stage: "environment",
    stageLabel: "Environment experience",
    artwork: "worlds",
    phaseLabel: "PHASE 5",
    isFlagship: false,
    isSurpriseEligible: true,
    discoveries: [
      "Explore interactive environments.",
      "Meet intelligent characters.",
      "Discover simulated worlds.",
    ],
  },
];

export const FEATURED_EXPERIENCE =
  EXPERIENCE_CATALOGUE[0]!;

export const FLAGSHIP_EXPERIENCES =
  EXPERIENCE_CATALOGUE.filter(
    (experience) => experience.isFlagship,
  );

export function getExperienceById(
  id: string,
): ExperienceSummary | undefined {
  return EXPERIENCE_CATALOGUE.find(
    (experience) => experience.id === id,
  );
}

export function getExperiencesByCategory(
  category: ExperienceCategoryId,
): ExperienceSummary[] {
  return EXPERIENCE_CATALOGUE.filter(
    (experience) => experience.category === category,
  );
}

export function getSurpriseExperience(
  recentlyShownIds: string[] = [],
): ExperienceSummary {
  const eligible = EXPERIENCE_CATALOGUE.filter(
    (experience) => experience.isSurpriseEligible,
  );

  const unseen = eligible.filter(
    (experience) =>
      !recentlyShownIds.includes(experience.id),
  );

  const candidates =
    unseen.length > 0 ? unseen : eligible;

  if (candidates.length === 0) {
    throw new Error(
      "No surprise experiences are available.",
    );
  }

  const index = Math.floor(
    Math.random() * candidates.length,
  );

  return candidates[index] ?? candidates[0]!;
}

export function getCategoryById(
  id: string,
): ExperienceCategory | undefined {
  return EXPERIENCE_CATEGORIES.find(
    (category) => category.id === id,
  );
}