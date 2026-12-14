# Security and tenant isolation plan

## Tenant context
The authenticated server context must determine `tenant_id`. Do not accept tenant scope solely from request body, query string, local storage or a client-selected header. A user may belong to more than one tenant, but switching tenant requires a server-validated active membership.

## Scope hierarchy
Tenant → Company → Warehouse and Client. Warehouse access and client access are independent grants. A 3PL operator can have access to multiple clients at one site; a client user can only see the explicitly granted client account(s). Company-owned stock is not implicitly client-owned stock.

## PostgreSQL RLS rollout
RLS is intentionally not enabled in the first migration because it is unsafe to enable policies before every connection/transaction path reliably sets context. Before enabling:
1. Create a non-owner application database role (never use table owner/superuser for application traffic).
2. Set `app.tenant_id` with `SET LOCAL` inside every transaction after server-side membership validation.
3. Enable and FORCE ROW LEVEL SECURITY on tenant-owned tables.
4. Add `USING` and `WITH CHECK` policies based on `current_setting('app.tenant_id', true)::uuid`.
5. Add warehouse/client scope predicates for tables requiring narrower access.
6. Test missing context, malformed context, cross-tenant reads/writes, pooled connection reuse and background jobs.

## Authorization
Permission codes should be resource/action pairs, e.g. `inventory.balance.read`, `inventory.adjustment.create`, `inventory.adjustment.approve`, `warehouse.location.manage`. Roles bundle permissions; membership grants roles; warehouse/client access tables constrain the scope. High-risk operations require approval policies and reason capture.

## Audit
Audit events should be append-only for application roles. Capture actor, tenant, action, entity, reason, source, timestamp and correlation ID. Do not place credentials, tokens, payment data or unnecessary personal information in before/after JSON.

## Operational security tests
- Tenant A cannot read/update/delete Tenant B data even with guessed UUIDs.
- Client user cannot access another client within same tenant.
- Warehouse operator cannot access an unassigned warehouse.
- User cannot grant permissions they do not possess.
- Revoked membership and expired sessions are rejected.
- Idempotency key cannot be replayed with a different request hash.
- Audit events cannot be edited/deleted by normal application role.
