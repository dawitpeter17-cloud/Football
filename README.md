# TactiScope Football Analyser

Production monorepo migration of the working prototype in `app/` (copied to `legacy/app/`).

## Phase 0 + Phase 1 status

This tree currently contains:

- pnpm + Turborepo workspaces
- `packages/shared` Zod contracts
- `packages/tactics-core` ported unit metrics, homography, pitch, stats, report derivation
- `apps/api` NestJS auth, projects, players, templates, tags, prototype JSON/CSV/XML import
- `apps/web` React shell with Home, Projects, Analyse tagging against the API
- `apps/ai` FastAPI contract with **not_configured** stubs
- `apps/worker` BullMQ scaffold; FFmpeg jobs are not implemented yet
- Docker Compose + GitHub Actions

Later phases (video storage, drawing, reports, chat, hardening) are not done.

## Run locally

```bash
cp .env.example .env
docker compose up -d postgres redis minio
# Postgres is published on host port 5433 so it does not collide with other local databases.
pnpm install
pnpm --filter @tactiscope/shared build
pnpm --filter @tactiscope/tactics-core build
pnpm --filter @tactiscope/api prisma:generate
DATABASE_URL=postgresql://tactiscope:tactiscope@localhost:5433/tactiscope pnpm --filter @tactiscope/api prisma:push
DATABASE_URL=postgresql://tactiscope:tactiscope@localhost:5433/tactiscope pnpm --filter @tactiscope/api seed
pnpm --filter @tactiscope/api dev
pnpm --filter @tactiscope/web dev
```

Open http://localhost:5173 and sign in with `admin@tactiscope.local` / `ChangeMeNow!`.

Full stack: `docker compose up --build` then http://localhost:8080.

The original prototype is unchanged in `app/` and `legacy/app/`.

## Tests

```bash
pnpm test
```
