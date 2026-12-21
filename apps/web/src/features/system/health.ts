
import { apiGet } from "../../lib/api";

export type HealthStatus = "UP" | "DOWN";

export interface HealthResponse {
  status: HealthStatus;
  liveness: {
    status: HealthStatus;
  };
  readiness: {
    status: HealthStatus;
    database: {
      status: HealthStatus;
    };
  };
}

export function fetchHealth(signal?: AbortSignal) {
  return apiGet<HealthResponse>("/api/v1/health", signal);
}
