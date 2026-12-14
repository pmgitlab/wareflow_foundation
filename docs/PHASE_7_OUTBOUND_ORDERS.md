# WAREFLOW Phase 7 — Outbound Orders & Stock Reservation Foundation

## Goal
Introduce customer sales orders and reserve stock atomically so the next phase can build picking, packing and dispatch on reliable order and allocation records.

## Included
- Tenant-scoped sales order and sales order line schema.
- Sales order list/create API at `/api/v1/outbound/orders`.
- Warehouse and optional 3PL client validation.
- Active product validation and client ownership compatibility check.
- Transactional stock availability check using `on_hand - reserved - allocated - quarantined`.
- Row locking and reservation updates across eligible stock balances.
- Reservation ledger rows linked to the sales order.
- Entire order creation and reservation rolls back if any line cannot be fully reserved.
- Audit event on successful order creation.

## Migration order
Run after the earlier migrations:
1. `db/migrations/0001_foundation/migration.sql`
2. `db/migrations/0002_inventory_engine/migration.sql`
3. `db/migrations/0003_inbound/migration.sql`
4. `db/migrations/0004_outbound_orders/migration.sql`

## Create order example
```json
{
  "warehouseId": "<warehouse-uuid>",
  "clientId": "<optional-client-uuid>",
  "orderNumber": "SO-DEMO-1001",
  "lines": [
    { "productId": "<product-uuid>", "quantity": 3 }
  ]
}
```

## API
- `GET /api/v1/outbound/orders`
- `POST /api/v1/outbound/orders`

Uses the same disabled-by-default demo tenant context as master data and inbound. It is not production authentication or authorization.

## Important limitations
- No outbound UI is connected yet.
- This first reservation implementation requires full reservation of every order line; insufficient stock rejects the entire order. Partial allocation/backorder rules are not implemented.
- No picking waves, pick tasks, packing, shipment, carrier labels, dispatch confirmation, cancellation/release flow or reservation expiry worker yet.
- Request idempotency for sales order creation is not implemented in this phase; callers should use unique order numbers and avoid automatic retries until a dedicated idempotency contract is added.
- No PostgreSQL concurrency/integration or Playwright tests are included in this package.

## Acceptance checklist
- [ ] Apply migration 0004 after migrations 0001–0003.
- [ ] Confirm API remains disabled by default.
- [ ] Create order with available stock; verify order and reservations commit.
- [ ] Verify reserved balance increases and available quantity decreases.
- [ ] Reject insufficient stock and verify no order, line or reservation remains.
- [ ] Reject cross-tenant warehouse, client and product references.
- [ ] Verify client-owned product cannot be ordered for a different client.
- [ ] Run concurrent order tests to prove stock cannot be over-reserved.
- [ ] Add idempotency before enabling automatic client retries.
- [ ] Build outbound UI and Playwright workflow tests in the next iteration.
