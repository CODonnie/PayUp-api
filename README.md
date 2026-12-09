# PayUp API

**A Backend-Focused Fintech Wallet & Payments Platform**

PayUp API is a production-oriented, API-first fintech backend designed to simulate the core infrastructure behind digital wallet and payment platforms.

It provides a secure and structured environment for managing users, wallets, financial transactions, internal transfers, and payment operations through RESTful APIs.

The project focuses on building reliable financial infrastructure with particular attention to transactional integrity, data consistency, security, scalability, and auditability.

> **Project Status:** Milestones 1 and 2 — HTTP Infrastructure and Database Foundation  
> **Architecture:** Modular Monolith  
> **Application Type:** REST API

---

## 1. Project Overview

Financial applications require more than basic CRUD operations. They must handle sensitive data, maintain accurate financial records, prevent inconsistent transactions, and remain reliable under concurrent requests.

PayUp API aims to model these challenges through a modular fintech backend.

The platform will allow registered users and merchants to manage digital wallets, initiate internal transfers, and interact with simulated payment services.

The primary objective is to demonstrate practical backend engineering principles through a realistic fintech use case.

## 2. Problem Statement

Financial systems must guarantee that money-related operations are accurate, secure, and traceable.

Poorly designed systems can introduce problems such as:

- Incorrect wallet balances.
- Duplicate financial transactions.
- Inconsistent database records.
- Unauthorized financial operations.
- Race conditions during simultaneous transfers.
- Inadequate transaction history and audit trails.

PayUp API addresses these challenges through structured financial workflows, database transactions, ledger records, idempotent operations, and appropriate security controls. These capabilities will be implemented incrementally as the relevant features are developed.

## 3. Core Features

The platform is being developed incrementally around the following domains.

### HTTP Infrastructure — Implemented

- Express application and server separation.
- Security headers using Helmet.
- Structured HTTP logging using Pino and pino-http.
- Unique request ID generation for request tracing.
- Centralized application error handling.
- Standardized 404 responses.
- JSON request parsing with payload size limits.
- Environment configuration validation using Zod.
- Graceful HTTP server shutdown.
- Automated integration testing using Vitest and Supertest.

### Database Foundation — Implemented

- PostgreSQL 17 running through Docker Compose.
- Persistent database storage using a named Docker volume.
- Prisma 7 schema and generated client.
- PostgreSQL driver adapter integration.
- Version-controlled database migrations.
- Relational models for users, wallets, ledger transactions, and ledger entries.
- Database constraints preventing negative wallet balances and non-positive ledger entry amounts.
- Database connection, disconnection, and health-check utilities.
- Database integration tests.

### Authentication & Authorization — Planned

- User registration and authentication.
- JWT-based access and refresh tokens.
- Refresh token rotation and revocation.
- Role-based access control.
- Secure password hashing.

### User Management — Planned

- User profiles and account information.
- Account status management.
- User-specific resource access.

### Wallet Management — Planned

- Wallet creation and management.
- Multi-currency wallet support.
- Wallet balance tracking.
- Wallet status management.

### Ledger & Financial Records — Planned

- Double-entry accounting principles.
- Immutable debit and credit entries.
- Financial transaction references.
- Balance tracking and reconciliation.
- Complete financial audit trails.

### Internal Transfers — Planned

- Wallet-to-wallet transfers.
- Atomic debit and credit operations.
- Transaction validation.
- Idempotency protection.
- Prevention of duplicate transfers and overspending.

### Payment Processing — Planned

- Payment initiation and lifecycle management.
- Simulated payment processing.
- Payment status tracking.
- Failure handling and transaction recovery.

### Webhooks — Planned

- Event-driven notifications.
- Webhook signature verification.
- Retry mechanisms.
- Duplicate event protection.

### Analytics & Administration — Planned

- Transaction summaries.
- Wallet and payment statistics.
- Administrative account management.
- Operational monitoring.

## 4. Architecture

PayUp API follows a **Modular Monolith Architecture** with feature-based organization.

The application will initially run as a single deployable backend while maintaining clear boundaries between business domains.

Each module will own its responsibilities, business rules, and application logic.

This approach provides a balance between maintainability, development simplicity, and future scalability without introducing premature microservices complexity.

### Architectural Layers

The application will use a layered structure within each feature:

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and middleware. |
| Controllers | Handle HTTP requests and responses. |
| Services | Implement business rules and application logic. |
| Repositories | Handle database access and persistence. |
| Validation | Validate and normalize incoming data. |
| Types | Define module-specific TypeScript types. |
| Errors | Define meaningful domain-specific errors. |

