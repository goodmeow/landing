# goodmeow.my.id Landing

React + Vite landing page for the goodmeow.my.id brand at [goodmeow.my.id](https://www.goodmeow.my.id/). The app fetches the latest posts from Ghost at runtime, presents bio/credentials/contact sections in a 6-spread editorial layout, and surfaces the current build metadata.

## Stack
- React 18, TypeScript, Vite 7
- `@goodmeow-prj/folio-ui-prj` (`0.1.5`, vendored at `vendor/goodmeow-prj-folio-ui-prj-0.1.5.tgz`) with 7 WCAG 2.2 AA editorial themes and zero-FOUC theme initialization
- Token-pure CSS (`src/styles/globals.css`) layered over `@goodmeow-prj/folio-ui-prj/styles.css` and `@goodmeow-prj/folio-ui-prj/base.css`
- Ghost Content API for the “Latest Writing” section

## Getting Started
```bash
npm ci                                      # install dependencies offline via vendored tarball
npm run dev                                 # start Vite on http://localhost:5173
npm test                                    # run Vitest suites
npm run lint                                # lint + autofix
./node_modules/.bin/eslint src vite.config.ts --max-warnings=0
npm run build                               # type-check, stamp dist/{index,stream,privacy}.html, and emit dist/
npm run preview                             # serve the production bundle locally
```

Environment variables live in `.env.local` (see `.env.example`). At minimum set:
```
VITE_GHOST_CONTENT_URL=https://blog.goodmeow.my.id/ghost/api/content/posts/
VITE_GHOST_CONTENT_KEY=<ghost-content-api-key>
```

## Local Production Stack
```bash
make landing-local     # build and serve landing via nginx on http://localhost:8088
make blog-local        # start Ghost + MySQL using deploy/.env.blog
make stack-local       # run landing-local and blog-local together
make stack-local-down  # stop the local landing and blog stacks
```

`blog-local` mirrors production wiring: Ghost joins the external `web` network as `blog`, while MySQL stays on the private compose network. Create the external network first if needed:
```bash
docker network create web
```
The Makefile uses separate Compose project names for landing and blog so each stack can be recreated without orphan-container warnings.

## Visitor Pulse

The homepage Visitor Pulse spread pulls `/visitor-metrics.json` at runtime.
The Worker records daily human vs bot/scanner request counts in the D1
`daily_requests` table (UTC dates; no raw IP addresses, cookies, or client
scripts), serves the last 90 days from D1, and falls back to the deployed
snapshot if D1 is unavailable. A daily cron trigger prunes rows older than 90
days. Apply the schema once per database:

```bash
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... \
  ./node_modules/.bin/wrangler d1 execute DB --remote \
  --file worker/migrations/0001_daily_requests.sql
```

Bot classification is a server-side heuristic from user-agent and suspicious
paths (`.git`, `.svn`, robots). The legacy host script/cron below still exists
for nginx logs and as the snapshot fallback source:

```bash
node scripts/visitor-metrics.mjs
```

It writes the git-ignored `metrics/visitor-metrics.json`; `scripts/deploy.sh`
copies that file into `dist/` as the fallback snapshot.

## Ghost Theme

The blog at `blog.goodmeow.my.id` runs Ghost 6 with the custom
`folio-editorial` theme, sourced from `ghost-theme/folio-editorial/` in this
repo. It mirrors the landing site's Folio tokens, 7-theme switcher, and
zero-FOUC theme init script while letting Ghost keep admin, content, RSS,
sitemap, and backups.

```bash
npx --yes gscan ghost-theme/folio-editorial   # or: make blog-theme-check
make blog-theme-deploy                        # copy theme, activate, restart blog_ghost
```

`scripts/install-ghost-theme.sh` validates with GScan, copies the theme into
`/home/ubuntu/blog_data/blog_content/themes/folio-editorial`, optionally sets
`active_theme=folio-editorial`, and restarts `blog_ghost`. Rollback to the
built-in `journal` theme is available from Ghost Admin → Design or by setting
`active_theme` back to `journal` and restarting the container. See
[`ghost-theme/folio-editorial/README.md`](./ghost-theme/folio-editorial/README.md)
for details.

## Deployment Notes
- `dist/` contains the static bundle (including prebuilt `index.html`, `stream.html`, and `privacy.html` shells); it is deployed to the `landing` Cloudflare Worker with Static Assets at `www.goodmeow.my.id`.
- `wrangler.jsonc` binds the `./dist` assets directory and the `DB` D1 database, and `worker/landing-worker.js` mirrors the old nginx routing: `/stream` and `/privacy` HTML shells, canonical `.html`/trailing-slash redirects, real 404 shell responses, security headers, and immutable `/assets/*` caching.
- Deploy from a machine that has Node and Cloudflare credentials: `CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... ./scripts/deploy.sh` (or `make landing-deploy` with those variables set). It refuses a dirty tree, runs tests, strict zero-warning lint, and build, copies the visitor metrics snapshot into `dist/` when present, and runs Wrangler deploy. The Cloudflare API token needs Workers Scripts edit access.
- Pushing landing to GitHub does **not** trigger a Cloudflare Workers Build/deploy; deploy the Worker manually with the Wrangler command above. Ghost theme changes are also deployed manually with `make blog-theme-deploy`.
- The legacy Docker/nginx manifests remain under `deploy/` for local preview (`make landing-local`) and rollback (`make landing-vps-deploy`); use `make blog-deploy` for Ghost + MySQL and `make blog-theme-deploy` to ship theme changes without recreating the blog database.
- Vite stamps `dist/index.html`, `dist/stream.html`, and `dist/privacy.html` with `YYYY.MM.DD+<shortSHA>` during `npm run build` so the footer shows the current deploy without dirtying source files.
- `deploy/nginx/goodmeow.conf` was the legacy Nginx vhost; `caddy-proxy` at `/home/ubuntu/rev-prox/caddy/conf.d/goodmeow.caddy` still serves Ghost and other subdomains. The apex `goodmeow.my.id` should be bound to the same Worker (its handler already 301s to `www`) or a Cloudflare Redirect Rule.

## Backups
- Blog data lives outside the checkout in `/home/ubuntu/blog_data` (`blog_mysql`, `blog_content`).
- `scripts/backup-blog.sh` dumps both into `/home/ubuntu/backups` and prunes after 14 days; it runs from cron at 02:15.

## Additional Resources
- Contributor & operations guide: [AGENTS.md](./AGENTS.md)
- Design system guide: [DESIGN.md](./DESIGN.md)
- SEO assets: `public/robots.txt`, `public/site.webmanifest`, `public/sitemap.xml`

## License
- Application code is licensed under [GPL-3.0-only](./LICENSE) (see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for upstream Folio attributions).
- Site editorial content is licensed under [CC BY-SA 4.0](./LICENSE.md).
