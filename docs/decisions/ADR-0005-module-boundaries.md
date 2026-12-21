
# ADR-0005: Logical Module Boundaries and Verification

- Status: Accepted
- Date: 2026-12-21

## Context

WonderLab uses a Gradle multi-project build to establish
physical compile-time boundaries.

Physical project boundaries alone do not fully express
the logical module structure or prevent all unwanted
package-level dependencies.

## Decision

Use Spring Modulith 2.2.0 to describe and verify
logical application modules.

The application root package is:

com.wonderlab.app

The logical modules are:

- conversation
- spaces
- workspace
- provider
- intelligence
- web
- persistence
- ollama

Each module declares its allowed dependencies
using package-level ApplicationModule metadata.

The module root package is its public API.

Sub-packages are internal by default.

Spring Modulith architecture verification runs
as part of the backend test suite.

## Dependency Direction

- Intelligence may depend on Conversation, Spaces,
  Workspace and Provider.
- Web may depend on Conversation, Spaces, Workspace
  and Intelligence.
- Persistence may depend on Conversation, Spaces
  and Workspace.
- Ollama may depend on Provider.
- Conversation, Spaces, Workspace and Provider
  have no cross-module dependencies.

## Consequences

Positive:
- Logical boundaries are executable rules.
- Internal implementation packages are protected.
- Circular module dependencies are detected.
- Dependency violations fail automated tests.

Negative:
- Module dependencies must be deliberately maintained.
- Cross-module APIs need explicit design.

## Scope

This decision establishes architecture verification.

It does not introduce domain services, persistence
implementations, provider integrations or business
use cases. Those will be implemented in subsequent
feature slices.
