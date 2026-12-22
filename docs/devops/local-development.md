# Local development

## Requirements
- Node 22.23+ (see `.nvmrc`), pnpm 10, Docker Desktop

## One command
```bash
pnpm install
pnpm dev        # or: pnpm web
```
The command does the following:
1. Checks that Docker is running.
2. Creates `apps/cms/.env` from `.env.example` with **random** secrets on the first run. Never commit this file.
3. Starts **postgres, redis, minio, mailpit** and waits for their healthchecks, then creates the buckets (`minio-init`) and starts **clamav**. ClamAV downloads virus signatures on its first start, which takes 1–2 minutes.
4. Runs **web** and **cms** with hot reload.

| Service | URL |
|---|---|
| Website | http://localhost:3500/tr/ |
| Admin panel | http://localhost:3501/admin (the first visit asks you to create the owner account) |
| API health | http://localhost:3501/api/health |
| MinIO console | http://localhost:9001 (user `zarf`, password from `MINIO_ROOT_PASSWORD`, dev default in compose) |
| Mailpit (e-mails) | http://localhost:8026 |
| Postgres | `localhost:5432` (zarf / zarf_dev_password) |

Load the phase-1 content into the CMS:
```bash
pnpm seed
```

## Other commands
| Command | What it does |
|---|---|
| `pnpm dev:docker` | Whole stack in containers (builds the web and cms images) |
| `pnpm infra:up` / `infra:down` | Start or stop only the Docker services |
| `pnpm infra:reset` | Stop and **delete all data volumes** |
| `pnpm infra:logs` | Follow the container logs |
| `pnpm dev:web-only` | The website alone (forms end with a WhatsApp summary) |
| `node scripts/smoke-api.mjs` | End-to-end API check against the running stack |
| `pnpm --filter @zarf/cms migrate:create <name>` | New DB migration after a schema change |

## Ports
Everything binds to `127.0.0.1`. Override with env vars (`WEB_PORT`, `CMS_PORT`, `POSTGRES_PORT`, `MINIO_PORT`, `MAILPIT_UI_PORT` …) if something else uses them.

## How the website talks to the API in dev
`apps/web/.env.development` sets `NEXT_PUBLIC_API_URL=http://localhost:3501`, so `HttpLeadService` is used:
1. The browser asks the API for a presigned upload.
2. It POSTs the file directly to MinIO (into `quarantine/`).
3. It completes the upload; the scan job then moves the file to `clean/`.
4. It submits the lead.

The GitHub Pages build has no API URL and ends the form with a summary to send on WhatsApp; nothing is stored or transmitted.

## Troubleshooting
- **`Docker is not running`:** start Docker Desktop.
- **Port already allocated:** another project uses the port; set e.g. `POSTGRES_PORT=5433` and update `DATABASE_URL` in `apps/cms/.env`.
- **Uploads stay `pending`:** ClamAV is still loading signatures (`pnpm infra:logs`); the job retries every minute.
- **After the ZARF rename (ADR-0019):** the compose project is now `zarf`, so the first `pnpm dev` creates fresh volumes; run `pnpm seed` once. Update an existing `apps/cms/.env` from `.env.example` (DB user/name, MinIO user, buckets are now `zarf*`). Old `revion_*` volumes can be deleted with `docker volume ls` / `docker volume rm`.
- **Admin schema errors after pulling changes:** `pnpm infra:reset` (deletes local data) and `pnpm dev` again.
