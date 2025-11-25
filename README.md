# Telemetry Backend Service

A robust, event-driven NestJS backend for processing device telemetry with anomaly detection, status aggregation, and SQLite persistence.

## Features

- **Event-Driven Architecture**: Decoupled ingestion and processing using an Event Bus.
- **Persistence**: SQLite database accessed via Prisma ORM.

## Prerequisites

- Node.js (v18+)
- npm

## Installation

```bash
npm install
```

## Database Setup

This project uses Prisma with SQLite.

1.  Generate Prisma Client:
    ```bash
    npx prisma generate
    ```
2.  Run Migrations (creates `prisma/dev.db`):
    ```bash
    npx prisma migrate dev --name init
    ```

## Running the Application

### Development

```bash
npm run start:dev
```

Access the API at `http://localhost:3000`.

### Production

```bash
npm run build
npm run start:prod
```

## Testing

- **Unit Tests**: `npm run test` (Uses in-memory repositories for speed).
- **Integration Tests**: `npm run test:integration` (Uses the full stack).

## API Endpoints

- **Probes**: `POST /probes`, `GET /probes`
- **Telemetry**: `POST /telemetry` (Rate limited: 100 req/min)
- **Missions**: `GET /missions/:id/status`

## Database Schema

The project uses the following Prisma schema (`prisma/schema.prisma`):
