# WAREFLOW Phase 4 — Inventory Engine Foundation

## Goal
Move the inventory domain from browser-only previews to a PostgreSQL-backed transaction service, while keeping database writes disabled by default on the public demo.

## Included
- PostgreSQL connection pool for the Next.js Node.js runtime.
- `POST /api/v1/inventory/movements` for receipt, transfer, adjustment increase and adjustment decrease.
- `GET /api/v1/inventory/movements` for the latest 200 movements.
- Zod request validation, warehouse/location/product/owner/UOM checks.
- Transactional stock balance changes and append-only movement insertion.
- Available-stock validation before transfer/decrease.
- Advisory transaction lock for idempotency keys; a reused key with different request data is rejected.
- Audit event created in the same transaction.
- Migration `0002_inventory_engine` adds movement shape constraints, request hash and append-only update/delete protection.

## Environment
Required server-only variables:
- `DATABASE_URL`
- `WAREFLOW_INVENTORY_API_ENABLED=true` to enable the API
- `WAREFLOW_DEMO_TENANT_ID` (UUID for a seeded demo tenant)
- Optional `PG_POOL_MAX` (default 5)
- Optional `PG_SSL=true` for a PostgreSQL provider requiring TLS (certificate verification remains enabled)

The feature flag is `false` in `.env.example`. Do not enable public writes on the shared production demo until a dedicated disposable database is created and seeded with non-sensitive data. There is deliberately no authentication in this demo, so enabling write endpoints makes them publicly callable. Do not use real warehouse data.

## Apply locally
1. Start PostgreSQL using `docker compose up -d postgres` (the Compose service is named `postgres`).
2. Apply migrations in order:
   `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/migrations/0001_foundation/migration.sql`
   `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/migrations/0002_inventory_engine/migration.sql`
3. Apply `db/seeds/demo.sql` for the disposable sample tenant.
4. Set `WAREFLOW_DEMO_TENANT_ID=00000000-0000-4000-8000-000000000010`.
5. Set `WAREFLOW_INVENTORY_API_ENABLED=true` only in local development or an isolated demo deployment.
6. Install dependencies and run `npm run typecheck`, `npm run lint`, and `npm run build`.

## API contract
`POST /api/v1/inventory/movements`

Example body (replace all IDs with valid UUIDs from the same tenant):
```json
{
  "movementType": "RECEIPT",
  "warehouseId": "00000000-0000-4000-8000-000000000001",
  "productId": "00000000-0000-4000-8000-000000000002",
  "ownerClientId": null,
  "toLocationId": "00000000-0000-4000-8000-000000000003",
  "quantity": 12,
  "uom": "EA",
  "reference": "PO-DEMO-1001",
  "reason": "Initial demo receipt",
  "idempotencyKey": "demo-receipt-1001"
}
```

Supported movement types:
- `RECEIPT`: destination required; adds on-hand.
- `TRANSFER`: source and destination required; same warehouse only; decrements source and increments destination.
- `ADJUSTMENT_INCREASE`: destination required; adds on-hand.
- `ADJUSTMENT_DECREASE`: source required; decrements only available stock.

Quantity is always positive and expressed in the product's base UOM. Direction is expressed by movement type, never by a negative quantity. A duplicate idempotency key with the same payload returns the original movement; a different payload returns HTTP 409.

## Known boundaries / not yet implemented
- No authentication or user attribution. `actor_user_id` is not set.
- No public write activation on Vercel; the feature flag remains off by default.
- No product/warehouse/location CRUD endpoints or seed data generator in this phase.
- No reservations/allocations API, pick/ship, returns, cross-warehouse transfer orchestration, serial-level movement, or cycle-count approval workflow.
- No tenant RLS. Tenant ID is configured server-side for this demo. Production multi-tenant access requires authenticated tenant context and RLS before exposure.
- No automated integration tests against PostgreSQL yet.
- Migration not executed in this environment; run it against a disposable PostgreSQL database first.

## Acceptance checklist
- [ ] Migration 0002 applies after migration 0001.
- [ ] API remains disabled when feature flag is absent/false.
- [ ] Receipt adds stock and writes exactly one movement + audit event.
- [ ] Transfer decrements source and increments destination atomically.
- [ ] Adjustment decrease rejects quantity above available stock.
- [ ] Same idempotency key + same payload does not duplicate movement.
- [ ] Same idempotency key + different payload returns conflict.
- [ ] Direct UPDATE/DELETE on stock_movements is rejected by PostgreSQL trigger.
- [ ] Cross-tenant and cross-warehouse location references are rejected.
