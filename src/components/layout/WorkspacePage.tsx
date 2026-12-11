import BrandMark from "../brand/BrandMark";
import AppIcon from "../ui/AppIcon";

import HomePage from "../../features/home/HomePage";
import DiscoverPage from "../../features/discover/DiscoverPage";
import SettingsPage from "../../features/settings/SettingsPage";

import PatternObservatoryPage from "../../features/experiences/pattern-observatory/PatternObservatoryPage";

import type {
  AppRoute,
} from "../../types/navigation";

import {
  ROUTE_METADATA,
} from "../../types/navigation";

interface WorkspacePageProps {
  route: AppRoute;
}

export default function WorkspacePage({
  route,
}: WorkspacePageProps) {
  if (route === "home") {
    return <HomePage />;
  }

  if (route === "discover") {
    return <DiscoverPage />;
  }

  if (route === "settings") {
    return <SettingsPage />;
  }

  if (route === "pattern-observatory") {
    return <PatternObservatoryPage />;
  }

  const metadata = ROUTE_METADATA[route];

  return (
    <div className="workspace-page">
      <section className="destination-panel">
        <div className="destination-panel-content">
          <div className="destination-panel-icon">
            <AppIcon
              name={metadata.icon}
              size={27}
              strokeWidth={1.5}
            />
          </div>

          <span className="destination-eyebrow">
            WONDERLAB EXPLORATION
          </span>

          <h2>{metadata.headline}</h2>

          <p>{metadata.summary}</p>

          <div className="destination-status">
            <span className="destination-status-dot" />
            <span>Taking shape</span>
          </div>
        </div>

        <div className="destination-panel-artwork">
          <div className="destination-artwork-glow" />
          <BrandMark size={116} />
        </div>
      </section>

      <section className="milestone-panel">
        <div className="milestone-icon">
          <AppIcon
            name="layers"
            size={21}
          />
        </div>

        <div className="milestone-content">
          <span className="milestone-eyebrow">
            WHAT'S COMING INTO FOCUS
          </span>

          <h3>{metadata.nextMilestone}</h3>

          <p>
            This destination will gain its complete
            interactive experience as WonderLab's
            platform foundation evolves.
          </p>
        </div>

        <span className="milestone-code">
          {metadata.milestoneCode}
        </span>
      </section>

      <div className="workspace-note">
        <AppIcon
          name="sparkles"
          size={15}
        />

        <span>
          Explore without limits. Experiment without fear.
          Discover the unexpected.
        </span>
      </div>
    </div>
  );
}