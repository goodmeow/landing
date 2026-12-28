# goodmeow.my.id Agent Guide

## Project Snapshot
- Simple single-app repo: Vite 7 + React 18 + TypeScript 5.6 landed under `src/`, infra and scripts alongside.
- Full Editorial Folio UI powered by `@goodmeow-prj/folio-ui-prj` (`0.1.5`), vendored at `vendor/goodmeow-prj-folio-ui-prj-0.1.5.tgz`, with token-pure CSS in `src/styles/globals.css` and Ghost Content API integration.
- Code is licensed under `GPL-3.0-only` (`LICENSE`, `THIRD_PARTY_NOTICES.md`); website editorial content remains `CC BY-SA 4.0` (`LICENSE.md`).
- Each major directory ships its own `AGENTS.md`; closest file wins when editing.

## Root Setup Commands
- `npm install` / `npm ci` – install dependencies standalone using the vendored `vendor/goodmeow-prj-folio-ui-prj-0.1.5.tgz` tarball.
- `npm run dev` – start Vite dev server on `http://localhost:5173`.
- `npm test` – run Vitest suites (`ghost`, `seo`, `folio-foundation`, `ghost-theme`, `use-build-info`, `editorial-shell`, `index`, `routes`).
- `npm run lint` – ESLint with autofix; also run `./node_modules/.bin/eslint src vite.config.ts --max-warnings=0` before commits.
- `npm run build` – type-checks via `tsc`, stamps `dist/index.html`, `dist/stream.html`, and `dist/privacy.html` (`x-build`), and emits `dist/`.
- `npm run preview` – serve the last production build.
- `CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... ./scripts/deploy.sh` (or `make landing-deploy` with those variables set) – build, test, and deploy the landing Worker (`www.goodmeow.my.id`) via Wrangler.
- GitHub pushes do **not** auto-build/auto-deploy the Worker in Cloudflare; run the Wrangler deploy command manually after pushing, and run `make blog-theme-deploy` for Ghost theme changes.
- `make landing-local` – build and serve landing via nginx on `http://localhost:8088`.
- `make stack-local` – run local production-like landing + Ghost + MySQL stack.
- `make blog-theme-check` – validate `ghost-theme/folio-editorial` with GScan.
- `make blog-theme-deploy` – copy the theme into Ghost, activate it, and restart `blog_ghost`.

## Updating Vendored `@goodmeow-prj/folio-ui-prj`
- `@goodmeow-prj/folio-ui-prj` is consumed via `"file:vendor/goodmeow-prj-folio-ui-prj-0.1.5.tgz"` so `npm ci` works offline without `/mnt/data/folio`.
- To refresh the tarball after upstream framework changes:
  1. Build `/mnt/data/folio/packages/ui`.
  2. Pack into `vendor/`: `npm pack /mnt/data/folio/packages/ui --pack-destination vendor`
  3. Run `npm install` to refresh `package-lock.json` and verify `npm test && npm run build`.

## Ghost Theme (`ghost-theme/folio-editorial`)
- Ghost remains the CMS; `folio-editorial` is a Handlebars theme (no React) that shares Folio tokens, the `folio-theme` localStorage key, and the exact zero-FOUC init script with the landing app.
- `assets/css/tokens.css` must stay byte-identical to `node_modules/@goodmeow-prj/folio-ui-prj/dist/tokens.css`; `src/lib/ghost-theme.test.ts` enforces parity plus required templates/partials and token-pure `screen.css`.
- Theme CSS uses `fe-*` classes over Folio tokens only; Ghost's built-in `journal` theme remains installed for rollback.
- Ghost's legacy custom font settings (`heading_font`, `body_font`) are cleared so the blog uses Geist; if the Ghost announcement bar is enabled, `folio-theme.js` offsets the fixed masthead until the bar scrolls away.
- Edit the source in `ghost-theme/folio-editorial/`, run `make blog-theme-check` (GScan) and `make blog-theme-deploy` (sync + activate + restart). See the theme README for rollback.

