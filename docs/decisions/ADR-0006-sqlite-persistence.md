
# ADR-0006: SQLite Persistence

- Status: Accepted
- Date: 2026-12-21

## Context

WonderLab needs durable local storage while preserving its local-first
and offline-capable architecture.

The initial implementation should remain lightweight and avoid introducing
an external database server.

## Decision

Use SQLite as the initial structured persistence store.

- JDBC access through the Xerial SQLite driver.
- Spring JDBC for database operations.
- Flyway for schema migrations.
- One application database initially.
- Database location defaults to `~/.wonderlab/data/wonderlab.sqlite3`.
- `WONDERLAB_DATA_DIR` can override the data directory.
- Enable foreign-key enforcement.
- Enable WAL journal mode.
- Use a 5-second busy timeout.
- Disable Flyway clean operations.

Migration scripts are owned by the SQLite persistence adapter and stored
under `classpath:db/migration`.

The initial migration creates the `app_settings` table.

## Architectural boundaries

Domain modules must not depend on SQLite, JDBC or Flyway.

Persistence adapters implement infrastructure concerns and depend inward
on domain contracts.

No JPA or Hibernate is introduced at this stage.

## Consequences

SQLite supports a simple local deployment without a database server.

Its single-writer behavior is acceptable for the initial single-user,
single-application-process deployment.

Concurrent multi-process writes and remote shared database access are
not initial requirements.
