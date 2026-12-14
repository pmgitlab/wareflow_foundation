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
