# Phase 1 implementation backlog

## P1 – Security-critical foundation
- [ ] Confirm identity provider, SSO and MFA requirements.
- [ ] Implement authentication callback and server-side session validation.
- [ ] Implement active tenant membership resolution.
- [ ] Implement permission and warehouse/client scope guards.
- [ ] Implement tenant context transaction wrapper.
- [ ] Add PostgreSQL RLS after connection-pool tests pass.
- [ ] Add cross-tenant and cross-client negative security tests.

## P2 – Tenant setup and administration
- [ ] Company CRUD with ABN validation policy agreed by client.
- [ ] Tenant memberships and invitations.
- [ ] Role and permission administration.
- [ ] Client onboarding and access grants.
- [ ] Warehouse, zone and location CRUD.
- [ ] Audit event middleware and append-only database role.

## P3 – Engineering quality
- [ ] Add package lockfile and dependency scanning.
- [ ] Add unit, route-handler and database integration tests.
- [ ] Add migration CI using ephemeral PostgreSQL.
- [ ] Add structured logs, correlation IDs and error monitoring.
- [ ] Add backup/restore test and operational runbook.
- [ ] Confirm deployment region and data residency.
