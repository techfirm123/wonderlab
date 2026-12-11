export type ConnectionStatus =
  | "checking"
  | "connected"
  | "unavailable";

interface StatusBadgeProps {
  status: ConnectionStatus;
  label: string;
}

export default function StatusBadge({
  status,
  label,
}: StatusBadgeProps) {
  return (
    <span
      className={`status-badge status-badge--${status}`}
      role="status"
      aria-live="polite"
    >
      <span className="status-badge-dot" />
      {label}
    </span>
  );
}