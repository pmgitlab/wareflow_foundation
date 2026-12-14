# WAREFLOW Phase 6 — Inbound Purchasing & Receiving

## Goal
Add the first database-backed inbound workflow on top of the Phase 5 product/warehouse/supplier master data and Phase 4 stock ledger.

## Included
- Purchase order creation with one or more product lines.
- Purchase order listing with supplier, warehouse, ordered units and received units.
- Partial and complete receiving against a purchase order.
- Destination location validation within the purchase order warehouse.
- Optional lot creation/reuse with expiry date capture.
- Receipt, receipt-line and stock-movement records created in one PostgreSQL transaction.
- Stock balance increment and PO received-quantity update in that same transaction.
- Idempotency-key replay protection and request-hash conflict detection.
- Audit event for posted receipt.
- Tenant-composite foreign keys for inbound records.

## Migration
Apply in order on a disposable PostgreSQL database:
1. `db/migrations/0001_foundation/migration.sql`
2. `db/migrations/0002_inventory_engine/migration.sql`
3. `db/migrations/0003_inbound/migration.sql`

Phase 6 does not change the existing Phase 1/2 schema migrations. Back up and review before applying to any shared database.

## API
All routes use the existing `masterDataContext()` demo tenant bootstrap and are disabled unless `WAREFLOW_MASTER_DATA_API_ENABLED=true`, `DATABASE_URL` and `WAREFLOW_DEMO_TENANT_ID` are configured.

### `GET /api/v1/inbound/purchase-orders`
Lists the latest 200 purchase orders with aggregate ordered/received quantities.

### `POST /api/v1/inbound/purchase-orders`
```json
{
  "warehouseId": "00000000-0000-4000-8000-000000000001",
  "supplierId": "00000000-0000-4000-8000-000000000020",
  "poNumber": "PO-DEMO-1002",
  "expectedAt": "2026-12-20",
  "lines": [
    { "productId": "00000000-0000-4000-8000-000000000002", "quantity": 24, "unitCost": 4.5 }
  ]
}
```

### `POST /api/v1/inbound/purchase-orders/:id/receive`
```json
{
  "idempotencyKey": "receive-po-1002-001",
  "reference": "DELIVERY-445",
  "lines": [
    {
      "purchaseOrderLineId": "00000000-0000-4000-8000-000000000030",
      "quantity": 12,
      "locationId": "00000000-0000-4000-8000-000000000003",
      "lotCode": "LOT-2026-12-A",
      "expiryDate": "2027-12-31"
    }
  ]
}
```

Use real UUIDs from the same demo tenant. Receiving rejects closed orders, unknown lines, invalid locations, and over-receipt. A successful receipt writes an inbound receipt, movement ledger row, stock balance increment, received quantity update, and audit event atomically. A repeated idempotency key with a different request returns HTTP 409.

## Security boundary
This continues the demo-only configured tenant bootstrap. It is not production authentication or authorization. Do not enable public write APIs on a shared production deployment. Authentication, membership/role authorization, warehouse-level permission enforcement, rate limiting, RLS and CSRF protections must be completed and reviewed before production use.

## Not included
- ASN/advanced shipment notice import.
- Barcode/mobile receiving UI.
- Blind receiving, quality inspection, quarantine and disposition.
- Putaway task generation/confirmation and directed putaway rules.
- Supplier portal, EDI, carrier appointment scheduling or invoice matching.
- Over-receipt tolerances, substitutions, backorders, returns to supplier or reversal UI.
- UI integration; current inbound screen remains a design/sample view.

## Acceptance checklist
- [ ] Apply migration 0003 after 0001 and 0002.
- [ ] API disabled by default and when DB config is absent.
- [ ] Create PO with valid supplier, warehouse and active products.
- [ ] Reject duplicate PO number and cross-tenant references.
- [ ] Receive a partial quantity; verify PO status is `PARTIALLY_RECEIVED`.
- [ ] Receive the remainder; verify PO status is `RECEIVED`.
- [ ] Verify stock balance and exactly one movement per receipt line.
- [ ] Reject over-receipt and wrong-warehouse location.
- [ ] Verify lot and expiry are persisted when provided.
- [ ] Replay identical idempotency request without duplicate receipt.
- [ ] Reuse key with changed payload and verify conflict.
- [ ] Force a failure midway and verify all receipt, movement, balance and PO changes roll back.
- [ ] Add PostgreSQL integration tests and Playwright UI tests before enabling demo writes.
