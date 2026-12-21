
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  Clock3,
  Compass,
  FolderKanban,
  Lightbulb,
  Plus,
  Sparkles,
  Target,
  WandSparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useSpaces } from "../spaces/SpacesContext";
import "../spaces/spaces.css";

const experiences = [
  {
    title: "Explore an idea",
    description: "Follow a question and uncover something interesting.",
    icon: Compass,
    path: "/explore",
    accent: "violet",
    number: "01",
  },
  {
    title: "Create something",
    description: "Transform thoughts and knowledge into something useful.",
    icon: WandSparkles,
    path: "/create",
    accent: "blue",
    number: "02",
  },
  {
    title: "Make it happen",
    description: "Turn intentions into plans and meaningful progress.",
    icon: Target,
    path: "/accomplish",
    accent: "amber",
    number: "03",
  },
];

const suggestions = [
  {
    icon: Atom,
    title: "Understand the world of AI agents",
    category: "TECHNOLOGY",
    description: "Discover how autonomous systems reason, plan and act.",
  },
  {
    icon: Lightbulb,
    title: "Explore an idea you've been curious about",
    category: "CURIOSITY",
    description: "Start with a question. See where it takes you.",
  },
  {
    icon: Sparkles,
    title: "Design your next big project",
    category: "CREATION",
    description: "Shape an early thought into a concrete direction.",
  },
];

const spaceAccents = ["violet", "blue", "amber"];

function formatUpdatedAt(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently updated";
  }

  return `Updated ${date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })}`;
}

export default function DiscoverPage() {
  const navigate = useNavigate();
  const { spaces, loading, error, refresh } = useSpaces();

  const recentSpaces = spaces.slice(0, 3);

  return (
    <div className="discover-page">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            A NEW DAY OF POSSIBILITIES
          </div>

          <h1>
            What sparks your
            <br />
            <span>curiosity today?</span>
          </h1>

          <p className="welcome-description">
            A question can lead anywhere. Discover something new,
            explore an idea, or bring something meaningful to life.
          </p>
        </div>

        <div className="orbit-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />

          <div className="orbit-core">
            <Sparkles size={31} strokeWidth={1.3} />
          </div>

          <span className="orbit-point point-one" />
          <span className="orbit-point point-two" />
          <span className="orbit-point point-three" />
        </div>
      </section>

      <section className="quick-start-section">
        <div className="section-title-row">
          <div>
            <span className="content-eyebrow">YOUR NEXT CHAPTER</span>
            <h2>Where would you like to begin?</h2>
          </div>

          <span className="section-count">01 — 03</span>
        </div>

        <div className="experience-grid">
          {experiences.map((experience) => {
            const Icon = experience.icon;

            return (
              <button
                key={experience.path}
                type="button"
                className={`experience-card ${experience.accent}`}
                onClick={() => navigate(experience.path)}
              >
                <div className="experience-card-top">
                  <span className="experience-icon">
                    <Icon size={21} strokeWidth={1.7} />
                  </span>

                  <span className="experience-number">
                    {experience.number}
                  </span>
                </div>

                <div className="experience-card-copy">
                  <h3>{experience.title}</h3>
                  <p>{experience.description}</p>
                </div>

                <span className="experience-arrow">
                  <ArrowUpRight size={18} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="recent-spaces-section">
        <div className="section-title-row">
          <div>
            <span className="content-eyebrow">YOUR WORKSPACE</span>
            <h2>Pick up where you left off</h2>
          </div>

          <button
            type="button"
            className="inline-action"
            onClick={() => navigate("/spaces/new")}
          >
            New Space <Plus size={15} />
          </button>
        </div>

        {loading ? (
          <div
            className="recent-spaces-grid"
            aria-label="Loading Spaces"
            aria-busy="true"
          >
            {[1, 2, 3].map((item) => (
              <div className="recent-space-skeleton" key={item}>
                <span />
                <span />
                <span />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="recent-spaces-message">
            <div>
              <strong>Your Spaces couldn't be loaded.</strong>
              <p>{error}</p>
            </div>

            <button
              type="button"
              className="recent-spaces-retry"
              onClick={() => void refresh()}
            >
              Try again
            </button>
          </div>
        ) : recentSpaces.length > 0 ? (
          <div className="recent-spaces-grid">
            {recentSpaces.map((space, index) => (
              <button
                type="button"
                className="recent-space-card"
                key={space.id}
                onClick={() => navigate(`/spaces/${space.id}`)}
              >
                <div className="recent-space-card-top">
                  <span
                    className={`recent-space-icon ${spaceAccents[index % spaceAccents.length]}`}
                  >
                    <FolderKanban size={20} />
                  </span>

                  <ArrowUpRight
                    size={17}
                    className="recent-space-arrow"
                  />
                </div>

                <strong>{space.name}</strong>

                <p>
                  {space.description ||
                    "A dedicated environment for your ideas and work."}
                </p>

                <span className="recent-space-updated">
                  <Clock3 size={12} />
                  {formatUpdatedAt(space.updatedAt)}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="recent-spaces-empty">
            <span className="recent-spaces-empty-icon">
              <FolderKanban size={22} />
            </span>

            <div>
              <strong>Your ideas deserve a space of their own.</strong>
              <p>
                Create a dedicated environment for something you want
                to explore, learn, or accomplish.
              </p>
            </div>

            <button
              type="button"
              className="recent-spaces-create"
              onClick={() => navigate("/spaces/new")}
            >
              <Plus size={15} />
              Create your first Space
            </button>
          </div>
        )}
      </section>

      <section className="inspiration-section">
        <div className="section-title-row">
          <div>
            <span className="content-eyebrow">A LITTLE INSPIRATION</span>
            <h2>Ideas worth exploring</h2>
          </div>

          <button
            type="button"
            className="inline-action"
            onClick={() => navigate("/explore")}
          >
            Explore all <ArrowRight size={15} />
          </button>
        </div>

        <div className="suggestion-list">
          {suggestions.map((suggestion, index) => {
            const Icon = suggestion.icon;

            return (
              <button
                type="button"
                className="suggestion-item"
                key={suggestion.title}
                onClick={() =>
                  navigate(
                    `/explore?q=${encodeURIComponent(suggestion.title)}`,
                  )
                }
              >
                <span className={`suggestion-icon suggestion-${index + 1}`}>
                  <Icon size={19} strokeWidth={1.7} />
                </span>

                <span className="suggestion-copy">
                  <span className="suggestion-category">
                    {suggestion.category}
                  </span>

                  <strong>{suggestion.title}</strong>
                  <small>{suggestion.description}</small>
                </span>

                <ArrowUpRight
                  className="suggestion-arrow"
                  size={17}
                />
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-invitation">
        <div className="space-invitation-icon">
          <Plus size={21} />
        </div>

        <div className="space-invitation-copy">
          <strong>Have something in mind?</strong>
          <p>Create a Space and give your idea room to grow.</p>
        </div>

        <button
          type="button"
          className="space-create-button"
          onClick={() => navigate("/spaces/new")}
        >
          Create a Space <ArrowRight size={15} />
        </button>
      </section>
    </div>
  );
}
