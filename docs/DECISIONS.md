# Architecture decision records

## ADR-001: Modular monolith first
**Decision:** Start with a single Next.js/TypeScript application and explicit domain modules rather than microservices.
**Reason:** The product is at foundation stage; transactional inventory correctness and tenant isolation are more important than early service distribution. Extract services only after measured load or organisational boundaries justify it.

## ADR-002: PostgreSQL as system of record
**Decision:** PostgreSQL stores tenant, master, operational and financial records. Redis is not a source of truth.
**Reason:** Strong transactions, relational constraints, concurrency control and reporting are central to WMS correctness.

## ADR-003: Append-only inventory movements
**Decision:** Posted inventory changes are represented by immutable stock movement records; corrections use compensating movements.
**Reason:** This preserves traceability and enables reconciliation and audit.

## ADR-004: Explicit owner and physical location dimensions
**Decision:** Stock ownership is separate from physical warehouse/location.
**Reason:** Shared 3PL facilities can store multiple clients' inventory alongside operator-owned inventory.

## ADR-005: External identity provider
**Decision:** Integrate an OIDC-compatible identity provider rather than create a custom password system.
**Reason:** MFA, recovery, SSO and lifecycle controls should use a maintained identity platform. Provider selection remains a client discovery decision.

## ADR-006: TMS excluded from initial WMS foundation
**Decision:** Include carrier integration, labels, manifests and tracking boundaries; exclude fleet, route planning and driver dispatch from the WMS foundation.
**Reason:** A full TMS is a distinct product scope and should be approved and planned separately.
