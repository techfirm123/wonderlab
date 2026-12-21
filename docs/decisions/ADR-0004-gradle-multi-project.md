
# ADR-0004: Gradle Multi-Project Architecture

- Status: Accepted
- Date: 2026-12-21

## Context

WonderLab is a modular monolith with multiple
business capabilities and infrastructure adapters.

A single Gradle project would not provide
sufficient compile-time separation.

## Decision

Use Gradle multi-project builds.

The initial projects are:

### Application
- app

### Core Modules
- modules:conversation
- modules:spaces
- modules:workspace
- modules:provider
- modules:intelligence

### Infrastructure Adapters
- adapters:web
- adapters:persistence-sqlite
- adapters:provider-ollama

The app project is the composition root.

All projects are packaged into one executable
Spring Boot application.

Java 21 toolchains are configured centrally.

## Dependency Rules

1. No circular project dependencies.
2. Infrastructure adapters depend on core contracts.
3. Core modules must not depend on infrastructure.
4. The application module composes all required projects.
5. Module internals must not be exposed unnecessarily.

## Consequences

Positive:
- Compile-time dependency boundaries.
- Independent module testing.
- Clear project ownership.
- Controlled architecture evolution.

Negative:
- More build configuration.
- Dependency graph maintenance.
- Additional project setup.

## Future Considerations

Introduce Spring Modulith or equivalent
architecture verification when the initial
module boundaries are established.

Do not introduce JPMS module-info.java
as part of the initial implementation.
