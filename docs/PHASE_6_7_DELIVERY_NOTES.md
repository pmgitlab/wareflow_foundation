# WAREFLOW Phase 6 + 7 delivery notes

This package is based on the uploaded `wareflow_foundation-main.zip` project snapshot.

## What changed

### Phase 6 completion work
- Replaced the inbound page's static-only view with an API-connected workspace.
- Added supplier lookup and purchase-order detail endpoints needed by the UI.
- Added purchase-order creation, line detail and receipt submission UI.
- Added a read-only sample fallback when the demo API is intentionally disabled or not configured.
- Kept all API routes behind the existing disabled-by-default environment gate.

### Phase 7 outbound foundation
- Added migration `0004_outbound_orders`.
- Added sales order validation, list/create service and API.
- Sales order creation attempts full stock reservation inside one transaction; insufficient stock rolls back the order and reservations.
- No outbound UI, pick/pack/dispatch workflow or idempotency contract is included yet.

## Local validation

The ZIP archive was verified. A dependency install was attempted but timed out in this environment, and the project has no installed `node_modules` directory. Therefore `next build`, ESLint, TypeScript and database integration tests have NOT been confirmed as passing. Run these locally after `npm install`.

## Migration caution

On a disposable database, apply migrations 0001 through 0004 in numeric order. Do not apply unreviewed migrations to a production database. The existing demo API gate is not authentication; keep write APIs disabled on the public Vercel demo.

## Local checks to run

```bash
npm install
npm run typecheck
npm run lint
npm run build
```

Then apply the migrations to a disposable PostgreSQL database and run the Phase 6 and Phase 7 acceptance checklists in their respective docs.
