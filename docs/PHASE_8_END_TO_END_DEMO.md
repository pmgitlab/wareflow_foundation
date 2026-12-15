# Phase 8 — Connected end-to-end order lifecycle demo

## Included flow
Purchase order receipt → inbound staging → putaway → sales-order allocation → picking → packing → dispatch.

The `/order-flow` route is a connected browser-persisted demonstration. It maintains on-hand, reserved, available and staging quantities and writes a visible movement history for each transition. Allocation is rejected when available stock is insufficient. Dispatch decrements on-hand and releases the reservation in the same local state update.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000/order-flow`.

## Reset
Use **Reset scenario** on the page to restore the opening stock, purchase order and sales order.

## Important boundary
This is a single-browser demonstration flow. It does not write to PostgreSQL, synchronize between browsers, connect to carrier services or scan physical barcodes. Existing database-backed services are retained but are not wired into this route. Do not describe this as production inventory accounting.

## Verification status
The source package was inspected and the new route/component were added. Dependency installation, TypeScript, lint, Next.js build, database integration and browser E2E tests have not been run in this environment.
