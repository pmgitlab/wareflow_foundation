# Phase 4 Test Plan

Run against a disposable PostgreSQL database with a seeded tenant and valid product/location fixtures.

1. Feature disabled: GET and POST return 503 and do not connect to PostgreSQL.
2. Receipt: destination balance increases by quantity; one movement and one audit event are inserted.
3. Transfer: source decreases and destination increases by the same quantity in one transaction.
4. Transfer insufficiency: no balance or movement changes occur.
5. Adjustment decrease: cannot consume reserved, allocated or quarantined stock.
6. Adjustment increase: target balance increases.
7. Idempotency: replay with identical payload returns original movement; altered payload with same key returns 409.
8. Tenant/location checks: invalid tenant or warehouse location is rejected.
9. Append-only: UPDATE and DELETE on stock_movements fail.
10. Atomic rollback: force a movement insert failure and confirm the balance update rolls back.
