import { useEffect, useState } from "react";

import Sidebar from "./Sidebar";
import AppHeader from "./AppHeader";
import WorkspacePage from "./WorkspacePage";

import type {
  AppRoute,
} from "../../types/navigation";

import {
  isAppRoute,
} from "../../types/navigation";

import type {
  ConnectionStatus,
} from "../ui/StatusBadge";

interface AppShellProps {
  connection: ConnectionStatus;
}

function getCurrentRoute(): AppRoute {
  const hash = window.location.hash;

  const routeValue = hash
    .replace(/^#\/?/, "")
    .split("?")[0];

  return isAppRoute(routeValue)
    ? routeValue
    : "home";
}

export default function AppShell({
  connection,
}: AppShellProps) {
  const [activeRoute, setActiveRoute] =
    useState<AppRoute>(getCurrentRoute);

  const [sidebarCollapsed, setSidebarCollapsed] =
    useState(false);

  useEffect(() => {
    function handleNavigation() {
      setActiveRoute(getCurrentRoute());
    }

    if (!window.location.hash) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#/home`,
      );
    }

    handleNavigation();

    window.addEventListener(
      "hashchange",
      handleNavigation,
    );

    return () => {
      window.removeEventListener(
        "hashchange",
        handleNavigation,
      );
    };
  }, []);

  return (
    <div
      className={[
        "application-shell",
        sidebarCollapsed
          ? "application-shell--collapsed"
          : "",
      ].join(" ")}
    >
      <Sidebar
        activeRoute={activeRoute}
        collapsed={sidebarCollapsed}
        onToggle={() =>
          setSidebarCollapsed((current) => !current)
        }
      />

      <div className="application-workspace">
        <AppHeader
          activeRoute={activeRoute}
          connection={connection}
        />

        <main
          className="workspace-main"
          id="main-content"
        >
          <WorkspacePage route={activeRoute} />
        </main>
      </div>
    </div>
  );
}