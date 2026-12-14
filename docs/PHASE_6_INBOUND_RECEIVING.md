# WAREFLOW Phase 6 — Inbound Purchasing & Receiving

## Goal
Provide the first database-backed inbound workflow on top of Phase 5 master data and the Phase 4 stock ledger.

## Included in this package
- Purchase order creation and list view connected to the existing API.
- Purchase order detail endpoint with line-level ordered, received and outstanding quantities.
- Supplier lookup endpoint for active tenant suppliers.
- Receiving form connected to the receipt API, including destination location and optional lot/expiry capture.
- Receipt, movement, stock balance, PO quantity and audit changes remain within the service transaction.
- Idempotency key generated per browser submission; server replay/hash-conflict protection remains authoritative.

## Migrations
Apply in order on a disposable PostgreSQL database:
1. `db/migrations/0001_foundation/migration.sql`
2. `db/migrations/0002_inventory_engine/migration.sql`
3. `db/migrations/0003_inbound/migration.sql`

## API
- `GET /api/v1/inbound/purchase-orders`
- `POST /api/v1/inbound/purchase-orders`
- `GET /api/v1/inbound/purchase-orders/:id`
- `POST /api/v1/inbound/purchase-orders/:id/receive`
- `GET /api/v1/suppliers`

Master data and inbound routes require `WAREFLOW_MASTER_DATA_API_ENABLED=true`, `DATABASE_URL`, and `WAREFLOW_DEMO_TENANT_ID`.

## UI behaviour
The inbound screen now calls the APIs instead of rendering fixed sample rows. It supports a quick-create PO with one product line, live PO listing, detail view and receiving the first outstanding line. Multi-line PO creation, selecting among multiple receipt lines in one receipt, ASN, barcode/mobile receiving, quality inspection and putaway task execution are not included in this iteration.

## Safety boundary
The API is disabled by default. Keep writes disabled on the public Vercel preview. Enable only against a dedicated disposable/demo database after applying migrations and verifying the tenant seed data. This is not production authentication or authorization. Before real warehouse use, implement identity, membership/role authorization, warehouse scope checks, rate limiting, RLS and CSRF protections.

## Validation status
Source integration is included. PostgreSQL integration, migration execution, browser tests and live Vercel deployment are not claimed as passed by this package. Run the checks in `docs/PHASE_4_TEST_PLAN.md` and complete the checklist below in a configured test environment.

## Acceptance checklist
- [ ] Apply migrations 0001, 0002 and 0003 to a disposable PostgreSQL database.
- [ ] Confirm APIs return 503 when disabled or missing database configuration.
- [ ] Create a PO using active warehouse, supplier and product records.
- [ ] Reject duplicate PO number and cross-tenant references.
- [ ] Receive partial quantity and verify PO status and stock balance.
- [ ] Receive remaining quantity and verify PO status is `RECEIVED`.
- [ ] Verify exactly one movement per receipt line and persisted lot/expiry.
- [ ] Reject over-receipt and wrong-warehouse location.
- [ ] Replay identical idempotency request without duplicate receipt.
- [ ] Reuse key with changed payload and verify HTTP 409.
- [ ] Force mid-transaction failure and verify complete rollback.
- [ ] Add and pass PostgreSQL integration tests and Playwright UI tests.
