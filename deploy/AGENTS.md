# deploy Agent Guide

## Package Identity
- Docker Compose manifests and nginx configs for local preview and rollback of the static landing bundle, plus the Ghost blog stack.
- Production `www.goodmeow.my.id` is served by the Cloudflare Worker in `wrangler.jsonc` / `worker/landing-worker.js`; keep these files as legacy/local fallback unless intentionally rolling back.
- Treated as reference infrastructure—coordinate with ops before changing.

## Setup & Run
- `docker compose -f deploy/docker-compose.yml up -d` – serve the built `dist/` bundle via nginx.
- `docker compose -f deploy/docker-compose.yml -f deploy/docker-compose.local.yml up` – include localhost port exposure.
- `docker compose -f deploy/docker-compose.blog.yml --env-file deploy/.env.blog up -d` – bring up the Ghost + MySQL stack.
- `make stack-local` – build/serve landing locally and start Ghost + MySQL together.
- `docker compose -f deploy/docker-compose.yml down` – tear everything down.

## Patterns & Conventions
- ✅ DO keep volumes relative to repo root (e.g., `../dist`) so CI/CD paths remain stable.
- ✅ DO update `deploy/nginx/site.conf` for the static landing container; `/stream` and `/privacy` serve their own prebuilt HTML shells (`dist/stream.html`, `dist/privacy.html`). `deploy/nginx/goodmeow.conf` is a legacy reverse-proxy template, not the live prod config.
- ❌ DON'T commit secrets into `.env.blog`; rely on local files ignored by git.
- ✅ Maintain external network references (`web`)—they assume Traefik/Reverse-proxy orchestration in production.
- ✅ Keep landing and blog under separate Compose project names via the Makefile to avoid orphan cleanup crossing stacks.
- ✅ Document any new compose services in PRs so infra partners stay aligned.

## Touch Points / Key Files
- Primary compose file: `deploy/docker-compose.yml`
- Local overrides: `deploy/docker-compose.local.yml`
- Ghost stack: `deploy/docker-compose.blog.yml`
- nginx configs: `deploy/nginx/site.conf`, legacy template `deploy/nginx/goodmeow.conf`

## JIT Index Hints
- `rg -n "image:" deploy/docker-compose*.yml` – inspect container base images.
- `rg -n "server_name" deploy/nginx` – find host configuration.
- `rg -n "volumes" deploy/docker-compose.yml` – review bind mounts.

## Common Gotchas
- Compose files expect prebuilt assets under `dist`; run `npm run build` before spinning containers.
- External network `web` must exist (`docker network create web`) prior to `up`.
- Blog compose needs `--env-file deploy/.env.blog` so `${MYSQL_*}` values are available for MySQL initialization.
- MySQL volume paths (`../blog_mysql`) store persistent data—do not delete without backups.
- Ghost themes live outside the repo checkout under `/home/ubuntu/blog_data/blog_content/themes`; the source of truth is `ghost-theme/folio-editorial/` and `scripts/install-ghost-theme.sh` (or `make blog-theme-deploy`) syncs and activates it.

## Pre-PR Checks
- `docker compose -f deploy/docker-compose.yml config`
- `docker compose -f deploy/docker-compose.blog.yml --env-file deploy/.env.blog config --quiet`
