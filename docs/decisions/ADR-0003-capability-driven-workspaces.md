
# ADR-0003: Capability-Driven Workspaces

- Status: Accepted
- Date: 2026-12-21

## Context

WonderLab must dynamically adapt its workspace
to the user's intention.

Allowing language models to generate arbitrary
frontend code would introduce security and
maintainability risks.

## Decision

Use a capability-driven workspace composition system.

The backend produces structured workspace definitions.

The frontend maintains an approved registry
of workspace capabilities and corresponding renderers.

The application validates workspace definitions
before rendering them.

## Initial Capability Candidates

- Conversation
- Research
- Document viewer
- Source explorer
- Task board
- Timeline
- Code workspace
- Experiment panel
- Data visualisation
- Artifact viewer

Capabilities are introduced incrementally.

## Consequences

Positive:
- Controlled adaptive interfaces.
- UI-independent intelligence.
- Reusable components.
- Versioned workspace contracts.

Negative:
- Requires capability registry maintenance.
- New workspace experiences require approved renderers.