Not every module must contain every layer. Abstractions will be introduced where they provide genuine value.

### Architectural Principles

- Separation of concerns.
- Feature-based modular organization.
- Explicit business logic boundaries.
- Dependency management and controlled module communication.
- Database consistency and transactional integrity.
- Centralized error handling.
- Secure-by-default API design.
- Testability and maintainability.

## 5. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| TypeScript | Type safety and maintainability |
| Express 5 | HTTP framework |
| PostgreSQL 17 | Primary relational database |
| Prisma 7 | ORM, schema management, and migrations |
| `@prisma/adapter-pg` | PostgreSQL driver adapter for Prisma |
| `pg` | PostgreSQL Node.js driver |
| Zod | Environment and request validation |
| Pino | Structured application logging |
| pino-http | HTTP request logging |
| Helmet | HTTP security headers |
| Vitest | Test runner and assertion library |
| Supertest | HTTP integration testing |
| Docker | Containerization |
| Docker Compose | Local development infrastructure |

Redis, BullMQ, authentication libraries, and API documentation tooling will be introduced when the relevant application features require them. PostgreSQL will remain the authoritative source of financial records.

## 6. Database Design

PostgreSQL is the primary data store. Prisma manages the application schema and database migrations.

### Current Data Models

| Model | Responsibility |
|---|---|
| `User` | Stores user identity, email, password hash, and account status. |
| `Wallet` | Represents a user's wallet for a supported currency, including its balance and status. |
| `LedgerTransaction` | Records a financial transaction reference, type, status, and initiating user. |
| `LedgerEntry` | Records a debit or credit entry associated with a transaction and wallet. |

The schema also defines enums for user status, currency, wallet status, ledger transaction type, ledger transaction status, and ledger entry direction.

### Financial Data Integrity

Financial operations require stronger consistency guarantees than ordinary application data.

The database foundation applies the following safeguards:

- Monetary values use PostgreSQL `BIGINT`, avoiding floating-point representation for stored amounts.
- Foreign keys protect relationships between users, wallets, transactions, and ledger entries.
- Unique constraints prevent duplicate user emails, duplicate wallet currencies per user, and duplicate transaction references.
- Indexes support common relationship and status lookups.
- A database `CHECK` constraint prevents wallet balances below zero.
- A database `CHECK` constraint requires ledger entry amounts to be greater than zero.

Debit and credit direction is represented explicitly by the ledger entry direction, rather than by storing negative entry amounts.

These schema-level safeguards are a foundation, not a substitute for application-level validation, atomic database transactions, idempotency, reconciliation, and authorization. Those controls will be implemented with the financial features that depend on them.

## 7. Security

Security is considered throughout development rather than treated as a final implementation stage.

Implemented foundation measures include:

- Environment-variable validation.
- Security headers through Helmet.
- Centralized error handling that avoids exposing internal error details.
- Request IDs and structured request logging.

Planned measures include:

- Secure password hashing.
- JWT authentication and refresh token management.
- Role-based authorization.
- Request validation and sanitization.
- Rate limiting.
- Protection against unauthorized resource access.
- Idempotency for sensitive operations.
- Webhook signature verification.
- Secure secret management and deployment configuration.

## 8. Testing Strategy

Testing is a required part of feature development.

The project uses **Vitest** and **Supertest** for automated tests.

The testing approach includes:

**Unit Testing**
- Business logic.
- Financial calculations.
- Validation rules.
- Domain-specific behavior.

**Integration Testing**
- HTTP application behavior.
- Database connectivity and persistence.
- Database constraints.
- Repository operations as they are introduced.
- Transactional operations as they are implemented.

**API / End-to-End Testing**
- HTTP endpoints.
- Authentication and authorization.
- Successful and failed financial operations.
- Edge cases and unexpected inputs.

Financial operations will receive particular attention. Tests will cover scenarios such as insufficient balances, duplicate requests, simultaneous transfers, transaction failures, and rollback behavior as those workflows are built.

An endpoint returning HTTP 200 does not automatically mean its feature is complete.

## 9. Project Structure

The current implementation is intentionally small. Feature modules will be introduced as their domains are developed.

```text
PayUp-api/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   ├── env.ts
│   │   └── logger.ts
│   ├── database/
│   │   ├── database.ts
│   │   └── prisma.ts
│   ├── generated/
│   │   └── prisma/          # Generated Prisma Client (not committed)
│   ├── middleware/
│   ├── shared/
│   │   └── errors/
│   ├── app.ts
│   └── server.ts
├── tests/
│   ├── integration/
│   └── setup.ts
├── .env.example
├── .gitignore
├── compose.yaml
├── package.json
├── prisma7.config.ts
├── tsconfig.json
└── vitest.config.ts
```

