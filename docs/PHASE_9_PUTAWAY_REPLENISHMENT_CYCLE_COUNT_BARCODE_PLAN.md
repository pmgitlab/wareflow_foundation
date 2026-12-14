# WAREFLOW Phase 9 — Putaway, Replenishment, Cycle Counting & Barcode Workflows (planned)

## Goal
Complete the core warehouse execution loop from receiving through storage, internal movement, stock verification and outbound replenishment.

## Scope to implement
- Putaway work creation from received goods; destination suggestions by zone, location capacity, product rules and client ownership.
- Directed putaway confirmation with source/destination validation and stock movement ledger entries.
- Replenishment rules for pick faces, minimum/maximum levels and reserve-to-pick-face movement tasks.
- Cycle count plans by warehouse, zone, location, SKU, ABC class or scheduled frequency.
- Blind and guided counts, recount workflow, variance review/approval and adjustment movements.
- Barcode-ready flows for product, location, handling unit, lot and shipment identifiers; camera/scanner input abstraction for web/mobile.
- Mobile-first task screens with offline-safe draft capture only if conflict-safe synchronization is implemented; otherwise clearly require online confirmation.
- Operational task queues, assignment, progress and exception reporting.

## Invariants
- Putaway and replenishment are internal movements; they must not create or destroy total warehouse on-hand quantity.
- Count variance never changes stock until approved and posted as an auditable adjustment.
- A scan is evidence/input, not authorization to mutate stock; validate tenant, warehouse, location, product and task state server-side.
- All posting endpoints require idempotency and transactional balance/ledger updates.
- Preserve lot, expiry, serial and client ownership attributes across movements.

## Acceptance checklist
- [ ] Receive goods and generate putaway tasks for eligible receipt lines.
- [ ] Confirm putaway and verify source/destination balances and movement ledger.
- [ ] Reject invalid, blocked, full or cross-warehouse destination locations.
- [ ] Generate replenishment tasks below configured pick-face minimums.
- [ ] Confirm replenishment without changing total on-hand.
- [ ] Create cycle count plans and count tasks by supported criteria.
- [ ] Require review/approval for material variances and post an adjustment once.
- [ ] Validate barcode scans for product, location and handling unit.
- [ ] Test duplicate scans, retries, concurrent counts and tenant isolation.
- [ ] Complete an end-to-end demo: PO → receive → putaway → stock → sales order → reserve → pick → pack → dispatch.
- [ ] Add PostgreSQL integration tests and Playwright end-to-end tests for the complete workflow.
