
import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Bell,
  Compass,
  FlaskConical,
  Layers3,
  Lightbulb,
  Plus,
  Search,
  Sparkles,
  Target,
  WandSparkles,
} from "lucide-react";
import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";
import BackendStatus from "../../features/system/BackendStatus";

const primaryNavigation = [
  { label: "Discover", path: "/discover", icon: Compass },
  { label: "Explore", path: "/explore", icon: Lightbulb },
  { label: "Create", path: "/create", icon: WandSparkles },
  { label: "Accomplish", path: "/accomplish", icon: Target },
];

const spaces = [
  { id: "research-lab", name: "Research Lab", color: "violet" },
  { id: "learning-space", name: "Learning Space", color: "blue" },
  { id: "ideas-workspace", name: "Ideas Workspace", color: "amber" },
];

export default function AppShell() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = search.trim();

    if (!query) {
      navigate("/explore");
      return;
    }

    navigate(`/explore?q=${encodeURIComponent(query)}`);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/discover" className="brand">
          <span className="brand-mark">
            <FlaskConical size={21} strokeWidth={1.8} />
          </span>

          <span className="brand-copy">
            <strong>WonderLab</strong>
            <small>Your universe of intelligence</small>
          </span>
        </NavLink>

        <div className="sidebar-section">
          <span className="section-label">YOUR UNIVERSE</span>

          <nav className="primary-nav" aria-label="Primary navigation">
            {primaryNavigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `nav-item${isActive ? " active" : ""}`
                }
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
                {label === "Discover" && (
                  <span className="nav-indicator" />
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-section spaces-section">
          <div className="section-heading">
            <span className="section-label">YOUR SPACES</span>
            <button
              className="icon-button subtle"
              type="button"
              aria-label="Create a Space"
              onClick={() => navigate("/spaces/new")}
            >
              <Plus size={16} />
            </button>
          </div>

          <nav className="space-nav" aria-label="Your Spaces">
            {spaces.map((space) => (
              <NavLink
                key={space.id}
                to={`/spaces/${space.id}`}
                className={({ isActive }) =>
                  `space-link${isActive ? " active" : ""}`
                }
              >
                <span className={`space-dot ${space.color}`} />
                {space.name}
              </NavLink>
            ))}
          </nav>

          <button
            className="text-action"
            type="button"
            onClick={() => navigate("/spaces/new")}
          >
            <Plus size={15} />
            Create a Space
          </button>
        </div>

        <div className="sidebar-spacer" />

        <div className="sidebar-promo">
          <div className="promo-icon">
            <Sparkles size={17} />
          </div>
          <strong>A world of possibilities</strong>
          <p>Your curiosity is the starting point.</p>
          <span className="promo-decoration">✳</span>
        </div>

        <div className="profile-area">
          <div className="avatar">W</div>
          <div className="profile-copy">
            <strong>My WonderLab</strong>
            <small>Personal workspace</small>
          </div>
          <ArrowUpRight size={15} className="profile-arrow" />
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <Layers3 size={15} />
            <span>Personal workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>WonderLab</strong>
          </div>

          <div className="topbar-actions">
            <form className="global-search" onSubmit={handleSearch}>
              <Search size={16} />
              <input
                aria-label="Search WonderLab"
                placeholder="Search or ask anything..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <kbd>↵</kbd>
            </form>

            <BackendStatus />

            <button
              className="icon-button notification-button"
              type="button"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={18} />
            </button>

            <div className="topbar-avatar">W</div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
