import BrandMark from "../brand/BrandMark";
import AppIcon from "../ui/AppIcon";

import {
  NAVIGATION_GROUPS,
  type AppRoute,
} from "../../types/navigation";

interface SidebarProps {
  activeRoute: AppRoute;
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({
  activeRoute,
  collapsed,
  onToggle,
}: SidebarProps) {
  return (
    <aside
      className={`sidebar ${collapsed ? "sidebar--collapsed" : ""}`}
    >
      <div className="sidebar-brand-row">
        <a
          href="#/home"
          className="sidebar-brand"
          aria-label="WonderLab Home"
        >
          <BrandMark size={37} />

          {!collapsed && (
            <span className="sidebar-brand-copy">
              <strong>WonderLab</strong>
              <small>EXPLORE THE POSSIBILITIES</small>
            </span>
          )}
        </a>

        <button
          type="button"
          className="sidebar-toggle"
          onClick={onToggle}
          aria-label={
            collapsed
              ? "Expand navigation"
              : "Collapse navigation"
          }
          aria-expanded={!collapsed}
          title={
            collapsed
              ? "Expand navigation"
              : "Collapse navigation"
          }
        >
          <AppIcon
            name={collapsed ? "panel-open" : "panel-close"}
            size={18}
          />
        </button>
      </div>

      <nav
        className="sidebar-navigation"
        aria-label="Main navigation"
        style={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        {NAVIGATION_GROUPS.map((group) => (
          <section
            className="sidebar-group"
            key={group.label}
            style={
              group.placement === "bottom"
                ? {
                    marginTop: "auto",
                    marginBottom: 0,
                  }
                : undefined
            }
          >
            {!collapsed && (
              <h2 className="sidebar-group-label">
                {group.label}
              </h2>
            )}

            <div className="sidebar-group-items">
              {group.items.map((item) => {
                const active = activeRoute === item.route;

                return (
                  <a
                    key={item.route}
                    href={`#/${item.route}`}
                    className={[
                      "sidebar-item",
                      active ? "sidebar-item--active" : "",
                    ].join(" ")}
                    aria-current={active ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                  >
                    <span className="sidebar-item-icon">
                      <AppIcon name={item.icon} />
                    </span>

                    {!collapsed && (
                      <span className="sidebar-item-label">
                        {item.label}
                      </span>
                    )}

                    {collapsed && (
                      <span className="visually-hidden">
                        {item.label}
                      </span>
                    )}
                  </a>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      <div className="sidebar-footer">
        {!collapsed ? (
          <>
            <div className="sidebar-footer-mark">
              <AppIcon name="sparkles" size={16} />
            </div>

            <div className="sidebar-footer-copy">
              <strong>Stay curious.</strong>
              <span>Explore without limits.</span>
            </div>
          </>
        ) : (
          <span
            className="sidebar-footer-collapsed"
            title="Stay curious"
          >
            <AppIcon name="sparkles" />
          </span>
        )}
      </div>
    </aside>
  );
}