## Objective

Design and implement a small backend service that ingests device telemetry, processes it through an event-driven pipeline, and exposes endpoints to observe mission status. Focus on clean, testable, and maintainable TypeScript code; demonstrate event-driven design, modular architecture, and automated tests.

## Brief
You will build a backend service that models a fleet of probes and their telemetry streams. The service must accept telemetry events via HTTP, publish those events to an in-process event bus, and run a consumer that updates mission/probe status (including simple anomaly detection). Implement a simple persistent store (an in-memory store is acceptable for the core tasks) and provide endpoints to inspect computed mission status.

This exercise is about architecture and engineering discipline: use NestJS + TypeScript in strict mode, demonstrate dependency injection, modularity, test-driven design, and clear documentation. The service should be easily swappable from an in-memory store / bus to a durable implementation later.

Required frameworks & tools
- NestJS (latest LTS)
- TypeScript with "strict" mode enabled
- Jest for unit tests
- Supertest for HTTP integration tests
- ESLint + Prettier for linting/formatting

Provided npm scripts (must be implemented)
- lint — run ESLint
- format — run Prettier (or format + lint autofix)
- test — run Jest unit tests
- test:watch — run Jest in watch mode
- test:integration — run integration tests (Supertest)
- start — production start (compiled JS)
- start:dev — start in development (NestJS dev/watch mode)
- build — compile TypeScript (tsc or Nest build)

Task 1 — Project setup (required)
- Initialize a new Node.js project using NestJS (use the CLI scaffold or equivalent), TypeScript, and strict mode.
  - Ensure tsconfig.json has "strict": true.
- Configure ESLint and Prettier with sensible defaults and add lint/format npm scripts.
- Install and configure Jest and Supertest for testing; add the test scripts above.
- Add a README.md with:
  - Prerequisites
  - How to install dependencies
  - How to run in dev and production modes
  - How to run tests and integration tests
  - How to lint and format
- Keep folder structure idiomatic to NestJS (modules, controllers, services/providers, DTOs, interfaces, etc.).
- Add a simple Dockerfile only if you choose (optional — not required).

Task 2 — Domain models and persistence (required)
- Implement these domain models (TypeScript interfaces/classes with full typing):
  - Probe
    - id: string (UUID v4)
    - name: string
    - missionId: string
    - createdAt: string (ISO timestamp)
  - Mission
    - id: string (UUID v4)
    - name: string
    - createdAt: string (ISO timestamp)
  - TelemetryEvent
    - id: string (UUID v4)
    - probeId: string
    - missionId: string
    - timestamp: string (ISO timestamp)
    - metrics: { temperature?: number; battery?: number; signal?: number }
- Implement repository interfaces for each entity (ProbeRepository, MissionRepository, TelemetryRepository) with the following methods at minimum:
  - create(entity): Promise<Entity>
  - findById(id): Promise<Entity | null>
  - findAll(): Promise<Entity[]>
  - update(entity): Promise<Entity>
  - query/filter methods as needed (e.g., findLatestTelemetryByProbe)
- Provide an in-memory implementation of each repository (use Maps or similar).
  - All repository implementations must be typed and injected via NestJS providers so they can be swapped later.
- Add unit tests for repository logic (creation, read, update, query).

