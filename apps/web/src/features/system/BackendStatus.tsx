
import { useEffect, useState } from "react";
import { fetchHealth, type HealthStatus } from "./health";

type ConnectionState = "checking" | "online" | "offline";

export default function BackendStatus() {
  const [state, setState] = useState<ConnectionState>("checking");
  const [database, setDatabase] = useState<HealthStatus | null>(null);

  useEffect(() => {
    let active = true;
    let controller: AbortController | undefined;

    async function checkHealth() {
      controller?.abort();
      controller = new AbortController();

      try {
        const response = await fetchHealth(controller.signal);

        if (!active) return;

        setState(
          response.data.status === "UP" ? "online" : "offline",
        );
        setDatabase(response.data.readiness.database.status);
      } catch {
        if (!active) return;

        setState("offline");
        setDatabase(null);
      }
    }

    void checkHealth();

    const interval = window.setInterval(() => {
      void checkHealth();
    }, 30_000);

    return () => {
      active = false;
      controller?.abort();
      window.clearInterval(interval);
    };
  }, []);

  const presentation = {
    checking: {
      label: "Checking system",
      color: "#e9bd78",
    },
    online: {
      label: "System online",
      color: "#81d4b1",
    },
    offline: {
      label: "System unavailable",
      color: "#e58c8c",
    },
  }[state];

  const title =
    database === null
      ? presentation.label
      : `${presentation.label} · Database ${database.toLowerCase()}`;

  return (
    <div
      title={title}
      aria-label={title}
      role="status"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        padding: "6px 9px",
        border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: 7,
        color: "#aab0bf",
        fontSize: 10,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: presentation.color,
          boxShadow: `0 0 9px ${presentation.color}55`,
        }}
      />
      {presentation.label}
    </div>
  );
}
