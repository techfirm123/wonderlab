
# ADR-0001: Modular Monolith

- Status: Accepted
- Date: 2026-12-21

## Context

WonderLab requires multiple interconnected capabilities,
including conversations, Spaces, intelligence,
providers, memory and execution.

Deploying these independently at the beginning
would create unnecessary infrastructure complexity.

## Decision

Implement the backend as a modular monolith.

Use explicit domain and application boundaries
within a single Spring Boot application.

Start with one Gradle application module.

## Consequences

Positive:
- Simple development and deployment.
- Easier integration testing.
- Local-first operation.
- Clear domain ownership.
- Lower operational complexity.

Negative:
- Requires discipline to enforce boundaries.
- Independent deployment is not initially possible.

Gradle module extraction can be considered
when actual requirements justify it.
