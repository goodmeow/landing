# scripts Agent Guide

## Package Identity
- Operational shell scripts (`scripts/deploy.sh`, `scripts/backup-blog.sh`, `scripts/install-ghost-theme.sh`) supporting production deployment, Ghost theme rollout, and Ghost blog backups.
- Build metadata (`x-build`) is injected by `buildVersionPlugin()` in `vite.config.ts` across all three HTML entrypoints (`dist/index.html`, `dist/stream.html`, `dist/privacy.html`).

## Setup & Run
- `bash -n scripts/deploy.sh scripts/backup-blog.sh scripts/install-ghost-theme.sh` – syntax-check shell scripts.
- `./scripts/install-ghost-theme.sh [--activate]` (or `make blog-theme-install` / `blog-theme-deploy`) – GScan-validate, copy `ghost-theme/folio-editorial` into the Ghost themes directory, optionally activate it, and restart `blog_ghost`.
- `CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... ./scripts/deploy.sh` – run clean-tree guard, `npm ci --ignore-scripts`, tests, zero-warning ESLint, build, copy visitor metrics into `dist/` when present, and deploy the `landing` Cloudflare Worker with Wrangler (`wrangler.jsonc` + `worker/landing-worker.js`). GitHub pushes do not trigger a Cloudflare build; deploy manually after pushing.
- `npm run build` – exercises the Vite build metadata injection.

## Patterns & Conventions
- ✅ DO keep shell scripts strict (`set -eu` / `set -euo pipefail`) and executable (`chmod +x`).
- ✅ DO keep `scripts/deploy.sh` non-mutating during lint checks (`./node_modules/.bin/eslint src vite.config.ts --max-warnings=0`, not `eslint --fix`).
- ❌ DON'T add source-mutating build stamp scripts; metadata belongs in the Vite build transform.
- ✅ Respect repo boundaries—scripts should not write outside the repository root unless targeting an explicit ops path (e.g., `/home/ubuntu/backups` in `backup-blog.sh`).

## Touch Points / Key Files
- Production landing deploy script: `scripts/deploy.sh`
- Ghost theme install/activate script: `scripts/install-ghost-theme.sh`
- Nightly Ghost + MySQL backup script: `scripts/backup-blog.sh`
- Build metadata plugin: `vite.config.ts`

## JIT Index Hints
- `rg -n "x-build|buildVersion" vite.config.ts src scripts` – find metadata related code.
- `rg -n "wrangler|docker compose|rsync" scripts Makefile` – inspect deployment steps.

## Common Gotchas
- Build metadata should not dirty source HTML shells; inject it into `dist/{index,stream,privacy}.html`.
- Missing `<meta name="x-build">` in `index.html`, `stream.html`, or `privacy.html` leaves the footer without build metadata.

## Pre-PR Checks
- `bash -n scripts/deploy.sh scripts/backup-blog.sh scripts/install-ghost-theme.sh && npm run build`
