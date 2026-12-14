# WAREFLOW Phase 2 — Inventory Foundation

## Goal
Deliver the first coherent inventory capability for the WAREFLOW demo, with warehouse and client ownership visible in every stock view. This phase is a demo-data implementation until a persistence layer is explicitly approved.

## Included in this iteration
- Inventory register with SKU, product, inventory owner, warehouse, bin location, on-hand, allocated, available and stock-status columns.
- Search across visible inventory fields and status filtering.
- Warehouse network register with operating model, city, zones, location count, utilisation and status.
- Consistent operational registers for inbound, outbound, clients/3PL, billing, integrations and administration.
- Mobile navigation so every module remains reachable on narrow screens.
- Clear sample-data and non-persistence disclosures; no authentication gate.

## Next implementation slices
1. Product catalogue: product master, SKU, barcode/GTIN, UOM, dimensions, weight, storage rules and client ownership.
2. Warehouse layout: zones, aisles, racks, bins, location types, capacity and putaway attributes.
3. Inventory ledger: immutable movement records and derived stock balances.
4. Stock operations: receive, putaway, transfer, adjustment, count and reservation workflows.
5. Traceability: lot, batch, expiry and serial tracking with configurable product controls.
6. Automated tests: domain invariants, API contract tests, UI smoke tests and Playwright end-to-end flows.

## Non-negotiable domain rules
- Inventory owner/client is separate from physical warehouse and bin location.
- Stock balances are derived from movements; never treat an editable quantity field as the source of truth.
- Allocations/reservations must not exceed available stock.
- Corrections are compensating movements, not destructive edits to history.
- Tenant/company scope and authorization must be implemented before real customer data or operational transactions are introduced.

## Demo boundary
No database connection, live integration, user authentication, persisted edits, real inventory, or live warehouse transaction is enabled by this UI iteration. All displayed values are illustrative. Do not use this public demo for actual warehouse operations.

## Implemented demo slice — Product catalogue and locations
- Added `/products` with SKU, product name, owner, barcode/GTIN, base UOM, category, tracking policy and status.
- Added `/locations` with warehouse, zone, location type, capacity, used capacity, utilisation and status.
- Added both pages to the responsive application navigation.
- Added a sixth warehouse sample record (Gold Coast Returns Centre) so the warehouse register agrees with the six-site KPI.
- These are read-only illustrative records; no product/location writes or database persistence are enabled.

## Remaining before operational use
- Product and location API contracts and database migrations.
- Validation for unique SKU/barcode within the correct owner/company scope.
- UOM conversion, dimensions/weight, capacity units and location compatibility rules.
- Persistence, audit trail, authorization and transaction-safe inventory ledger.