## Visitor Metrics Pipeline
- The `landing` Cloudflare Worker (`worker/landing-worker.js`) counts human vs bot requests into D1 table `daily_requests` (`date`, `human`, `bot`; UTC date, no raw IPs/cookies) using `ctx.waitUntil`, classifies with the same user-agent/path heuristic as the old script, and serves the last 90 days from `/visitor-metrics.json`. A daily cron trigger (`17 0 * * *`) prunes rows older than 90 days. If D1 fails or is empty, the endpoint falls back to the deployed `dist/visitor-metrics.json` snapshot.
- Schema/seed lives in `worker/migrations/0001_daily_requests.sql`; apply with `CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... ./node_modules/.bin/wrangler d1 execute DB --remote --file worker/migrations/0001_daily_requests.sql`.
- `scripts/visitor-metrics.mjs` remains the legacy hourly host aggregation from `docker logs landing_www` into `metrics/visitor-metrics.json` (git-ignored; monotonic max merge). `scripts/deploy.sh` copies that snapshot into `dist/` as the D1 fallback. Test it with `node scripts/visitor-metrics.mjs --input <log-file>` when you do not want to call Docker logs.

## Universal Conventions
- TypeScript + React functional components, 2-space indent, imports ordered types → builtins → externals → `@/` aliases → relatives.
- CSS layers load in `src/main.tsx` as `@goodmeow-prj/folio-ui-prj/styles.css` → `@goodmeow-prj/folio-ui-prj/base.css` → `@/styles/globals.css`.
- Token purity: never hardcode `#hex` colors, non-zero `border-radius`, non-`none` `box-shadow`, or `backdrop-filter` in `src/styles/globals.css` or JSX/SVG components.
- Zero HeroUI, Tailwind CSS, PostCSS, or Framer Motion dependencies.
- Keep lint disables rare and justified; rely on ESLint autofix and verify zero warnings.
- Commits stay short and imperative (e.g., `feat: revamp routes with folio`); PRs list manual QA steps and screenshots for UI shifts.

## Security & Secrets
- Never commit API keys or tokens; reference `.env.example` and keep secrets in `.env.local`.
- Ghost credentials surface via `VITE_GHOST_CONTENT_URL` / `VITE_GHOST_CONTENT_KEY`; treat them as secrets.
- PII should not enter the repo or logs; scrub sample data before sharing.

## JIT Index (what to open, not what to paste)

### Directory Map
- Web app source: `src/` → [see src/AGENTS.md](src/AGENTS.md)
- Shared components: `src/components/` → [see src/components/AGENTS.md](src/components/AGENTS.md)
- Hooks: `src/hooks/` → [see src/hooks/AGENTS.md](src/hooks/AGENTS.md)
- Routed pages: `src/pages/` → [see src/pages/AGENTS.md](src/pages/AGENTS.md)
- Styling system: `src/styles/` → [see src/styles/AGENTS.md](src/styles/AGENTS.md)
- Build scripts: `scripts/` → [see scripts/AGENTS.md](scripts/AGENTS.md)
- Infra manifests: `deploy/` → [see deploy/AGENTS.md](deploy/AGENTS.md)

### Quick Find Commands
- `rg -n "export function" src` – enumerate exported React functions.
- `rg -n "EditorialLink|EditorialShell" -g'*.tsx' src` – locate shared Folio shell and link usage.
- `rg -n "useState" src/pages` – inspect stateful page logic.
- `rg -n "fetch(" src/pages/index.tsx` – review Ghost API access.
- `rg -n "docker-compose" deploy` – scan compose manifests.

## Definition of Done
- `npm test`, `npm run lint`, `./node_modules/.bin/eslint src --max-warnings=0`, and `npm run build` succeed locally with zero warnings.
- Manual QA covers the 7-theme `ThemePanel` switcher, Ghost “Latest Writing” fetch/fallback, keyboard shortcuts (`1`–`6`, `j`/`k`, `g`, `Escape`), subpage navigation, and footer build tag.
- Update relevant `AGENTS.md` and `DESIGN.md` entries when adding patterns or commands.
