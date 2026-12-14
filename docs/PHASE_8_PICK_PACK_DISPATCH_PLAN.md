# WAREFLOW Phase 8 — Picking, Packing & Dispatch (planned)

## Goal
Turn reserved sales orders into warehouse work and a dispatch-ready shipment, without changing the append-only inventory movement ledger.

## Scope to implement
- Outbound order workspace: order queue, status, client, warehouse, priority, requested ship date and allocation summary.
- Pick task generation from committed reservations; support single-order and batch/wave picking.
- Location-directed pick lists with product, SKU/barcode, lot/serial where configured, required quantity and picked quantity.
- Pick confirmation with short-pick, damaged-stock and wrong-location exceptions; never silently exceed reservation.
- Packing workspace: carton/package creation, item-to-carton assignment, weights/dimensions and pack verification.
- Shipment record, dispatch confirmation, tracking reference and carrier integration seam (no full TMS in this phase).
- Reservation release/reconciliation on cancellation and failed fulfilment.
- Audit trail for every status transition and operator action.

## Invariants
- A pick cannot consume more than the order's remaining reserved quantity.
- Inventory is decremented only at the explicitly defined dispatch/ship confirmation boundary, in the same database transaction as the movement ledger entry.
- Duplicate scan/confirm requests must be idempotent.
- Every query and mutation is tenant- and warehouse-scoped.
- Short picks must leave an explicit exception and accurate remaining reservation; no silent data repair.

## Acceptance checklist
- [ ] Create pick tasks from a fully reserved order.
- [ ] Pick by location and validate product/lot/barcode.
- [ ] Reject over-pick and wrong-product scans.
- [ ] Record short-pick and damaged-stock exceptions.
- [ ] Pack items into one or more cartons and validate packed quantities.
- [ ] Dispatch shipment and create corresponding stock movement exactly once.
- [ ] Repeated dispatch confirmation does not double-decrement stock.
- [ ] Cancel an order and release only its unfulfilled reservation.
- [ ] Verify tenant/warehouse isolation and audit history.
- [ ] Add PostgreSQL transaction/concurrency tests and Playwright end-to-end tests.

## Dependencies
Phase 7 outbound order/reservation foundation. Requires a reviewed reservation lifecycle and explicit stock-decrement boundary before enabling dispatch writes.
