# WAREFLOW – Phase 1 Architecture Baseline

## Product boundary
Multi-tenant, multi-company, multi-warehouse WMS supporting internal operations and 3PL fulfilment. Three experiences are planned: operations web, warehouse mobile, and client portal. Australia is the initial market configuration (AUD, `Australia/*` IANA time zones, GST-aware commercial configuration, Australian address fields). TMS fleet/route planning is not included in this foundation; carrier connectivity and shipment tracking are integration domains.

## Architecture decision
Start with a modular monolith in one Next.js App Router + TypeScript deployment. Use server-side route handlers/application services and explicit domain modules. PostgreSQL is the system of record. Redis is for ephemeral cache/coordination and later background jobs; durable job execution must use a queue design with retry, dead-letter and idempotency semantics. Object storage is for documents and evidence. Do not introduce microservices until measured scale or team boundaries justify extraction.

## Logical boundaries
- identity-access: external identity, users, memberships, roles, permissions, session context
- tenancy: tenant, company, client, warehouse access scope
- warehouse: site, zone, location, dock, capacity
- catalogue: products, identifiers, units and industry profiles
- inventory: ownership, handling units, balances, movements, reservations, lots and serials
- inbound / outbound / returns: operational state machines
- shipping: carrier adapters, labels, manifests, tracking
- commercial: rate cards, billable events, invoices and credits
- integration: credentials, mappings, webhooks, sync jobs and message attempts
- platform: audit, notifications, documents, observability

## Request lifecycle
1. Authenticate using a configured OIDC-compatible identity provider.
2. Resolve the active tenant membership from the authenticated subject; never trust tenant IDs supplied by the browser as proof of access.
3. Resolve company/client/warehouse scopes from membership and policy.
4. Validate request shape and business rules server-side.
5. Execute state changes in a database transaction; lock relevant stock rows for allocation and posting.
6. Write domain changes, audit event and outbox event atomically.
7. Return a versioned response with correlation ID.

## Inventory invariants
- A posted movement is immutable; corrections are compensating/reversal movements.
- `on_hand`, `reserved`, `allocated`, `quarantined` and `available` have distinct definitions. Available must exclude unavailable stock and active reservations/allocations according to the approved allocation policy.
- A stock balance is a transactional projection of movements and reservations, not an editable user field.
- Reservation/allocation must be atomic and concurrency-safe.
- Ownership (company-owned vs client-owned), physical location and warehouse are separate dimensions.
- Lot/serial/expiry/temperature/hazardous-goods rules are policy-driven by product profile and applicable compliance requirements.

## Database baseline
`db/migrations/0001_foundation/migration.sql` establishes tenants, companies, users, memberships, RBAC, clients, warehouses, location hierarchy, suppliers, products, identifiers, handling units, lots, stock balances, stock movements, reservations, audit events and idempotency records. It is a foundation migration, not the complete WMS schema. Purchase orders, ASNs, receipts, orders, picks, packs, shipments, returns, billing, integrations and automation are subsequent domain migrations.

## Security controls still required before production
- Select and configure identity provider; implement login, MFA policy, session lifecycle and account recovery.
- Enforce authorization in every server action/API; UI hiding is not authorization.
- Set tenant context transaction-locally and implement PostgreSQL RLS policies after all access paths are tested.
- Apply composite tenant-consistency foreign keys to tenant-owned relationships.
- Encrypt integration credentials and sensitive data; use managed secret storage.
- Define retention, privacy, data residency, backup/restore, RPO/RTO and incident response with the client.
- Add rate limiting, CSRF protections where applicable, secure headers, dependency scanning and security testing.

## API conventions
- Prefix: `/api/v1`.
- JSON, ISO-8601 UTC timestamps; retain warehouse IANA timezone for local operations.
- List response: `{ data, page: { limit, nextCursor }, meta: { correlationId } }`.
- Errors: `{ error: { code, message, fieldErrors? }, meta: { correlationId } }`.
- Cursor pagination for high-volume lists; allowlisted sorting/filter fields only.
- Require `Idempotency-Key` for retryable operational mutations.
- Use optimistic version checks for editable master data and explicit state-transition commands for operations.
- Never expose raw database errors or secrets.

## Environment and deployment
Local development uses Docker Compose for PostgreSQL and Redis. Production should use managed PostgreSQL with point-in-time recovery, managed Redis if required, object storage, central secrets, CI/CD and observability. Hosting region and data residency must be agreed with the Australian client before selecting cloud resources.
