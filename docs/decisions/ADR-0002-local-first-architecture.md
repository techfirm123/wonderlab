
# ADR-0002: Local-First Architecture

- Status: Accepted
- Date: 2026-12-21

## Context

WonderLab must preserve personal ownership of
AI providers, information and application data.

It must remain useful without cloud connectivity.

## Decision

The initial application runs locally.

SQLite is the primary persistence engine.

Ollama is the first AI provider.

Cloud providers are optional.

Every provider request must pass through
application-controlled execution policies.

There must be no silent cloud fallback.

## Consequences

Positive:
- Greater user control.
- Offline-capable core functionality.
- Reduced cloud dependency.
- Clear provider boundaries.

Negative:
- Users are responsible for local resources.
- Model availability and quality depend on hardware.
- Backup and local security require attention.
