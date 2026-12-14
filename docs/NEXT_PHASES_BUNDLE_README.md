# WAREFLOW next phases bundle — delivery guide

This bundle contains the current Phase 6 inbound UI/API patch and Phase 7 outbound order/reservation foundation, plus implementation plans and acceptance criteria for Phases 8 and 9.

## What is implemented in code in this bundle
- Phase 6: inbound receiving UI wired to purchase-order APIs, supplier lookup/detail endpoints and receipt submission UI, with read-only sample fallback when demo APIs are disabled.
- Phase 7: outbound order schema migration, validation, service and list/create API with transactional full-stock reservation foundation.

## What is not implemented yet
- Phase 8 is a specification only: picking, packing and dispatch code/UI/tests are not included.
- Phase 9 is a specification only: putaway, replenishment, cycle counting and barcode execution code/UI/tests are not included.
- Phase 7 has no outbound UI, partial allocation/backorders, idempotency contract, cancellation/release lifecycle or concurrency tests yet.
- Do not describe this bundle as a fully operational WMS or production-ready release.

## Apply
1. Back up the current repository and create a feature branch.
2. Extract this project and compare/merge it into your repository; do not overwrite newer work blindly.
3. Install dependencies using Node.js 22 or later: `npm install`.
4. Run `npm run typecheck`, `npm run lint`, and `npm run build`.
5. On a disposable PostgreSQL database, apply migrations 0001, 0002, 0003 and 0004 in numeric order.
6. Complete the acceptance checklists in `docs/PHASE_6_INBOUND_RECEIVING.md` and `docs/PHASE_7_OUTBOUND_ORDERS.md`.
7. Keep all write APIs disabled on the public unauthenticated Vercel demo. The demo tenant gate is not authentication or authorization.

## Validation status
The source ZIP and included phase bundle were checked for archive integrity before packaging. Dependency installation, TypeScript, ESLint, production build, PostgreSQL migrations/integration and browser end-to-end tests have not been verified in this environment. Run them in your project environment before deployment.

## Operational demo target
A credible end-to-end warehouse workflow demo is targeted after Phase 9 is implemented and tested. Production readiness is separate and requires authentication/authorization, tenant isolation/RLS, rate limiting, backups, monitoring, security review and load/concurrency testing.

## Integrated friend-demo kit (December 2026)
This delivery adds a browser-persisted operational walkthrough on top of the existing Phase 6/7 codebase:
- Inbound receipt register and receive-stage progression.
- Putaway task queue and completion progression.
- Outbound order lifecycle: new → allocated → picking → packed → dispatched.
- Picking task progression.
- Replenishment task progression.
- Cycle-count task progression.
- Returns and inspection progression.
- Create/search/advance/reset demo records; changes persist in the same browser using localStorage.
- Overview dashboard and navigation for the operational workflows.

### Important boundary
The new operational walkthrough is a **browser-local workflow simulation**. It is deliberately login-free and needs no database or API environment variables for the friend demo. It does not post inventory ledger transactions, reserve/decrement real stock, synchronize across browsers/users, connect carriers, or replace the existing PostgreSQL services. Existing Phase 4–7 database services and migrations remain included, but database-backed inbound/outbound flows still need integration and acceptance testing before they can be described as fully operational. Do not enable public write APIs on the unauthenticated Vercel site.

### Run locally
1. Install Node.js 22 or later.
2. Extract the ZIP and open the project folder in VS Code.
3. Run `npm install`.
4. Run `npm run dev` and open `http://localhost:3000`.
5. Open Inbound, Putaway, Outbound, Picking, Replenishment, Cycle Counting and Returns. Create records and advance their statuses. Use **Reset demo** to restore the seeded records.

### Deploy to the public Vercel demo
1. Commit and push this project to the intended GitHub repository/branch.
2. In Vercel, ensure the project points to that repository and branch.
3. Keep database-backed write API environment flags disabled; the browser demo does not need them.
4. Deploy and test the operational screens in a fresh browser session.
5. Note that browser-local changes are per-browser and are not visible to your friend on another device.

### Validation
The ZIP archive is integrity-checked. This environment did not have the project's installed npm dependencies, so `npm run typecheck`, `npm run lint`, `npm run build`, PostgreSQL migrations, and browser E2E tests were not run. This delivery is an integrated demo workflow, not a claim of production readiness.
