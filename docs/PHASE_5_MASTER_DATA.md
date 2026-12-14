# Phase 5 — Product & Warehouse Master Data

## Scope

This phase adds tenant-scoped API foundations for the product catalogue and warehouse structure:

- Product list/create/update, including inventory owner, SKU, base UOM, industry profile, traceability policy, dimensions and attributes.
- Warehouse list/create, tied to a company in the same tenant.
- Zone list/create within a warehouse.
- Storage-location list/create within a warehouse and zone.
- Product and warehouse creation audit events.
- Request validation, duplicate-code handling, and tenant predicates on all repository reads/writes.

## API routes

| Method | Route | Purpose |
|---|---|---|
| GET, POST | `/api/v1/products` | List and create products |
| PATCH | `/api/v1/products/:id` | Update product master data or status |
| GET, POST | `/api/v1/warehouses` | List and create warehouse sites |
| GET, POST | `/api/v1/warehouses/:id/zones` | List and create zones |
| GET, POST | `/api/v1/warehouses/:id/locations` | List and create storage locations |

## Enablement and safety

The routes are disabled by default. To enable a dedicated development/demo environment only:

1. Apply migrations `0001_foundation` and `0002_inventory_engine` to a non-production PostgreSQL database.
2. Configure `DATABASE_URL` and `WAREFLOW_DEMO_TENANT_ID` for an existing tenant.
3. Set `WAREFLOW_MASTER_DATA_API_ENABLED=true` in the deployment environment.
4. Confirm company/client/warehouse seed records exist before creating dependent records.
5. Test cross-tenant IDs, duplicate SKU/site codes, invalid owners, invalid zones, and invalid parent locations.

**Important security boundary:** this phase uses the explicit server-side `WAREFLOW_DEMO_TENANT_ID` bootstrap, matching the existing inventory demo API. It is not user authentication or production tenant authorization. Do not enable these routes on a public production deployment until OIDC identity, membership/role authorization, tenant selection from a verified session, rate limiting, and database RLS have been implemented and reviewed. Never accept tenant IDs from request bodies or query strings.

## Known limitations

- No UI form has been connected to these endpoints yet; existing catalogue pages remain sample-data views.
- Product identifiers/barcodes are read as a primary identifier but identifier create/update workflows are not yet included.
- Warehouse updates/deactivation and zone/location update/deactivation are not included.
- No database migration is added because Phase 1 already defines the required product, warehouse, zone and location tables. Confirm the baseline migration is applied before testing.
- PostgreSQL execution, live deployment, and end-to-end tests require the user's configured database and Vercel environment; they have not been run in this package build.

## Acceptance checklist

- [ ] Apply baseline migrations to a disposable PostgreSQL database.
- [ ] Verify GET returns only records for configured tenant.
- [ ] Create product with and without client ownership.
- [ ] Reject malformed SKU/name/UOM and invalid owner references.
- [ ] Reject duplicate SKU for the same owner.
- [ ] Create warehouse for a company in the configured tenant; reject foreign company IDs.
- [ ] Create zone only under an active tenant warehouse.
- [ ] Create location only under an active zone belonging to that warehouse.
- [ ] Verify product/warehouse audit events.
- [ ] Add authenticated UI workflows and Playwright coverage in the next iteration.
