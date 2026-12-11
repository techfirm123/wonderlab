import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import AppIcon, {
  type AppIconName,
} from "../../components/ui/AppIcon";

import ExperienceArtwork from "../catalogue/ExperienceArtwork";

import ExperiencePreviewDialog from "../experiences/ExperiencePreviewDialog";

import {
  EXPERIENCE_CATALOGUE,
  EXPERIENCE_CATEGORIES,
} from "../catalogue/experience.catalogue";

import type {
  ExperienceCategoryId,
  ExperienceSummary,
} from "../catalogue/experience.types";

import "./DiscoverPage.css";


type CategoryFilter = ExperienceCategoryId | "all";

type CollectionFilter =
  | "all"
  | "flagship"
  | "other";

type SortOrder = "recommended" | "az";

interface DiscoverFilters {
  query: string;
  category: CategoryFilter;
  collection: CollectionFilter;
  sort: SortOrder;
}

const sessionBookmarks = new Set<string>();


const CATEGORY_ICONS: Record<
  ExperienceCategoryId,
  AppIconName
> = {
  intelligence: "bot",
  creativity: "palette",
  agents: "layers",
  vision: "compass",
  audio: "flask",
  worlds: "orbit",
};

const FEATURED_EXHIBITIONS = [
  {
    id: "intelligence",
    eyebrow: "EXHIBITION 01",
    title: "The Nature of Intelligence",
    description:
      "Explore how different AI models interpret challenges, express ideas and approach problems.",
    category: "intelligence",
  },
  {
    id: "agents",
    eyebrow: "EXHIBITION 02",
    title: "The Art of Collaboration",
    description:
      "Discover how specialized intelligent agents can coordinate and work towards shared objectives.",
    category: "agents",
  },
  {
    id: "creativity",
    eyebrow: "EXHIBITION 03",
    title: "Beyond Imagination",
    description:
      "Enter a creative space where stories, characters and entirely new worlds begin.",
    category: "creativity",
  },
] as const;

function readFiltersFromHash(): DiscoverFilters {
  const defaults: DiscoverFilters = {
    query: "",
    category: "all",
    collection: "all",
    sort: "recommended",
  };

  if (typeof window === "undefined") {
    return defaults;
  }

  const hash = window.location.hash;
  const queryStart = hash.indexOf("?");

  if (queryStart < 0) {
    return defaults;
  }

  const params = new URLSearchParams(
    hash.slice(queryStart + 1),
  );

  const categoryValue =
    params.get("category") ?? "all";

  const category = EXPERIENCE_CATEGORIES.some(
    (item) => item.id === categoryValue,
  )
    ? (categoryValue as ExperienceCategoryId)
    : "all";

  const collectionValue = params.get("collection");

  const collection: CollectionFilter =
    collectionValue === "flagship" ||
      collectionValue === "other"
      ? collectionValue
      : "all";

  const sort: SortOrder =
    params.get("sort") === "az"
      ? "az"
      : "recommended";

  return {
    query: params.get("q") ?? "",
    category,
    collection,
    sort,
  };
}

function updateDiscoverUrl(
  filters: DiscoverFilters,
): void {
  const params = new URLSearchParams();

  if (filters.query.trim()) {
    params.set("q", filters.query.trim());
  }

  if (filters.category !== "all") {
    params.set("category", filters.category);
  }

  if (filters.collection !== "all") {
    params.set("collection", filters.collection);
  }

  if (filters.sort !== "recommended") {
    params.set("sort", filters.sort);
  }

  const suffix = params.toString();

  const target =
    `${window.location.pathname}` +
    `${window.location.search}` +
    `#/discover${suffix ? `?${suffix}` : ""}`;

  window.history.replaceState(null, "", target);
}