Task 3 — REST API (required)
- Implement controllers and DTOs with validation (use class-validator / class-transformer).
- Endpoints (JSON):

  1) POST /probes
     - Request body: { name: string, missionId?: string }
       - name: non-empty string, max length 100
       - missionId optional; if provided must be a valid UUID and must reference an existing Mission
     - Behavior:
       - If missionId is omitted, create a new Mission with a generated UUID and name "Mission <short-uuid>" (or allow a name derived from timestamp).
       - Create a new Probe associated with the mission.
     - Response:
       - 201 Created with created Probe object (full Probe fields).
       - 400 for invalid input.
       - 404 if provided missionId does not exist.
  
  2) GET /probes
     - Returns: 200 with list of all probes (Probe[]).
  
  3) POST /telemetry
     - Request body: { probeId: string, timestamp?: string, metrics: { temperature?: number, battery?: number, signal?: number } }
       - probeId: required, valid UUID
       - timestamp: optional ISO timestamp; if omitted use server time (new Date().toISOString()).
       - metrics: object with numeric fields; at least one metric must be present (validation).
     - Behavior:
       - Validate that probeId exists; return 404 if not found.
       - Persist a TelemetryEvent (with generated id and missionId set from the probe).
       - Publish a TelemetryReceived domain event to the event bus with the persisted TelemetryEvent payload.
     - Response:
       - 202 Accepted with body: { eventId: string, status: "accepted" } (eventId = telemetry event id).
       - 400 for invalid request.
       - 404 if probe not found.

  4) GET /missions/:missionId/status
     - Behavior:
       - Returns the current computed status for the mission (from the consumer/aggregator state).
       - Return 404 if missionId not found.
     - Response shape:
       {
         missionId: "uuid",
         probes: [
           {
             probeId: "uuid",
             lastSeen: "ISO timestamp" | null,
             battery: number | null,
             temperature: number | null,
             signal: number | null,
             anomaly: boolean
           }
         ],
         aggregated: {
           probeCount: number,
           probesWithAnomaly: number,
           averageBattery: number | null
         }
       }
     - Use null for unknown metric values (e.g., if no telemetry yet).

- Error handling:
  - 400 for validation failures (include validation messages).
  - 404 when probe or mission not found.
  - 500 for unexpected errors (use NestJS exception filters or built-in handling).

Task 4 — Event-driven processing (core, required)
- Implement an in-process event bus:
  - Lightweight, typed, and pluggable via NestJS providers (EventBus interface + InMemoryEventBus implementation).
  - Support publish(eventType: string | symbol, payload: T) and subscribe(eventType, handler).
  - Allow multiple subscribers. Handlers may be synchronous or asynchronous (support Promise-returning handlers).
  - Include unit tests for the event bus (subscribe, publish ordering, multiple subscribers, error handling).

- TelemetryReceived event:
  - Defined type/payload: { type: "TelemetryReceived", payload: TelemetryEvent }
  - Publish this event from the POST /telemetry controller after persisting.

- Implement an event consumer (TelemetryConsumer) that subscribes to TelemetryReceived and maintains mission/probe status:
  - For each TelemetryEvent:
    - Update the probe's lastSeen timestamp in the in-memory status store.
    - Store latest metrics for the probe (temperature, battery, signal).
    - Determine if the event is anomalous based on rules (implement at least two distinct rules):
      - battery < 20% => anomaly
      - temperature outside the range [-40, 85] => anomaly
      - (Optionally add a third: signal < 10 => anomaly)
    - A probe's anomaly flag = true if the latest telemetry triggers any rule.
    - Update aggregated mission data:
      - probeCount: number of probes associated with mission
      - probesWithAnomaly: count of probes currently flagged as anomalous
      - averageBattery: average of known battery values across probes (ignore nulls). If no known battery values, return null.
  - The consumer must be modular, testable in isolation, and injected via Nest providers.

- Status store:
  - Implement a read-optimized in-memory status store (e.g., Map keyed by missionId containing per-probe status).
  - Expose methods to read mission status for the GET /missions/:missionId/status endpoint.

Task 5 — Tests and TDD (required)
- Unit tests:
  - Repository/store tests: creation, retrieval, update, and query behaviors.
  - Event bus tests: subscribe, publish, multiple handlers, error propagation.
  - Consumer tests: given telemetry events, the probe status and mission aggregation update correctly; test anomaly rules in isolation.
  - Controller tests: test DTO validation and happy-path behavior for endpoints (use Jest with mocked providers where appropriate).
- Integration tests (use Supertest):
  - At least one end-to-end scenario:
    - Create a probe (or mission + probe).
    - Post telemetry events for that probe (cover normal and anomalous values).
    - Wait for the consumer to process events (if asynchronous — but prefer synchronous processing or expose a way to await).
    - Call GET /missions/:missionId/status and assert the response matches expected status and aggregation.
  - Integration tests must not require external services (no DB, no external message broker).
