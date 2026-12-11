import AppIcon from "../../components/ui/AppIcon";

import type {
  ArtworkVariant,
} from "./experience.types";

interface ExperienceArtworkProps {
  variant: ArtworkVariant;
  className?: string;
}

const artworkIcons = {
  intelligence: "bot",
  creativity: "palette",
  agents: "layers",
  vision: "compass",
  audio: "flask",
  worlds: "orbit",
} as const;

const artworkLabels = {
  intelligence: "Intelligence",
  creativity: "Creativity",
  agents: "Agents",
  vision: "Vision",
  audio: "Audio",
  worlds: "Worlds",
} as const;

export default function ExperienceArtwork({
  variant,
  className = "",
}: ExperienceArtworkProps) {
  return (
    <div
      className={[
        "experience-artwork",
        `experience-artwork--${variant}`,
        className,
      ].join(" ")}
      aria-label={`${artworkLabels[variant]} artwork`}
      role="img"
    >
      <div className="experience-artwork-orbit" />

      <div className="experience-artwork-glow" />

      <div className="experience-artwork-icon">
        <AppIcon
          name={artworkIcons[variant]}
          size={45}
          strokeWidth={1.3}
        />
      </div>

      <span className="experience-artwork-caption">
        {artworkLabels[variant].toUpperCase()}
      </span>
    </div>
  );
}