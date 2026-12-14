# WAREFLOW Demo Hosting Runbook

## Deployment scope
- Public, no-login demonstration of the Next.js UI.
- Illustrative sample figures only; no operational data entry or persistence.
- Single web container behind Caddy; HTTPS certificate issuance and renewal are automatic.
- PostgreSQL and Redis are not part of this hosted UI-only deployment because no current demo screen uses them.

## Server baseline
- Linux VPS with a supported Docker Engine and Docker Compose plugin.
- Minimum starting point: 2 vCPU, 4 GB RAM, 30 GB SSD. Increase resources if build runs on the server or demo traffic grows.
- Public DNS A record to the server IPv4 address.
- Firewall allows inbound TCP 80/443. SSH should be restricted to trusted administrators.

## Release steps
1. Install Docker Engine and Compose plugin on the VPS.
2. Configure DNS and wait until the hostname resolves to the VPS.
3. Clone the project repository.
4. Copy `deploy/.env.example` to `deploy/.env`; set the domain and certificate email.
5. Run `./deploy/deploy.sh` from the project root.
6. Confirm container health with `docker compose --env-file deploy/.env -f deploy/compose.yaml ps`.
7. Confirm `https://HOSTNAME/api/v1/health` returns HTTP 200 and open the homepage.

## Update / rollback
- Update: `git pull` followed by `./deploy/deploy.sh`.
- Logs: `docker compose --env-file deploy/.env -f deploy/compose.yaml logs -f`.
- Stop: `docker compose --env-file deploy/.env -f deploy/compose.yaml down`.
- Rollback: check out the previously approved Git commit and run the deploy script again.

## Demo safety
No authentication is configured by design. Treat the URL as public. Do not place real customer, staff, supplier, inventory, order, pricing or personal data in the demo. Do not use it to run warehouse operations. Authentication, authorization, database persistence, tenant isolation and transactional workflows are separate future milestones.

## Deployment blockers / external inputs
The repository contains a deployment bundle, but an actual live deployment still requires a VPS account/server, a domain or subdomain under the user's control, DNS access and SSH access. None of those credentials or target values are embedded in this project.