function getFilteredExperiences(
  filters: DiscoverFilters,
): ExperienceSummary[] {
  const normalizedQuery =
    filters.query.trim().toLowerCase();

  const results = EXPERIENCE_CATALOGUE.filter(
    (experience) => {
      const matchesCategory =
        filters.category === "all" ||
        experience.category === filters.category;

      const matchesCollection =
        filters.collection === "all" ||
        (filters.collection === "flagship"
          ? experience.isFlagship
          : !experience.isFlagship);

      const searchableText = [
        experience.title,
        experience.tagline,
        experience.description,
        experience.categoryLabel,
        experience.stageLabel,
        ...experience.discoveries,
      ]
        .join(" ")
        .toLowerCase();

      const matchesQuery =
        !normalizedQuery ||
        searchableText.includes(normalizedQuery);

      return (
        matchesCategory &&
        matchesCollection &&
        matchesQuery
      );
    },
  );

  if (filters.sort === "az") {
    return [...results].sort(
      (a, b) => a.title.localeCompare(b.title),
    );
  }

  // Preserve the curated order in the catalogue.
  return results;
}

function ExperienceCard({
  experience,
  bookmarked,
  onPreview,
  onBookmark,
}: {
  experience: ExperienceSummary;
  bookmarked: boolean;
  onPreview: (experience: ExperienceSummary) => void;
  onBookmark: (experience: ExperienceSummary) => void;
}) {
  return (
    <article className="museum-experience-card">
      <button
        type="button"
        className="museum-experience-open"
        onClick={() => onPreview(experience)}
        aria-label={`Preview ${experience.title}`}
      >
        <ExperienceArtwork
          variant={experience.artwork}
          className="museum-card-artwork"
        />

        <span className="museum-card-meta">
          <span>{experience.categoryLabel}</span>
          <span>{experience.phaseLabel}</span>
        </span>

        <h3>{experience.title}</h3>

        <p>{experience.tagline}</p>

        <span className="museum-card-view">
          Explore experience
          <AppIcon name="arrow-right" size={15} />
        </span>
      </button>

      <button
        type="button"
        className={`museum-bookmark ${bookmarked ? "museum-bookmark--active" : ""
          }`}
        onClick={() => onBookmark(experience)}
        aria-pressed={bookmarked}
        aria-label={
          bookmarked
            ? `Remove ${experience.title} from saved discoveries`
            : `Save ${experience.title} to discoveries`
        }
        title={
          bookmarked
            ? "Remove bookmark"
            : "Save discovery"
        }
      >
        <AppIcon name="bookmark" size={17} />
      </button>
    </article>
  );
}

