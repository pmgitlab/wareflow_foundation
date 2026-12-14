# Phase 0 – Client discovery decisions required

Do not hard-code the following unknowns. Capture and approve them with the Australian client before production rollout.

| Topic | Required answer |
|---|---|
| Legal structure | Tenant/company structure, ABN requirements, contracting entity |
| Warehouses | Sites, timezone, operating hours, storage zones, docks, cross-dock needs |
| Throughput | Orders/day, order lines/day, receipts/day, peak concurrent scanners, seasonal peak |
| Inventory | SKU count, ownership model, UOM, lots, serials, expiry, catch weights, kits/BOM |
| Industries | Actual product categories and relevant handling/compliance controls |
| Operations | Receiving, QC, putaway, replenishment, wave/batch/zone picking, packing, returns |
| Devices | Rugged Android models, scanners, printers, label formats, Wi-Fi dead zones |
| Integrations | ERP, eCommerce, marketplaces, accounting, carriers, EDI, API access and sandboxes |
| Commercial | Client contracts, rate cards, billing cadence, GST treatment, approvals, credit notes |
| Service levels | Dispatch cutoffs, order SLA, receiving SLA, inventory accuracy targets |
| Security | Identity provider, MFA, SSO, roles, audit retention, data residency |
| Resilience | Backup RPO/RTO, recovery tests, uptime and support hours |
| TMS boundary | Confirm route planning, fleet, driver app and ePOD are separate TMS scope or excluded |
