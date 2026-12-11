import type { ReactNode } from "react";

export type AppIconName =
  | "home"
  | "compass"
  | "flask"
  | "bot"
  | "palette"
  | "orbit"
  | "bookmark"
  | "settings"
  | "search"
  | "sparkles"
  | "panel-close"
  | "panel-open"
  | "chevron-right"
  | "arrow-right"
  | "layers"
  | "database";

interface AppIconProps {
  name: AppIconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

const iconContent: Record<AppIconName, ReactNode> = {
  home: (
    <path d="M3 10.5L12 3l9 7.5V21h-6v-7h-6v7H3V10.5Z" />
  ),

  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m16.2 7.8-2.7 5.7-5.7 2.7 2.7-5.7 5.7-2.7Z" />
    </>
  ),

  flask: (
    <>
      <path d="M9 3h6M10 3v7L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 10V3" />
      <path d="M7 16h10M9 13h6" />
    </>
  ),

  bot: (
    <>
      <rect x="4" y="8" width="16" height="12" rx="3" />
      <path d="M12 4v4M9 13h.01M15 13h.01M9 17h6" />
      <path d="M4 12H2M22 12h-2" />
    </>
  ),

  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18h1.3a2.7 2.7 0 0 0 2.1-4.4 1.8 1.8 0 0 1 1.4-2.9h1.1A3.1 3.1 0 0 0 21 10.6C20.2 6.2 16.4 3 12 3Z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="10" cy="7.5" r="1" />
      <circle cx="15" cy="7.5" r="1" />
    </>
  ),

  orbit: (
    <>
      <circle cx="12" cy="12" r="2" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-35 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(35 12 12)" />
    </>
  ),

  bookmark: (
    <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z" />
  ),

  settings: (
    <>
      <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
      <path d="m19.4 15 .1.1a2 2 0 1 1-2.8 2.8l-.1-.1a2 2 0 0 0-3.4 1.4v.3a2 2 0 1 1-4 0v-.2a2 2 0 0 0-3.4-1.5l-.1.1A2 2 0 1 1 3 15.1l.1-.1a2 2 0 0 0-1.4-3.4h-.2a2 2 0 1 1 0-4h.2a2 2 0 0 0 1.5-3.4L3 4.1A2 2 0 1 1 5.8 1.3l.1.1a2 2 0 0 0 3.4-1.4v-.2a2 2 0 1 1 4 0V0a2 2 0 0 0 3.4 1.5l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a2 2 0 0 0 1.4 3.4h.2a2 2 0 1 1 0 4h-.2a2 2 0 0 0-1.5 3.3Z" transform="translate(2 2) scale(.83)" />
    </>
  ),

  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 5 5" />
    </>
  ),

  sparkles: (
    <>
      <path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z" />
      <path d="m19 2 .9 2.1L22 5l-2.1.9L19 8l-.9-2.1L16 5l2.1-.9L19 2Z" />
    </>
  ),

  "panel-close": (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16M16 9l-3 3 3 3" />
    </>
  ),

  "panel-open": (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16M15 9l3 3-3 3" />
    </>
  ),

  "chevron-right": (
    <path d="m9 18 6-6-6-6" />
  ),

  "arrow-right": (
    <path d="M5 12h14m-7-7 7 7-7 7" />
  ),

  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
    </>
  ),

  database: (
    <>
      <ellipse cx="12" cy="5" rx="8.5" ry="3" />
      <path d="M3.5 5v14c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3V5" />
      <path d="M3.5 12c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3" />
    </>
  ),
};

export default function AppIcon({
  name,
  size = 19,
  strokeWidth = 1.7,
  className,
}: AppIconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {iconContent[name]}
    </svg>
  );
}