export default function DiscoverPage() {
  const [filters, setFilters] =
    useState<DiscoverFilters>(readFiltersFromHash);

  const [searchInput, setSearchInput] =
    useState(filters.query);

  const [previewExperience, setPreviewExperience] =
    useState<ExperienceSummary | null>(null);
  const [bookmarkedIds, setBookmarkedIds] =
    useState<Set<string>>(
      () => new Set(sessionBookmarks),
    );

  const [bookmarkMessage, setBookmarkMessage] =
    useState("");

  useEffect(() => {
    function synchronizeFromUrl() {
      const nextFilters = readFiltersFromHash();

      setFilters(nextFilters);
      setSearchInput(nextFilters.query);
    }

    window.addEventListener(
      "hashchange",
      synchronizeFromUrl,
    );

    return () => {
      window.removeEventListener(
        "hashchange",
        synchronizeFromUrl,
      );
    };
  }, []);

  const filteredExperiences = useMemo(
    () => getFilteredExperiences(filters),
    [filters],
  );

  const flagshipCount = useMemo(
    () =>
      EXPERIENCE_CATALOGUE.filter(
        (experience) => experience.isFlagship,
      ).length,
    [],
  );

  function updateFilters(
    changes: Partial<DiscoverFilters>,
  ) {
    const next = {
      ...filters,
      ...changes,
    };

    setFilters(next);
    updateDiscoverUrl(next);
  }

  function handleSearch(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    updateFilters({
      query: searchInput.trim(),
    });
  }

  function clearFilters() {
    const defaults: DiscoverFilters = {
      query: "",
      category: "all",
      collection: "all",
      sort: "recommended",
    };

    setFilters(defaults);
    setSearchInput("");

    updateDiscoverUrl(defaults);
  }

  function toggleBookmark(
    experience: ExperienceSummary,
  ) {
    const wasBookmarked =
      sessionBookmarks.has(experience.id);

    if (wasBookmarked) {
      sessionBookmarks.delete(experience.id);
    } else {
      sessionBookmarks.add(experience.id);
    }

    setBookmarkedIds(new Set(sessionBookmarks));

    setBookmarkMessage(
      wasBookmarked
        ? `${experience.title} removed from this session's saved discoveries.`
        : `${experience.title} added to this session's saved discoveries.`,
    );
  }

  function openExhibition(
    category: ExperienceCategoryId,
  ) {
    updateFilters({
      category,
      query: "",
    });

    setSearchInput("");

    document.getElementById(
      "museum-catalogue",
    )?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.category !== "all" ||
    filters.collection !== "all" ||
    filters.sort !== "recommended";

  return (
    <div className="discover-page">

      {/* Intro */}

      <section className="museum-intro">
        <div className="museum-intro-copy">
          <span className="museum-eyebrow">
            THE DISCOVERY MUSEUM
          </span>

          <h2>
            A world of wonder
            <br />
            awaits discovery.
          </h2>

          <p>
            Explore extraordinary AI capabilities,
            interactive exhibitions and unexpected
            possibilities. Follow your curiosity.
          </p>
        </div>

        <div className="museum-intro-art">
          <div className="museum-intro-orbit museum-intro-orbit-one" />
          <div className="museum-intro-orbit museum-intro-orbit-two" />

          <div className="museum-intro-spark">
            <AppIcon name="sparkles" size={52} />
          </div>

          <span>ENTER THE UNKNOWN</span>
        </div>
      </section>

      {/* Museum overview */}

      <section className="museum-overview">
        <div>
          <strong>{EXPERIENCE_CATALOGUE.length}</strong>
          <span>Curated experiences</span>
        </div>

        <div>
          <strong>{EXPERIENCE_CATEGORIES.length}</strong>
          <span>Curiosity collections</span>
        </div>

        <div>
          <strong>{flagshipCount}</strong>
          <span>Flagship experiences</span>
        </div>
      </section>

      {/* Featured exhibitions */}

      <section className="museum-section">
        <div className="museum-section-heading">
          <div>
            <span>CURATED FOR THE CURIOUS</span>
            <h2>Featured exhibitions</h2>
          </div>

          <p>
            Follow a theme and discover where it leads.
          </p>
        </div>

        <div className="museum-exhibition-grid">
          {FEATURED_EXHIBITIONS.map((exhibition) => {
            const category = EXPERIENCE_CATEGORIES.find(
              (item) => item.id === exhibition.category,
            );

            if (!category) {
              return null;
            }

            const icon = CATEGORY_ICONS[category.id];

            return (
              <button
                type="button"
                key={exhibition.id}
                className={`museum-exhibition-card museum-exhibition-card--${category.id}`}
                onClick={() =>
                  openExhibition(category.id)
                }
              >
                <span className="museum-exhibition-number">
                  {exhibition.eyebrow}
                </span>

                <span className="museum-exhibition-icon">
                  <AppIcon name={icon} size={25} />
                </span>

                <h3>{exhibition.title}</h3>

                <p>{exhibition.description}</p>

                <span className="museum-exhibition-action">
                  Explore exhibition
                  <AppIcon name="arrow-right" size={15} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Category filters */}

      <section className="museum-section">
        <div className="museum-section-heading">
          <div>
            <span>EXPLORE BY INTEREST</span>
            <h2>Choose your curiosity.</h2>
          </div>
        </div>

        <div className="museum-category-filter">
          <button
            type="button"
            className={
              filters.category === "all"
                ? "museum-category-filter--active"
                : ""
            }
            onClick={() =>
              updateFilters({ category: "all" })
            }
            aria-pressed={filters.category === "all"}
          >
            <AppIcon name="layers" size={16} />
            All discoveries
          </button>

          {EXPERIENCE_CATEGORIES.map((category) => (
            <button
              type="button"
              key={category.id}
              className={
                filters.category === category.id
                  ? "museum-category-filter--active"
                  : ""
              }
              onClick={() =>
                updateFilters({
                  category: category.id,
                })
              }
              aria-pressed={
                filters.category === category.id
              }
            >
              <AppIcon
                name={CATEGORY_ICONS[category.id]}
                size={16}
              />
              {category.label}
            </button>
          ))}
        </div>
      </section>

      {/* Catalogue */}

      <section
        className="museum-section museum-catalogue"
        id="museum-catalogue"
      >
        <div className="museum-section-heading museum-catalogue-heading">
          <div>
            <span>THE EXPERIENCE COLLECTION</span>
            <h2>Discover something extraordinary.</h2>

            <p>
              {filteredExperiences.length}{" "}
              {filteredExperiences.length === 1
                ? "experience"
                : "experiences"}{" "}
              found
              {bookmarkedIds.size > 0
                ? ` · ${bookmarkedIds.size} saved this session`
                : ""}
            </p>
          </div>

          <div className="museum-catalogue-controls">
            <label
              className="museum-sort-control"
              htmlFor="museum-sort"
            >
              <span>Sort</span>

              <select
                id="museum-sort"
                value={filters.sort}
                onChange={(event) =>
                  updateFilters({
                    sort: event.currentTarget
                      .value as SortOrder,
                  })
                }
              >
                <option value="recommended">
                  Recommended
                </option>

                <option value="az">
                  A to Z
                </option>
              </select>
            </label>
          </div>
        </div>

        <form
          className="museum-search"
          role="search"
          onSubmit={handleSearch}
        >
          <AppIcon name="search" size={19} />

          <input
            value={searchInput}
            onChange={(event) =>
              setSearchInput(event.currentTarget.value)
            }
            placeholder="Search experiences, capabilities and ideas..."
            aria-label="Search the experience collection"
          />

          {searchInput && (
            <button
              type="button"
              className="museum-search-clear"
              onClick={() => {
                setSearchInput("");
                updateFilters({ query: "" });
              }}
              aria-label="Clear search"
            >
              ×
            </button>
          )}

          <button
            type="submit"
            className="museum-search-submit"
          >
            Search
          </button>
        </form>

        <div className="museum-collection-filters">
          <button
            type="button"
            className={
              filters.collection === "all"
                ? "museum-collection-filter--active"
                : ""
            }
            onClick={() =>
              updateFilters({
                collection: "all",
              })
            }
          >
            All experiences
          </button>

          <button
            type="button"
            className={
              filters.collection === "flagship"
                ? "museum-collection-filter--active"
                : ""
            }
            onClick={() =>
              updateFilters({
                collection: "flagship",
              })
            }
          >
            Flagship
          </button>

          <button
            type="button"
            className={
              filters.collection === "other"
                ? "museum-collection-filter--active"
                : ""
            }
            onClick={() =>
              updateFilters({
                collection: "other",
              })
            }
          >
            Other discoveries
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              className="museum-clear-filters"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>

        {filteredExperiences.length > 0 ? (
          <div className="museum-experience-grid">
            {filteredExperiences.map((experience) => (
              <ExperienceCard
                key={experience.id}
                experience={experience}
                bookmarked={bookmarkedIds.has(experience.id)}
                onPreview={setPreviewExperience}
                onBookmark={toggleBookmark}
              />
            ))}
          </div>
        ) : (
          <div className="museum-empty-state">
            <div className="museum-empty-icon">
              <AppIcon name="search" size={27} />
            </div>

            <h3>No discoveries found.</h3>

            <p>
              Try another search or explore a different
              curiosity collection.
            </p>

            <button
              type="button"
              onClick={clearFilters}
            >
              Reset exploration
              <AppIcon
                name="arrow-right"
                size={15}
              />
            </button>
          </div>
        )}
      </section>

      <div
        className="museum-bookmark-announcement"
        aria-live="polite"
        role="status"
      >
        {bookmarkMessage}
      </div>

      <ExperiencePreviewDialog
        experience={previewExperience}
        onClose={() => setPreviewExperience(null)}
      />
    </div>
  );
}