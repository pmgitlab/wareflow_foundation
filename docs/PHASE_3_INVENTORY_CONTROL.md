# WAREFLOW Phase 3 — Inventory Control Preview

## Goal
Introduce the operational concepts around stock movements without presenting the demo as production-ready or connecting live inventory.

## Delivered in this source slice
- `/stock-operations`: client-side operation preview for Receipt, Transfer, Adjustment and Cycle count.
- `/movements`: read-only chronological movement register.
- Navigation links to both modules.
- Basic form validation: positive whole-number quantity, distinct transfer locations and mandatory reason/reference.
- New session-only records appear at the top of the movement preview and reset on page reload.

## Important limitations
- No database persistence or API writes.
- No stock-on-hand recalculation or reservation logic.
- No available-quantity enforcement, location compatibility, ownership authorization or concurrency control.
- Cycle count currently records a count preview; it does not calculate and post a variance.
- Adjustment preview records a negative quantity for display; production must use a typed signed movement with approval policy and compensating entries.
- All data is illustrative. Do not use for live warehouse operations.

## Production domain design required next
1. Define movement types and signed quantity semantics per base UOM.
2. Implement append-only `stock_movements` with source document, owner, warehouse, from/to location, lot/serial references, actor, reason, idempotency key and timestamps.
3. Update `stock_balances` in the same database transaction as movement insertion; use row locking or a concurrency-safe update strategy.
4. Reject negative available stock and invalid ownership/location combinations according to configurable policy.
5. Add reservation and allocation ledger entries separately from physical movement.
6. Implement cycle-count sessions, blind counts, variance review and approval.
7. Add API contract, domain invariant and Playwright end-to-end tests.

## Demo verification checklist
- All navigation routes load.
- Operation type tabs switch the form guidance and fields.
- Quantity rejects zero, decimals and negative values.
- Transfer rejects identical source and destination.
- Reason/reference is required.
- Valid submission adds a session-only row to the movement preview.
- Search filters the movement preview.
