
# WonderLab Architecture Overview

## 1. Architectural Style

WonderLab uses a local-first modular monolith.

The backend is a single Java application with explicit
domain boundaries.

The frontend is an independent React client served
by Spring Boot in production.

Microservices are deliberately excluded from the initial architecture.

## 2. Architectural Layers

### Experience Layer
- React application
- Navigation and application shell
- Conversations
- Dynamic Spaces
- Adaptive workspace renderer
- Artifact presentation

### Application Layer
- Use-case orchestration
- Request validation
- Transaction management
- Domain coordination

### Intelligence Layer
- Intent resolution
- Context assembly
- Reasoning coordination
- Planning
- Execution
- Memory

### Infrastructure Layer
- SQLite
- Flyway
- AI provider adapters
- Filesystem storage
- External tool integrations

## 3. Backend Domain Boundaries

The backend will evolve around these domains:

- Identity
- Conversation
- Space
- Workspace
- Intelligence
- Context
- Memory
- Provider
- Execution
- Artifact
- Activity
- Security

These are logical boundaries, not mandatory
independent Gradle modules.

## 4. Dependency Rules

1. Controllers depend on application services.
2. Application services coordinate domain operations.
3. Domain logic must not depend on infrastructure frameworks.
4. Infrastructure implements application/domain interfaces.
5. Provider-specific types must not leak into core domain contracts.
6. The intelligence runtime must not depend on React.

## 5. Application Runtime

Initial deployment:

1. Start the Java runtime.
2. Initialise Spring Boot.
3. Initialise local persistence.
4. Validate application readiness.
5. Serve the React application.
6. Expose REST APIs and SSE.
7. Open the browser.

The server binds to loopback only.

The selected local port must be communicated
through a runtime descriptor.

## 6. Dynamic Workspace Architecture

The backend produces a structured workspace definition.

The frontend validates and renders the definition
using registered capabilities.

The LLM must never generate executable frontend code.

Unknown capabilities must fail safely.

## 7. Provider Architecture

All AI provider requests pass through the provider gateway.

The gateway enforces:
- User execution mode.
- Data transfer policy.
- Model capabilities.
- Provider availability.
- Cost and resource constraints.

Cloud execution is prohibited when the applicable
policy does not permit it.

## 8. Persistence

SQLite is the initial persistence engine.

Flyway manages schema evolution.

Structured application data belongs in SQLite.

Larger artifacts and attachments are stored
in controlled filesystem locations.

## 9. Security

- Local-only network binding.
- Controlled credential storage.
- Explicit provider routing policies.
- Permission-based tool execution.
- User-controlled memory.
- Auditable consequential actions.
- Validated API contracts.

## 10. Evolution Strategy

The architecture should support future:

- Additional AI providers.
- Advanced Dynamic Spaces.
- Personal memory.
- Agent execution.
- Personal AI Nodes.
- Desktop packaging.
- Mobile clients.

These capabilities must be introduced incrementally.
