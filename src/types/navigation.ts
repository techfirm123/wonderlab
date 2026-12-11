import type {
  AppIconName,
} from "../components/ui/AppIcon";

export type AppRoute =
  | "home"
  | "discover"
  | "experiments"
  | "playground"
  | "creative-studio"
  | "worlds"
  | "discoveries"
  | "settings"
  | "pattern-observatory";

export interface NavigationItem {
  route: AppRoute;
  label: string;
  icon: AppIconName;
}

export interface NavigationGroup {
  label: string;
  items: NavigationItem[];
  placement?: "bottom";
}

export interface RouteMetadata {
  title: string;
  section: string;
  description: string;
  icon: AppIconName;
  headline: string;
  summary: string;
  nextMilestone: string;
  milestoneCode: string;
}

export const NAVIGATION_GROUPS: NavigationGroup[] = [
  {
    label: "YOUR SPACE",
    items: [
      {
        route: "home",
        label: "Home",
        icon: "home",
      },
    ],
  },
  {
    label: "EXPLORE",
    items: [
      {
        route: "discover",
        label: "Discover",
        icon: "compass",
      },
      {
        route: "experiments",
        label: "Experiments",
        icon: "flask",
      },
      {
        route: "playground",
        label: "AI Playground",
        icon: "bot",
      },
      {
        route: "creative-studio",
        label: "Creative Studio",
        icon: "palette",
      },
      {
        route: "worlds",
        label: "Worlds",
        icon: "orbit",
      },
    ],
  },
  {
    label: "YOUR COLLECTION",
    items: [
      {
        route: "discoveries",
        label: "My Discoveries",
        icon: "bookmark",
      },
    ],
  },
  {
    label: "PREFERENCES",
    placement: "bottom",
    items: [
      {
        route: "settings",
        label: "Settings",
        icon: "settings",
      },
    ],
  },
];

export const ROUTE_METADATA: Record<
  AppRoute,
  RouteMetadata
> = {
  home: {
    title: "Home",
    section: "YOUR SPACE",
    description: "Your personal exploration centre.",
    icon: "home",
    headline: "A universe of possibilities.",
    summary:
      "Your exploration centre will bring together featured experiences, unexpected discoveries and your personal exploration history.",
    nextMilestone: "Home and Discovery Museum",
    milestoneCode: "FOUNDATION-004",
  },

  discover: {
    title: "Discover",
    section: "EXPLORE",
    description: "Find something extraordinary.",
    icon: "compass",
    headline: "Something fascinating awaits.",
    summary:
      "Explore curated exhibitions, interactive AI demonstrations and experiences from across the WonderLab universe.",
    nextMilestone: "Discovery catalogue and exhibitions",
    milestoneCode: "FOUNDATION-004",
  },

  experiments: {
    title: "Experiments",
    section: "EXPLORE",
    description: "Explore ideas through experimentation.",
    icon: "flask",
    headline: "Curiosity becomes discovery.",
    summary:
      "Experiment with different inputs, explore alternative outcomes and develop your own discoveries.",
    nextMilestone: "Guided experimentation",
    milestoneCode: "FUTURE FEATURE",
  },

  playground: {
    title: "AI Playground",
    section: "EXPLORE",
    description: "Explore models and intelligent capabilities.",
    icon: "bot",
    headline: "Meet artificial intelligence.",
    summary:
      "Explore models, capabilities and intelligent behaviour through direct interaction.",
    nextMilestone: "AI Playground",
    milestoneCode: "FUTURE FEATURE",
  },

  "creative-studio": {
    title: "Creative Studio",
    section: "EXPLORE",
    description: "Bring your imagination to life.",
    icon: "palette",
    headline: "Every creation starts with an idea.",
    summary:
      "Develop stories, characters, visual concepts and imaginative creative projects.",
    nextMilestone: "Creative Universe",
    milestoneCode: "PHASE 4",
  },

  worlds: {
    title: "Worlds",
    section: "EXPLORE",
    description: "Enter interactive AI environments.",
    icon: "orbit",
    headline: "Explore beyond the familiar.",
    summary:
      "Discover simulations, intelligent characters and evolving interactive environments.",
    nextMilestone: "AI Universe",
    milestoneCode: "PHASE 5",
  },

  discoveries: {
    title: "My Discoveries",
    section: "YOUR COLLECTION",
    description: "Your personal collection of discoveries.",
    icon: "bookmark",
    headline: "Your exploration journey.",
    summary:
      "Revisit saved experiences, experiments, creative projects and the discoveries you've made.",
    nextMilestone: "Session and discovery management",
    milestoneCode: "FOUNDATION-006",
  },

  settings: {
    title: "Settings",
    section: "PREFERENCES",
    description: "Configure your WonderLab environment.",
    icon: "settings",
    headline: "Your environment. Your preferences.",
    summary:
      "Manage application preferences, privacy, local AI connections and future provider configurations.",
    nextMilestone: "Settings and provider configuration",
    milestoneCode: "FOUNDATION-006",
  },

  "pattern-observatory": {
    title: "Pattern Observatory",
    section: "EXPERIENCE",
    description: "Explore hidden mathematical patterns.",
    icon: "orbit",
    headline: "Pattern Observatory",
    summary:
      "Discover hidden sequences through interactive challenges.",
    nextMilestone: "Experience runtime",
    milestoneCode: "FOUNDATION-005",
  },
};

export function isAppRoute(
  value: string,
): value is AppRoute {
  return Object.prototype.hasOwnProperty.call(
    ROUTE_METADATA,
    value,
  );
}