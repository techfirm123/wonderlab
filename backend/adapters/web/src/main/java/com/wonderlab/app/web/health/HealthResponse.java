
package com.wonderlab.app.web.health;

public record HealthResponse(
    HealthStatus status,
    ComponentHealth liveness,
    ReadinessHealth readiness
) {
    public record ComponentHealth(
        HealthStatus status
    ) {}

    public record ReadinessHealth(
        HealthStatus status,
        DatabaseHealth database
    ) {}

    public record DatabaseHealth(
        HealthStatus status
    ) {}
}
