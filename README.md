# WAREFLOW – Phase 1 Foundation

This is the first production-application scaffold following the approved WAREFLOW product definition. It is deliberately a foundation, not a functioning WMS.

## Included
- Next.js App Router + TypeScript application shell.
- Shared responsive navigation and initial visual tokens.
- Responsive operational demo screens for overview, inbound, inventory, outbound, warehouses, clients/3PL, billing, integrations and administration. Registers include sample data, search and status filters.
- Versioned API liveness endpoint: `GET /api/v1/health`.
- PostgreSQL foundation migration for tenancy, company, identity references, RBAC, clients, warehouses, locations, product catalogue, inventory balance/ledger, reservations, audit and idempotency.
- Local PostgreSQL/Redis Docker Compose (foundation only; not required by the current UI demo).
- Production Docker image and self-hosted deployment bundle using Caddy for HTTPS.
- Environment template and CI workflow.
- Architecture, security/tenant-isolation and discovery documents.

## Requirements
- Node.js 22+
- Docker Desktop or Docker Engine
- npm

## Run locally
1. Copy `.env.example` to `.env`.
2. Start dependencies: `docker compose up -d`.
3. Install packages: `npm install` (commit the generated `package-lock.json`).
4. Apply the reviewed SQL migration to the local database: `psql "$DATABASE_URL" -f db/migrations/0001_foundation/migration.sql`.
5. Start the app: `npm run dev`.
6. Open `http://localhost:3000` and check `http://localhost:3000/api/v1/health`.

The sample database password is for local development only. Never deploy it.

## Demo hosting (no authentication)
The current target is a publicly reachable UI demo. Authentication is intentionally omitted. Screens use illustrative sample figures and registers; search and status filters work locally in the browser, but operational changes are not persisted. Do not enter real customer, employee, supplier, inventory or commercial data.

### Deploy to your own Linux hosting server
1. Provision a Linux VPS/server with Docker Engine and the Docker Compose plugin. Allow inbound TCP ports 80 and 443 in the server firewall.
2. Create a DNS A record for the demo hostname pointing to the server's public IP. Add an AAAA record only if IPv6 is configured correctly.
3. Clone this repository onto the server.
4. Run `cp deploy/.env.example deploy/.env` and edit `WAREFLOW_DOMAIN`, `ACME_EMAIL` and `APP_BASE_URL` with the real hostname and email address.
5. From the repository root, run `./deploy/deploy.sh`.
6. Verify `https://YOUR_HOSTNAME/api/v1/health` returns `status: ok` and open the home page.
7. Useful operations: `docker compose --env-file deploy/.env -f deploy/compose.yaml logs -f web` and `docker compose --env-file deploy/.env -f deploy/compose.yaml down`.

Caddy obtains and renews the HTTPS certificate automatically after DNS and firewall are correct. Keep the server OS and Docker updated. Back up deployment configuration and retain access to the host. This deployment bundle hosts the Next.js demo UI only; PostgreSQL and Redis are not connected to the current demo screens and are deliberately not exposed publicly.

## Important safety boundary
Authentication is intentionally out of scope for this demo. Since the demo is public, treat it as a showcase only: no private data, no live stock, no real orders and no production warehouse use. The database migration is a design foundation only and has not been applied or validated against PostgreSQL. Real WMS transactions, persistence, tenant enforcement, audit and operational integrations remain future implementation work.

## Next implementation milestone
Phase 2 begins with the inventory foundation: product catalogue, warehouse layout, stock ledger and traceability. See `docs/PHASE_2_INVENTORY_FOUNDATION.md`. Keep the demo unauthenticated and sample-data-only. Real persistence, tenant enforcement, audit, authorization and operational integrations remain outside this demo until separately approved.


## Phase 3 inventory control preview

Added `/stock-operations` for session-only receipt, transfer, adjustment and cycle-count previews, plus `/movements` for a read-only movement register. These screens are demo-only and do not persist or change stock. See `docs/PHASE_3_INVENTORY_CONTROL.md`.


## Phase 5 — Product & Warehouse Master Data

This package adds tenant-scoped API foundations for product catalogue, warehouse sites, zones, and storage locations. See `docs/PHASE_5_MASTER_DATA.md` for endpoints, enablement, limitations, and acceptance checks. The new routes are disabled by default (`WAREFLOW_MASTER_DATA_API_ENABLED=false`). Existing product and warehouse pages remain sample-data views in this phase; UI wiring and authenticated production tenant authorization are still pending.

## Phase 6 — Inbound purchasing & receiving

Phase 6 adds a tenant-scoped purchase-order API and an atomic receiving endpoint. See `docs/PHASE_6_INBOUND_RECEIVING.md` for migration order, request examples, security boundaries and acceptance checklist. The inbound UI remains a sample view; these endpoints are not production-enabled by default.

## Phase 6 and Phase 7 database migrations

For a fresh disposable PostgreSQL database, apply migrations in numeric order:

1. `db/migrations/0001_foundation/migration.sql`
2. `db/migrations/0002_inventory_engine/migration.sql`
3. `db/migrations/0003_inbound/migration.sql`
4. `db/migrations/0004_outbound_orders/migration.sql`

Phase 6 inbound UI and Phase 7 outbound order APIs use the demo tenant context. APIs remain disabled unless `WAREFLOW_MASTER_DATA_API_ENABLED=true`, `DATABASE_URL`, and `WAREFLOW_DEMO_TENANT_ID` are configured. Do not enable public write APIs on the shared public demo deployment.


## Friend-facing operational demo kit
See [DEMO_WALKTHROUGH.md](./DEMO_WALKTHROUGH.md) for a complete walkthrough. The new workflow screens save demo records in browser local storage and do not require authentication or a database. See [docs/NEXT_PHASES_BUNDLE_README.md](./docs/NEXT_PHASES_BUNDLE_README.md) for implementation boundaries and deployment instructions.
