# WAREFLOW friend demo walkthrough

## Start
- Open the dashboard and explain the four demo warehouse sites.
- No login is required. Use one browser for the full walkthrough.

## Inbound → putaway
1. Open **Inbound receiving**.
2. Create a receipt record with customer, warehouse, SKU and quantity.
3. Advance it from Awaiting receipt → Receiving → Received.
4. Open **Putaway**, create a putaway task and advance it to Completed.

## Outbound → picking → dispatch
1. Open **Outbound orders** and create a customer order.
2. Advance New → Allocated → Picking → Packed → Dispatched.
3. Open **Picking** and demonstrate the task execution statuses.

## Warehouse control
- **Replenishment:** create a replenishment suggestion and advance it to Completed.
- **Cycle counting:** create a count task and advance Assigned → Counting → Reconciled.
- **Returns:** create a return and advance Awaiting inspection → Inspected → Restocked.

## Reset
Use **Reset demo** in any operational module to restore all workflow sample records in the current browser.

## Demo limitations to disclose
These workflows are browser-local simulations. They do not update a shared database or real stock ledger, and two devices do not see each other's changes. Carrier labels/tracking, barcode hardware, live accounting, and real 3PL invoicing are not connected.


## Connected end-to-end flow (recommended demo)
1. Open **End-to-end order flow** from the sidebar or dashboard.
2. Confirm the opening stock balance (80 units) and the inbound PO (50 units).
3. Click **Receive 50 units** to move the PO into inbound staging.
4. Click **Confirm putaway** to move staged stock into storage.
5. Click **Allocate 12 units** to reserve stock for SO-78145.
6. Confirm pick, verify packing, then confirm dispatch.
7. Review the inventory movement ledger and the on-hand/reserved/available metrics.
8. Use **Reset scenario** to repeat.

This is a connected browser-local demo scenario; it does not write to the shared database or synchronize across devices. See `docs/PHASE_8_END_TO_END_DEMO.md`.
