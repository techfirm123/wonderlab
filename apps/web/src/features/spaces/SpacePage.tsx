
import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  FolderKanban,
  Plus,
  Sparkles,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

const spaceNames: Record<string, string> = {
  "research-lab": "Research Lab",
  "learning-space": "Learning Space",
  "ideas-workspace": "Ideas Workspace",
};

export default function SpacePage() {
  const { spaceId } = useParams();
  const navigate = useNavigate();

  if (spaceId === "new") {
    return (
      <div className="space-page">
        <button
          type="button"
          className="back-link"
          onClick={() => navigate("/discover")}
        >
          <ArrowLeft size={16} /> Back to Discover
        </button>

        <div className="space-empty-state">
          <span className="space-empty-icon">
            <Plus size={25} />
          </span>
          <span className="content-eyebrow">YOUR NEXT ENVIRONMENT</span>
          <h1>Create a Space.</h1>
          <p>
            A Space gives an idea, goal or area of interest its
            own environment for conversations, knowledge,
            activities and progress.
          </p>
          <div className="space-feature-list">
            <span><Sparkles size={16} /> A purpose of its own</span>
            <span><FolderKanban size={16} /> Organised knowledge and artifacts</span>
            <span><Compass size={16} /> An adaptive workspace</span>
          </div>
          <div className="space-note">
            Space creation and persistence will be implemented
            with the Spaces backend module in a later milestone.
          </div>
        </div>
      </div>
    );
  }

  const name = spaceId ? spaceNames[spaceId] : undefined;

  if (!name) {
    return (
      <div className="space-page">
        <div className="space-empty-state">
          <span className="content-eyebrow">SPACE NOT FOUND</span>
          <h1>This Space isn't available.</h1>
          <button
            className="inline-action"
            type="button"
            onClick={() => navigate("/discover")}
          >
            Return to Discover <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-page">
      <button
        type="button"
        className="back-link"
        onClick={() => navigate("/discover")}
      >
        <ArrowLeft size={16} /> Back to Discover
      </button>

      <div className="space-detail-heading">
        <span className="large-experience-icon violet">
          <FolderKanban size={25} />
        </span>
        <span className="content-eyebrow">YOUR SPACE</span>
        <h1>{name}</h1>
        <p>
          A dedicated environment for your ideas, knowledge
          and ongoing work.
        </p>
      </div>

      <div className="coming-soon-panel">
        <Sparkles size={23} />
        <span className="content-eyebrow">SPACE FOUNDATION</span>
        <h2>Your workspace is taking shape.</h2>
        <p>
          Persistent Space content, conversations, objectives
          and artifacts will be connected in upcoming milestones.
        </p>
      </div>
    </div>
  );
}
