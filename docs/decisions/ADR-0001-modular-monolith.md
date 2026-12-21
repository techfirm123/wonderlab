
# ADR-0001: Modular Monolith

- Status: Accepted
- Date: 2026-12-21

## Context

WonderLab requires multiple interconnected capabilities,
including conversations, Spaces, intelligence,
providers, memory and execution.

Independent service deployment would introduce
unnecessary infrastructure complexity initially.

However, a single unstructured application module
would make domain boundaries difficult to maintain.

## Decision

Implement the backend as a modular monolith
using a Gradle multi-project build.

Use one executable Spring Boot application.

Organise backend code into:

- Core product modules.
- Infrastructure adapter modules.
- An application composition root.

Each project has an explicit responsibility
and controlled dependencies.

## Consequences

Positive:
- Clear domain ownership.
- Independently testable modules.
- Enforced compile-time dependencies.
- Simple local deployment.
- Easier future module extraction.
- Lower operational complexity.

Negative:
- Requires dependency discipline.
- Cross-module changes need coordination.
- More initial build configuration.

Independent deployment is not part of
the initial architecture.
