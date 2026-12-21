
# WonderLab

**Your personal universe of intelligence.**

WonderLab is a personal, adaptive AI-powered environment
that helps people discover, explore, create and accomplish things.

## Product vision

Start with curiosity. Explore possibilities.
Create something meaningful. Accomplish more with intelligence.

### Four experiences

- **Discover** — Find ideas, possibilities and connections.
- **Explore** — Research and understand deeply.
- **Create** — Turn knowledge into useful artifacts.
- **Accomplish** — Plan, execute and delegate work.

## Core concept: Dynamic Spaces

A Space is an adaptive environment created around
a person's intention.

It can contain objectives, conversations, research,
activities, knowledge, artifacts and execution history.

Spaces are first-class domain entities, not chat sessions.

## Engineering direction

| Area | Technology |
|---|---|
| Language | Java 21 |
| Backend | Spring Boot |
| AI integration | Spring AI + provider adapters |
| Build | Gradle |
| Frontend | React + TypeScript |
| Frontend tooling | Vite + pnpm |
| Database | SQLite |
| Migrations | Flyway |
| Initial local AI | Ollama |
| Communication | REST + SSE |

## Architecture principles

1. Local-first operation.
2. Provider-independent intelligence.
3. Modular monolith.
4. UI-independent intelligence runtime.
5. Capability-driven adaptive workspaces.
6. User-controlled data and permissions.
7. No silent cloud execution.
8. Incremental, independently testable development.

## Repository structure

- `apps/web` — React application.
- `backend` — Spring Boot application.
- `contracts` — API contracts.
- `docs/architecture` — Architecture documentation.
- `docs/decisions` — Architecture Decision Records.

## Development status

Currently establishing the engineering foundation.

See `docs/architecture/overview.md` for the
initial architectural direction.
