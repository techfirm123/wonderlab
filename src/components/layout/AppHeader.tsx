import StatusBadge, {
  type ConnectionStatus,
} from "../ui/StatusBadge";

import type { AppRoute } from "../../types/navigation";
import { ROUTE_METADATA } from "../../types/navigation";

interface AppHeaderProps {
  activeRoute: AppRoute;
  connection: ConnectionStatus;
}

export default function AppHeader({
  activeRoute,
  connection,
}: AppHeaderProps) {
  const metadata = ROUTE_METADATA[activeRoute];

  const connectionLabel = {
    checking: "Connecting",
    connected: "Desktop connected",
    unavailable: "Desktop unavailable",
  }[connection];

  return (
    <header className="workspace-header">
      <div className="workspace-header-title">
        <span className="workspace-eyebrow">
          {metadata.section}
        </span>

        <h1>{metadata.title}</h1>

        <p>{metadata.description}</p>
      </div>

      <div className="workspace-header-status">
        <span className="local-first-indicator">
          <span className="local-first-dot" />
          LOCAL FIRST
        </span>

        <StatusBadge
          status={connection}
          label={connectionLabel}
        />
      </div>
    </header>
  );
}