- Strive for readable, focused tests with setup/teardown and fixtures to avoid flakiness.

Testing requirements & npm scripts
- Add npm scripts to package.json:
  - "lint": run ESLint over the project
  - "format": run Prettier (or Prettier + eslint --fix)
  - "test": run Jest (unit tests)
  - "test:watch": run Jest in watch mode
  - "test:integration": run an integration test suite (use a separate Jest config or tags)
  - "start": run compiled production build (node dist/main.js)
  - "start:dev": run NestJS dev mode (nest start --watch or npm run start:dev)
  - "build": compile TypeScript (nest build or tsc)
- Tests should be runnable locally without any external dependencies.
- Document how to run all scripts in README.

Bonus objectives (optional — extra credit)
- Replace in-memory repositories with a SQLite-backed persistence (TypeORM or Prisma).
  - Provide migration or schema setup instructions and update README.
- Replace in-process EventBus with a Redis pub/sub or local message queue (Docker Compose) and document how to run.
- Add OpenAPI (Swagger) documentation for the HTTP API (auto-generated via NestJS Swagger).
- Add health and metrics endpoints:
  - GET /health -> { status: "ok" } (liveness)
  - GET /metrics -> JSON or Prometheus-compatible metrics (e.g., telemetryReceivedCount, anomaliesDetected)
- Add rate-limiting for POST /telemetry (e.g., simple in-memory throttling per probe or global).
- Add a simple GitHub Actions workflow that runs lint, test, and build on push.
- Provide a short design note (1-2 pages) describing architecture choices, trade-offs, and how you would scale the system (durable queues, partitioning, monitoring, schema changes, multi-service decomposition).

Acceptance criteria (what we will look for)
- The service compiles under TypeScript strict mode without errors.
- Endpoints behave exactly as specified and return correct HTTP statuses and response shapes.
- TelemetryReceived events are published and consumed; mission/probe status updates as specified, including anomaly detection and aggregations.
- Repositories, event bus, consumer, and controllers are modular and injectable (so implementations can be swapped).
- Tests cover core behaviors; integration test demonstrates end-to-end flow.
- ESLint and Prettier configured and used via npm scripts.
- README contains clear instructions for installing, running, testing, and linting.

Implementation hints and constraints
- Use NestJS modules to separate concerns: e.g., ProbesModule, MissionsModule, TelemetryModule, EventsModule, StatusModule.
- Use DTOs and Pipes for validation. Return consistent error objects for 400/404.
- Make the EventBus an injectable provider with an EventBus interface. Use typed event names (symbols or string unions).
- Keep the default event processing synchronous for simplicity; if using async handlers, ensure tests wait for processing completion (e.g., return a promise or await publish).
- For UUID generation, use a reliable library (e.g., uuid).
- Use Maps for in-memory stores; persist only in memory for required tasks unless you take the SQLite bonus.
- Keep code organized, documented, and ready for review.

Testing checklist (to aim for)
- Unit tests for every repository and the event bus.
- Unit tests for the consumer logic (anomaly and aggregation).
- Controller tests for /probes, /telemetry validation and happy path.
- One or more integration tests using Supertest which exercise the entire stack (HTTP -> persistence -> event publish -> consumer -> status endpoint).

### Evaluation Criteria
- Correctness: endpoints behave as specified; events are published and consumed; mission status updates correctly.
- Code quality: clarity, modularity, SOLID principles, TypeScript types, and sensible folder structure.
- Tests: coverage of core behaviors, reliable integration test, and disciplined TDD approach where visible.
- Architecture & design: event-driven separation, clean repository/service boundaries, dependency injection, and ability to swap implementations.
- Error handling & validation: robust and informative API responses.
- Documentation: README with setup, run, and test instructions; inline code comments where helpful.
- Bonus: persistence, observability, CI, and documentation receive extra consideration.

### CodeSubmit 

Please organize, design, test, and document your code as if it were going into production - then push your changes to the master branch.

Have fun coding! 🚀

The Mercanis Team