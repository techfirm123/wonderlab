
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Lightbulb,
  Sparkles,
  Target,
  WandSparkles,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

type Experience = "explore" | "create" | "accomplish" | "not-found";

const experienceContent = {
  explore: {
    eyebrow: "DISCOVERY & UNDERSTANDING",
    title: "Follow your curiosity.",
    description:
      "Ask questions, investigate ideas and connect knowledge. Every great discovery begins somewhere.",
    icon: Compass,
    label: "Exploration",
    accent: "violet",
    next: "Create something from what you discover.",
    nextPath: "/create",
  },
  create: {
    eyebrow: "IDEAS INTO REALITY",
    title: "Bring ideas to life.",
    description:
      "Shape your thoughts into plans, documents, concepts and creations that matter.",
    icon: WandSparkles,
    label: "Creation",
    accent: "blue",
    next: "Turn your creation into meaningful progress.",
    nextPath: "/accomplish",
  },
  accomplish: {
    eyebrow: "INTENTION INTO ACTION",
    title: "Make meaningful progress.",
    description:
      "Organise your goals, design your approach and move from intention to accomplishment.",
    icon: Target,
    label: "Accomplishment",
    accent: "amber",
    next: "Explore something new along the way.",
    nextPath: "/explore",
  },
  "not-found": {
    eyebrow: "A NEW DIRECTION",
    title: "This path is still unfolding.",
    description:
      "The destination you're looking for isn't available yet.",
    icon: Lightbulb,
    label: "WonderLab",
    accent: "violet",
    next: "Return to your universe.",
    nextPath: "/discover",
  },
};

export default function ExperiencePage({
  experience,
}: {
  experience: Experience;
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const content = experienceContent[experience];
  const Icon = content.icon;
  const query = searchParams.get("q");

  return (
    <div className="experience-page">
      <div className="experience-page-heading">
        <span className="content-eyebrow">{content.eyebrow}</span>
        <span className={`large-experience-icon ${content.accent}`}>
          <Icon size={25} strokeWidth={1.5} />
        </span>
      </div>

      <h1>{content.title}</h1>
      <p className="experience-page-description">{content.description}</p>

      {query && experience === "explore" && (
        <div className="search-context">
          <Sparkles size={17} />
          <div>
            <small>YOUR EXPLORATION STARTS WITH</small>
            <strong>{query}</strong>
          </div>
        </div>
      )}

      <div className="coming-soon-panel">
        <div className="coming-soon-symbol">
          <Sparkles size={23} />
        </div>
        <span className="content-eyebrow">FOUNDATION IN PROGRESS</span>
        <h2>This experience is taking shape.</h2>
        <p>
          We're building the underlying workspace, intelligence
          and capabilities step by step. Your work will eventually
          live in connected, persistent Spaces.
        </p>
      </div>

      <button
        className="next-experience-link"
        type="button"
        onClick={() => navigate(content.nextPath)}
      >
        <ArrowLeft size={16} />
        {content.next}
        <ArrowRight size={16} />
      </button>
    </div>
  );
}
