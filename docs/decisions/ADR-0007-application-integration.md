
# ADR-0007: Application Integration and Runtime Delivery

- Status: Accepted
- Date: 2026-12-21

## Context

WonderLab has separate React frontend and Spring Boot backend projects.
The application needs a unified local runtime without requiring Docker
or external infrastructure.

## Decision

Spring Boot is the application runtime and serves both:

- REST API endpoints under `/api/v1`.
- The production React application from classpath static resources.

Vite remains the frontend development server.

During development, Vite proxies `/api` requests to Spring Boot.

During production builds, Gradle invokes the frontend build and copies
the generated distribution into the Spring Boot application resources.

The application binds to the loopback interface.

## API conventions

- Version API routes under `/api/v1`.
- Return structured JSON responses.
- Include request correlation IDs using `X-Request-Id`.
- Return structured errors without exposing internal exception details.

## Health endpoints

- `/api/v1/health`: combined health.
- `/api/v1/health/live`: process liveness.
- `/api/v1/health/ready`: required infrastructure readiness.

Liveness must not depend on optional AI providers.

## Consequences

The user launches one local application runtime.

The frontend remains independently buildable and testable.

The API contract remains independent of frontend implementation details.
