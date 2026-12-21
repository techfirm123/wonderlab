
# ADR-0008: Workspace Domain Model

- Status: Accepted
- Date: 2026-12-21

## Context

WonderLab Spaces currently provide persistent containers
for user interests and work.

A Space needs a structured working environment that can
evolve independently from the Space's identity and
from the content created inside it.

The workspace architecture must support capability-driven
composition without allowing models to generate executable
frontend code.

## Decision

Introduce Workspace as a first-class domain concept
inside the existing workspace module.

### Identity and ownership

- Each Space has one default Workspace in the initial release.
- A Workspace has its own UUID identity.
- A Workspace references its owning Space using `spaceId`.
- The workspace domain module does not depend on the spaces module.
- Persistence will enforce the one-workspace-per-Space constraint.

### Workspace definition

A Workspace contains:

- Schema version.
- Workspace type.
- Ordered list of sections.
- Creation and update timestamps.

Each section contains:

- Stable section ID.
- Capability identifier.
- Display title.

Section order is represented by list order.

Capability identifiers are namespaced strings.
They identify approved frontend renderers and are not
executable instructions.

### Initial default workspace

The initial standard workspace contains:

- Overview (`space.overview`)
- Conversations (`space.conversations`)
- Objectives (`space.objectives`)
- Knowledge (`space.knowledge`)
- Artifacts (`space.artifacts`)

These identifiers establish the initial composition contract.
They do not imply that the underlying capabilities are
implemented in this milestone.

### Domain boundaries

Workspace stores composition metadata only.

Conversations, objectives, knowledge entries and artifacts
remain independent domain entities and will be associated
with a Space through their own domain models.

Workspace does not store those entities as embedded JSON.

### Schema evolution

- Workspace definitions are versioned.
- Schema versions must be positive.
- A definition update cannot downgrade the schema version.
- The initial schema version is 1.

## Consequences

Positive:

- Workspace identity is independent of Space identity.
- Workspace composition can evolve without changing Space.
- The domain remains independent of Spring and persistence.
- Capability identifiers provide a controlled rendering contract.
- Future workspace types can be introduced without changing
  the core ownership model.

Trade-offs:

- The persistence layer must enforce one default Workspace
  per Space.
- Frontend renderers must explicitly support capability IDs.
- Schema evolution requires deliberate migration and
  compatibility handling.