The structure will evolve as feature modules and their routes, controllers, services, repositories, validation, and tests are added.

## 10. Development Setup

### Prerequisites

- Node.js 24 or a compatible supported release.
- npm.
- Docker Desktop with Docker Compose, or Docker Engine with the Compose plugin.
- Git.

A separate local PostgreSQL installation is not required when using the provided Compose service.

### 1. Clone the repository

```bash
git clone https://github.com/CODonnie/PayUp-api.git
cd PayUp-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a local environment file:

```bash
cp .env.example .env
```

Review `.env` and set a strong local database password. Ensure `POSTGRES_PASSWORD` and the password in `DATABASE_URL` match.

The environment configuration includes:

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Application environment. |
| `PORT` | HTTP server port. |
| `LOG_LEVEL` | Minimum application log level. |
| `POSTGRES_DB` | Database name used by Docker Compose. |
| `POSTGRES_USER` | PostgreSQL user used by Docker Compose. |
| `POSTGRES_PASSWORD` | PostgreSQL password used by Docker Compose. |
| `DATABASE_URL` | Connection string used by Prisma. |

Do not commit `.env` or real credentials.

### 4. Start PostgreSQL

```bash
docker compose up -d
```

Check the service:

```bash
docker compose ps
```

The PostgreSQL container exposes port `5433` on the host and uses port `5432` inside the container. Its data is stored in a named Docker volume so it persists across container restarts and recreation.

### 5. Apply database migrations

For local development:

```bash
npm run db:migrate
```

This runs Prisma's development migration workflow and may prompt for a migration name when schema changes need to be created.

To apply already-created migrations in an environment without creating new migrations:

```bash
npm run db:deploy
```

Generate the Prisma Client when needed:

```bash
npm run db:generate
```

Open Prisma Studio:

```bash
npm run db:studio
```

### 6. Run the application

```bash
npm run dev
```

The health endpoint is available at:

```text
http://localhost:3000/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "payup-api"
}
```

### 7. Run checks

```bash
npm test
npm run typecheck
npm run build
```

## 11. API Documentation

The API follows RESTful design principles.

OpenAPI specifications and Swagger documentation will provide a clear reference for available endpoints, request parameters, response formats, authentication requirements, and error responses. Documentation will evolve alongside the API.

## 12. Development Roadmap

| Phase | Description | Status |
|---|---|---|
| 01 | Project Foundation & HTTP Infrastructure | Completed |
| 02 | Database Infrastructure & Data Modelling | Completed |
| 03 | Authentication & Authorization | Next |
| 04 | User Management | Pending |
| 05 | Wallet Management | Pending |
| 06 | Ledger & Accounting Engine | Pending |
| 07 | Internal Transfers | Pending |
| 08 | Payment Processing Simulation | Pending |
| 09 | Webhooks & Background Jobs | Pending |
| 10 | Analytics & Administration | Pending |
| 11 | Security, Testing & Performance Hardening | Pending |
| 12 | Deployment, Monitoring & CI/CD | Pending |

Testing, documentation, security, and error handling will be incorporated throughout every phase.

## 13. Non-Goals

To maintain a focused and realistic development scope, PayUp API will not initially include:

- A frontend or mobile application.
- Real-money payment processing.
- Direct integration with banking payment rails.
- Cryptocurrency or blockchain functionality.
- Premature microservices architecture.
- Production banking or regulatory compliance claims.

The project simulates financial infrastructure for engineering and educational purposes. Handling real customer funds would require payment provider integrations, independent security assessments, operational controls, reconciliation processes, and applicable regulatory compliance.

## 14. Project Status

Milestone 1 established the HTTP application foundation, including request handling, security headers, structured logging, centralized errors, and graceful shutdown.

Milestone 2 established the PostgreSQL and Prisma foundation, including Docker-based local infrastructure, the initial relational schema, version-controlled migrations, database-level financial integrity constraints, and database integration tests.

The next milestone is authentication and authorization. Financial workflows such as wallet funding, ledger posting, and transfers will be developed only after the required identity and access controls are in place.

Features will be considered complete only after their business logic, error handling, tests, and documentation have been addressed.

## 15. Author

**Ordu Donald**

- GitHub: [@CODonnie](https://github.com/CODonnie)

## 16. License

This project is licensed under the MIT License.
