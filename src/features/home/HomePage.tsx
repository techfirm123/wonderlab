import { useState, type FormEvent } from "react";

import AppIcon from "../../components/ui/AppIcon";

import ExperienceArtwork from "../catalogue/ExperienceArtwork";

import ExperiencePreviewDialog from "../experiences/ExperiencePreviewDialog";

import "../experiences/ExperiencePreviewDialog.css";

import {
  EXPERIENCE_CATEGORIES,
  FEATURED_EXPERIENCE,
  FLAGSHIP_EXPERIENCES,
  getSurpriseExperience,
} from "../catalogue/experience.catalogue";

import type {
  ExperienceSummary,
} from "../catalogue/experience.types";

import "./HomePage.css";

function getGreeting(): string {
  const hour = new Date().getHours();

  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 17) {
    return "Good afternoon";
  }

  return "Good evening";
}

function ExperienceCard({
  experience,
  onOpen,
}: {
  experience: ExperienceSummary;
  onOpen: (experience: ExperienceSummary) => void;
}) {
  return (
    <button
      type="button"
      className="home-experience-card"
      onClick={() => onOpen(experience)}
      aria-label={`Preview ${experience.title}`}
    >
      <ExperienceArtwork
        variant={experience.artwork}
        className="home-card-artwork"
      />

      <div className="home-card-content">
        <div className="home-card-meta">
          <span>{experience.categoryLabel}</span>
          <span>{experience.phaseLabel}</span>
        </div>

        <h3>{experience.title}</h3>

        <p>{experience.tagline}</p>

        <span className="home-card-action">
          Explore preview
          <AppIcon name="arrow-right" size={15} />
        </span>
      </div>
    </button>
  );
}

export default function HomePage() {
  const [previewExperience, setPreviewExperience] =
    useState<ExperienceSummary | null>(null);

  const [searchQuery, setSearchQuery] =
    useState("");

  const [recentSurprises, setRecentSurprises] =
    useState<string[]>([]);

  function openSurprise() {
    const experience =
      getSurpriseExperience(recentSurprises);

    setRecentSurprises((current) =>
      [experience.id, ...current].slice(0, 3),
    );

    setPreviewExperience(experience);
  }

  function handleSearch(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const query = searchQuery.trim();

    if (query.length > 0) {
      window.location.hash =
        `/discover?q=${encodeURIComponent(query)}`;
    } else {
      window.location.hash = "/discover";
    }
  }

  return (
    <div className="home-page">

      {/* Welcome and search */}

      <section className="home-welcome">
        <div>
          <span className="home-welcome-eyebrow">
            YOUR EXPLORATION STARTS HERE
          </span>

          <h2>
            {getGreeting()}, Explorer.
          </h2>

          <p>
            The world of AI is full of unexpected
            possibilities. Where shall we go today?
          </p>
        </div>

        <form
          className="home-search"
          onSubmit={handleSearch}
          role="search"
        >
          <AppIcon
            name="search"
            size={19}
          />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(event.currentTarget.value)
            }
            placeholder="Search experiences and discoveries..."
            aria-label="Search experiences and discoveries"
          />

          <button type="submit">
            Explore
          </button>
        </form>
      </section>

      {/* Featured discovery */}

      <section className="home-featured">
        <div className="home-featured-copy">
          <div className="home-featured-label">
            <AppIcon
              name="sparkles"
              size={14}
            />

            FEATURED DISCOVERY
          </div>

          <span className="home-featured-category">
            INTELLIGENCE ARENA
          </span>

          <h2>
            What happens when AI minds collide?
          </h2>

          <p>
            Give different AI models the same challenge.
            Observe their approaches, compare their
            responses and discover what makes them
            different.
          </p>

          <div className="home-featured-details">
            <span>Model comparison</span>
            <span>Interactive exploration</span>
          </div>

          <button
            type="button"
            className="home-primary-action"
            onClick={() =>
              setPreviewExperience(FEATURED_EXPERIENCE)
            }
          >
            Explore experience
            <AppIcon
              name="arrow-right"
              size={17}
            />
          </button>
        </div>

        <ExperienceArtwork
          variant="intelligence"
          className="home-featured-artwork"
        />

        <span className="home-featured-decoration">
          DISCOVER THE UNEXPECTED
        </span>
      </section>

      {/* Surprise Me */}

      <section className="home-surprise">
        <div className="home-surprise-icon">
          <AppIcon
            name="sparkles"
            size={25}
          />
        </div>

        <div className="home-surprise-copy">
          <span>FEEL LIKE EXPLORING?</span>

          <h3>Take a different path today.</h3>

          <p>
            Let curiosity decide where you go next.
          </p>
        </div>

        <button
          type="button"
          className="home-surprise-button"
          onClick={openSurprise}
        >
          <AppIcon
            name="sparkles"
            size={17}
          />
          Surprise Me
        </button>
      </section>

      {/* Category galleries */}

      <section className="home-section">
        <div className="home-section-heading">
          <div>
            <span>EXPLORE BY CURIOSITY</span>

            <h2>What interests you today?</h2>
          </div>

          <a
            href="#/discover"
            className="home-section-link"
          >
            Explore everything

            <AppIcon
              name="arrow-right"
              size={15}
            />
          </a>
        </div>

        <div className="home-category-grid">
          {EXPERIENCE_CATEGORIES.map(
            (category, index) => {
              const icons = {
                intelligence: "bot",
                creativity: "palette",
                agents: "layers",
                vision: "compass",
                audio: "flask",
                worlds: "orbit",
              } as const;

              return (
                <a
                  key={category.id}
                  href={`#/discover?category=${category.id}`}
                  className={[
                    "home-category-card",
                    `home-category-card--${category.id}`,
                  ].join(" ")}
                >
                  <span className="home-category-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="home-category-icon">
                    <AppIcon
                      name={icons[category.id]}
                      size={22}
                    />
                  </span>

                  <span className="home-category-name">
                    {category.label}
                  </span>

                  <span className="home-category-description">
                    {category.description}
                  </span>

                  <span className="home-category-tagline">
                    {category.tagline}
                  </span>

                  <span className="home-category-arrow">
                    <AppIcon
                      name="arrow-right"
                      size={17}
                    />
                  </span>
                </a>
              );
            },
          )}
        </div>
      </section>

      {/* Flagship experiences */}

      <section className="home-section home-flagship-section">
        <div className="home-section-heading">
          <div>
            <span>THE WONDERLAB UNIVERSE</span>

            <h2>Three ways to explore AI.</h2>
          </div>

          <a
            href="#/discover"
            className="home-section-link"
          >
            All experiences
            <AppIcon
              name="arrow-right"
              size={15}
            />
          </a>
        </div>

        <div className="home-experience-grid">
          {FLAGSHIP_EXPERIENCES.map(
            (experience) => (
              <ExperienceCard
                key={experience.id}
                experience={experience}
                onOpen={setPreviewExperience}
              />
            ),
          )}
        </div>
      </section>

      {/* Experience preview */}

      <ExperiencePreviewDialog
        experience={previewExperience}
        onClose={() => setPreviewExperience(null)}
      />
    </div>
  );
}