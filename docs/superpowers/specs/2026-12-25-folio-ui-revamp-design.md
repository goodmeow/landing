# Folio Editorial UI Revamp Design Specification (`goodmeow.dev`)

Date: 2026-12-25  
Branch: `feat/folio-ui-revamp`  
Work Size: Project (full 4-route UI revamp and styling stack replacement)

## 1. Intent & Why

`goodmeow.dev` currently uses HeroUI, Tailwind CSS v4, and Framer Motion to render a rounded, glassmorphic, two-theme (`light` / `dark`) single-column landing site. The owner wants to replace that UI layer with an authentic **Full Editorial Folio** visual system powered by `folio-ui-framework` (`0.1.0`, developed locally at `/mnt/data/folio/packages/ui`).

The goal is to make `goodmeow.dev` read and behave like a crisp print-inspired technical notebook and IT operations publication—sharp `0px` corners, `1px` hairlines, zero drop shadows or blur, two-page `Spread` / `Page` layouts with a central spine, `Geist` + `Geist Mono` typography, and Folio's 7 WCAG 2.2 AA runtime themes—while removing HeroUI, Tailwind v4, and Framer Motion completely.

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
1. **Full Folio UI adoption across all 4 routes**: Rebuild `/`, `/stream`, `/privacy`, and `*` (`404`) using `folio-ui-framework` primitives (`ThemeProvider`, `ThemePanel`, `MastheadBand`, `Spread`, `Page`, `BodyColumns`, `Rule`, `Badge`, `DataTable`, `GridOverlay`, `useEditorialShortcuts`).
2. **7-theme WCAG 2.2 AA switcher with zero FOUC**: Ship all 7 built-in Folio themes (`lavender-press`, `newsprint`, `night-edition`, `gazette-mono`, `swiss-poster`, `forest-ochre`, `riso-pastel`), persisted under `localStorage['folio-theme']`, initialized before first paint via Folio's inline `getThemeInitScript()` in `index.html`.
3. **Self-contained dependency installation**: Vendor the built tarball from `/mnt/data/folio/packages/ui` (`npm pack`) into `vendor/folio-ui-framework-0.1.0.tgz` and install via `"file:vendor/folio-ui-framework-0.1.0.tgz"` so `npm ci` (including `scripts/deploy.sh`, clean checkouts, and CI) works standalone without `/mnt/data/folio` present on disk.
4. **Remove legacy UI/CSS dependencies**: Remove `@heroui/*`, `@heroicons/react`, `@react-types/shared`, `framer-motion`, `tailwindcss`, `@tailwindcss/*`, `postcss`, `src/hero.js`, `tailwind.config.js`, `postcss.config.js`, and obsolete components/hooks (`nav-button.tsx`, `page-header.tsx`, `theme-toggle.tsx`, `use-theme-preference.ts`, `use-theme-preference.test.ts`).
5. **Preserve all existing runtime behavior**:
   - Ghost Content API fetch on `/` (`VITE_GHOST_CONTENT_URL` defaulting to `https://blog.goodmeow.my.id/ghost/api/content/posts/`, `VITE_GHOST_CONTENT_KEY`, `limit=3`, `include=tags`, `fields=title,url,excerpt,published_at`, `AbortController`, and `parseGhostPosts` in `src/lib/ghost.ts`).
   - Live `CurrentTime` clock.
   - Vite `x-build` `<meta name="x-build">` version stamping and GitHub commit link (`useBuildInfo`) in `SiteFooter`.
   - Dev-only `ViewportSizeIndicator` in `SiteFooter` (rewritten using native `window.innerWidth` / `window.innerHeight` + `resize` listener instead of `@heroui/use-viewport-size`).
   - Existing SEO metadata, canonical URLs, OpenGraph/Twitter tags, favicons, manifest, and JSON-LD schema in `index.html`.
   - Static `dist/` build compatible with `deploy/docker-compose.yml` Nginx volume mount and `scripts/deploy.sh`.

### Non-Goals
1. Modifying `deploy/*` Docker Compose manifests, Nginx configuration, or Ghost server infrastructure.
2. Adding new routes, search backends, analytics, or third-party trackers.
3. Listing `/stream` or `/privacy` in the homepage (`/`) navigation or homepage footer (both remain standalone OAuth/service routes linked to each other and back to `/`, matching current site behavior).

### Anti-Goals
1. Leaving behind rounded corners (any non-zero `border-radius` in app CSS), drop shadows (`box-shadow`), glassmorphism (`backdrop-filter`), or hardcoded hex colors in app CSS or JSX.
2. Displaying invented KPI numbers, fake statistics, decorative status dots, decorative emoji, or non-functional buttons/links.
3. Breaking `npm ci`, `npm test`, `npm run lint`, or `npm run build`.

## 3. Constraints

- **Runtime & Toolchain**: React `18.3.1`, React Router `^6.30.3`, Vite `^7.3.3`, strict TypeScript `5.6.3`, ESM (`"type": "module"`), path alias `@/* -> ./src/*`.
- **Linting & Formatting**: Must pass `npm run lint` (`eslint.config.mjs`: `import/order` with blank lines between groups, `react/jsx-sort-props`, `padding-line-between-statements`, `jsx-a11y`, Prettier) with zero errors and zero warnings.
- **Folio CSS Layering & Token Discipline**:
  - Import order in `src/main.tsx` must be:
    1. `folio-ui-framework/styles.css`
    2. `folio-ui-framework/base.css`
    3. `@/styles/globals.css`
  - Every color in `src/styles/globals.css` and SVG components (`src/components/contact-icons.tsx`, including `CredlyIcon`) must reference Folio CSS custom properties (`var(--paper)`, `var(--paper-raised)`, `var(--ink)`, `var(--ink-2)`, `var(--ink-3)`, `var(--rule)`, `var(--band)`, `var(--white)`, `var(--violet)`, `var(--violet-ink)`, `var(--vermilion)`, `var(--vermilion-ink)`) or `currentColor`.
- **Accessibility**: WCAG 2.2 AA contrast across all 7 Folio themes, keyboard navigability (`Tab`, `Enter`/`Space`, `Escape`, visible `:focus-visible` ring, skip-to-content link), semantic `<a href>` / `<Link to>` for navigation vs `<button>` for actions, `min-height: 44px` touch targets on coarse pointers/mobile, zero horizontal overflow down to `320px`, and `prefers-reduced-motion: reduce` compliance.
- **Licensing**: Replace root `LICENSE` (currently the stale `MIT License, Copyright (c) 2024 Next UI` from the removed HeroUI starter) with `GPL-3.0-only` copied from `/mnt/data/folio/LICENSE`, copy `/mnt/data/folio/THIRD_PARTY_NOTICES.md` to root `THIRD_PARTY_NOTICES.md`, and set `"license": "GPL-3.0-only"` in `package.json`. Keep root `LICENSE.md` (`CC BY-SA 4.0`) and the `SiteFooter` `CC BY-SA 4.0` content badge intact for website editorial content. `vendor/folio-ui-framework-0.1.0.tgz` also preserves its packaged `LICENSE` and `THIRD_PARTY_NOTICES.md`.
- **Repository Hygiene**: Do not touch, revert, or stage pre-existing uncommitted files under `deploy/`. All code, UI copy, docs, comments, and commits remain in English.

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| --- | --- | --- | --- |
| **Approach A: Vendored Tarball (`vendor/*.tgz`) + Pure Folio CSS** | Run `npm pack` from `/mnt/data/folio/packages/ui` into `vendor/folio-ui-framework-0.1.0.tgz`, reference `"file:vendor/folio-ui-framework-0.1.0.tgz"` in `package.json`, and remove HeroUI, Framer Motion, and Tailwind v4 completely. | Updating `/mnt/data/folio` requires re-packing the tarball into `vendor/` until published to npm. In exchange, `npm ci` (`scripts/deploy.sh`, CI, other machines) works standalone without `/mnt/data/folio`, CSS has zero Tailwind Preflight conflicts with Folio `<dialog>`/`<table>`/`<hr>`, and bundle size is minimized. | **Selected** (owner choice) |
| **Approach B: Direct Local Path (`file:../../../mnt/data/folio/packages/ui`) + Pure Folio CSS** | Same pure Folio CSS cleanup, but `package.json` points directly to `/mnt/data/folio/packages/ui`. | No tarball repack needed during local framework edits, but breaks `npm ci` on any machine or CI runner lacking `/mnt/data/folio` at that exact relative path. | Rejected |
| **Approach C: Vendored Tarball + Retain Tailwind v4 (without HeroUI)** | Remove `@heroui/*` and `framer-motion`, install Folio tarball, keep `@tailwindcss/vite` alongside Folio styles. | Utility classes remain available, but Tailwind base Preflight resets risk colliding with Folio's native elements (`<dialog>`, `<table>`, `<hr>`, `<button>`) while the app already uses semantic classes in `src/styles/globals.css`. | Rejected |

## 5. Architecture, Screen Designs & Settled Decisions

Items marked **[User Approved]** were explicitly chosen/confirmed during brainstorming. Items marked **[Architect Call]** are concrete technical decisions settled in this spec so the builder does not have to guess.

### 5.1 Application Shell, Providers & Theming
- **[User Approved] Full Folio Theme Engine**: Replace `HeroUIProvider` in `src/provider.tsx` with Folio's `ThemeProvider` (`folio-ui-framework`), wrapping all routes in `src/App.tsx` (without `framer-motion` `MotionConfig`).
- **[User Approved] Default Theme Resolution**: Follow Folio's standard behavior: `night-edition` when OS prefers dark (`prefers-color-scheme: dark`), `lavender-press` otherwise, persisted in `localStorage['folio-theme']`.
- **[Architect Call] Zero-FOUC Init Script**: Replace the legacy `gm-theme-preference` inline `<script>` in `index.html` with the exact string returned by `getThemeInitScript()` from `folio-ui-framework`. Old `gm-theme-preference` (`"light"`/`"dark"`) keys are ignored cleanly rather than migrated, falling back to `prefers-color-scheme`.
- **[Architect Call] Typography Loading**: Replace Google Fonts `Plus Jakarta Sans` in `index.html` with Folio's canonical fonts: `Geist` (`wght@300..700`) and `Geist Mono` (`wght@400;500`).
- **[Architect Call] `EditorialLink` Component (`src/components/editorial-link.tsx`)**: Folio's `<Button>` renders `<button>` only (no `as="a"` or router link support). Provide a typed `forwardRef<HTMLAnchorElement>` `EditorialLink` component supporting either React Router `to` or native `href` (with `external` adding `rel="noopener noreferrer"` and `target="_blank"`), applying `.folio-btn`, `.folio-btn--{solid|outline|ghost}`, and `.folio-btn--{sm|md|lg}` so link CTAs look identical to Folio buttons while preserving native anchor semantics.
- **[Architect Call] `EditorialShell` Component (`src/components/editorial-shell.tsx`)**: Shared layout wrapper for all routes rendering:
  1. Skip-to-content link targeting `<main id="main-content" tabIndex={-1}>`.
  2. Folio's fixed 40px `MastheadBand` (`actionLabel="Themes"` opening `ThemePanel`).
  3. Optional slim `1px`-bordered subpage navigation bar (rendered only on subpages `/stream`, `/privacy`, and `404`—see Section 5.3).
  4. `<main>` content area offset by `padding-top: 40px` to clear the fixed `MastheadBand`.
  5. `SiteFooter` colophon.
  6. `ThemePanel` drawer (all 7 themes with visual swatches).
  7. `GridOverlay` toggled by keyboard shortcut `g` via `useEditorialShortcuts` (`1`–`4`, `j`/`k` for section navigation on `/`, `g` to toggle grid overlay, `Escape` to close overlay).
- **[Architect Call] `CredlyIcon` Theme Adaptation**: Update `CredlyIcon` in `src/components/contact-icons.tsx` from hardcoded `#f36c21` / `#fff` to `currentColor` / `var(--paper)` so all 5 contact icons adapt legibly across all 7 themes (including `gazette-mono` and `night-edition`).

### 5.2 Homepage (`/`, `src/pages/index.tsx`)
- **[User Approved] Masthead & Navigation**:
  - `MastheadBand` configured with `folio="001"`, `actionLabel="Themes"`, and 4 section pagers (`01 Cover` -> `#top`, `02 Writing` -> `#blog`, `03 About` -> `#about`, `04 Contact` -> `#contact`).
  - **[Architect Call] `MastheadBand` Logotype Props (No Duplication)**: Because `MastheadBand` renders `.folio-band-left` as `{folio} {title}` and `.folio-band-logotype` (`>=1280px`) as `{logo}` + a built-in vertical hairline rule + `{title}`, pass `title="Ops Notes"` and `logo={<span>goodmeow.dev</span>}` on `/` so wide viewports (`>=1280px`) render `goodmeow.dev | Ops Notes` cleanly in the center without duplicating `goodmeow.dev`. On subpages (`/stream`, `/privacy`, `404`), pass `logo={<span>goodmeow.dev</span>}` alongside each page's `title` so wide viewports render `goodmeow.dev | Multi-Stream Gateway`, `goodmeow.dev | Privacy Policy`, and `goodmeow.dev | Page Not Found`.
  - **[Architect Call] Scroll-Spy & Smooth Navigation**: Track `activeSection` via `IntersectionObserver` across `#top`, `#blog`, `#about`, `#contact`, and scroll smoothly on pager click or `1`–`4`/`j`/`k` shortcuts (falling back to `"auto"` when `prefers-reduced-motion: reduce` is active).
- **[User Approved] Spread 01 (`#top`, `<Spread spined>`) — Cover & Operational Focus**:
  - **Left `Page` (`headlineFirst`)**: Kicker (`01 / INFRASTRUCTURE NOTEBOOK`), `<h1>IT Operations, Monitoring, and Developer Notes</h1>`, lead paragraph introducing Harun Al Rasyid's notebook, `<Rule variant="light" />`, and CTAs (`Read the Blog` -> `#blog`, `Full Archive` -> `https://blog.goodmeow.my.id/`).
  - **Right `Page`**: Structured `OPERATIONAL FOCUS` ledger with 4 `1px`-separated rows strictly reflecting real experience already documented in the repo:
    - `01` Routing & Switching (MikroTik CRS354 Layer-3 routing, Cisco Catalyst 9300, Aruba CX switching, VLAN segmentation, gateway migration)
    - `02` Perimeter & Virtualization (FortiGate 401F firewall, Hyper-V clusters, enterprise servers)
    - `03` Monitoring & Naming (Zabbix SLA availability reporting on Ubuntu Linux, Windows Split-DNS)
    - `04` Linux, Cloud & Workplace (Docker, Linux server automation, Microsoft 365 Exchange Online, Purview, eDiscovery)
- **[User Approved] Spread 02 (`#blog`, `<Spread spined>`) — Latest Writing (Ghost Feed)**:
  - **Left `Page`**: Kicker (`02 / LATEST WRITING`), `<h2>Latest Writing</h2>`, brief description of syndicated posts from `blog.goodmeow.my.id`, `<Rule variant="light" />`, and `EditorialLink` (`View all posts` -> `https://blog.goodmeow.my.id/`).
  - **Right `Page`**:
    - Preserves exact Ghost Content API loader (`VITE_GHOST_CONTENT_URL`, `VITE_GHOST_CONTENT_KEY`, `limit=3`, `include=tags`, `fields=title,url,excerpt,published_at`, `AbortController`, `parseGhostPosts`).
    - Loaded posts render as an ordered editorial index (`01`–`03`) separated by `1px solid var(--rule)` hairlines: clickable `<a target="_blank" rel="noopener noreferrer">` with monospace index + `<time>`, `<h3>` title, excerpt, and Folio `<Badge variant="follow">` tags.
    - **[Architect Call] UI States**: Provide explicit accessible `role="status" aria-live="polite"` hairline boxes for all 3 non-populated states—**loading** (*fetching from Ghost*), **error** (*Ghost API unreachable*), and **empty / unconfigured key** (*no live key configured or no recent posts*)—each with a working link to `https://blog.goodmeow.my.id/`.
- **[User Approved] Spread 03 (`#about`, `<Spread spined>`) — About & Verified Credentials**:
  - **Left `Page`**: Kicker (`03 / DOSSIER`), author header linking to Gravatar (`https://gravatar.com/3a273241dc4e42e7044c3fbc3ab24bf2`) with a sharp `1px`-bordered `64x64` `<img src="https://secure.gravatar.com/avatar/3a273241dc4e42e7044c3fbc3ab24bf2?s=160" alt="Harun Al Rasyid" width={64} height={64} loading="lazy" />`, `<h2>About</h2>`, `<Rule variant="strong" />`, and Folio `<BodyColumns>` holding the 4 real biography paragraphs.
  - **Right `Page`**: Heading `<h3>Verified Credentials</h3>` + sortable Folio `<DataTable>` listing the 6 real certifications already present in `index.html` JSON-LD `hasCredential`:
    1. `Fortinet Certified Associate (FCA) in Cybersecurity` — `Fortinet` — `Security`
    2. `FortiGate 7.6 Operator` — `Fortinet` — `Network Security`
    3. `AWS Certified Cloud Practitioner` — `Amazon Web Services` — `Cloud`
    4. `Cisco Networking Basics` — `Cisco` — `Networking`
    5. `Google Business Intelligence Professional Certificate` — `Google` — `Analytics`
    6. `EF SET English Certificate 62/100 (C1 Advanced)` — `EF Standard English Test` — `Language`
    - Accompanied by a link to verify badges on Credly (`https://www.credly.com/users/harun-al-rasyid.244a3d00`).
- **[User Approved] Spread 04 (`#contact`, `<Spread spined>`) — Contact**:
  - **Left `Page`**: Kicker (`04 / CORRESPONDENCE`), `<h2>Let's catch up!</h2>`, lead text (*"This is where you can find me to work with."*), `<Rule variant="light" />`, and primary `EditorialLink` (`Email me` -> `mailto:aarunalr@pm.me` with `ProtonMailIcon`).
  - **Right `Page`**: Hairline-bordered vertical directory list of the 5 channels (Email `aarunalr@pm.me`, GitHub `github.com/goodmeow`, Credly `harun-al-rasyid.244a3d00`, LinkedIn `linkedin.com/in/aarunalr`, Linktree `linktr.ee/goodmeow`) with icons and monospace handles.
- **[User Approved] Colophon Footer (`src/components/site-footer.tsx`)**:
  - `1px solid var(--ink)` top border inside `.folio-spread-container`.
  - Left: `CC BY-SA 4.0` license link (preserving existing CC SVG badge) + build stamp `v{version}` linked to `commitInfo.url` when a commit SHA is present (`useBuildInfo`) + `{IS_DEV ? <ViewportSizeIndicator /> : null}`.
  - Right: live `<CurrentTime className="gm-clock folio-num" />` (moved from the navbar so `MastheadBand` stays uncluttered at 40px).

### 5.3 Subpages (`/stream`, `/privacy`, `*` / `404`)
- **[User Approved] Route Isolation**: `/stream` and `/privacy` remain unlisted on the homepage `/` navbar and footer, matching current site behavior for the self-hosted `stream.goodmeow.my.id` OAuth verification pages.
- **[Architect Call] Subpage Navigation Sub-Bar**: Because `MastheadBand` renders `sections` as numeric in-page pagers and hides its `logo` slot below `1280px`, subpages (`/stream`, `/privacy`, `404`) render `MastheadBand` (with route-specific `folio` code, page `title`, and `Themes` button) plus a slim `1px`-bordered sub-bar directly beneath the 40px band containing:
  - Left: `← goodmeow.dev` (`<Link to="/">`).
  - Right (on `/stream` and `/privacy`): links to `Gateway` (`/stream`) and `Privacy` (`/privacy`) with `aria-current="page"` on the active route.
- **[User Approved] `/stream` (`src/pages/stream.tsx`)**:
  - `MastheadBand` `folio="002"`, `title="Multi-Stream Gateway"`, `logo={<span>goodmeow.dev</span>}`.
  - **Spread 1 (`spined`)**: Left `Page` (`<h1>Multi-Stream Gateway</h1>`, lead, `Open dashboard` -> `https://stream.goodmeow.my.id`, `Privacy Policy` -> `/privacy`); Right `Page` (`01 Publish`, `02 Relay`, `03 Go live` pipeline specification rows with monospace ingest URI `rtmp://rtmp.goodmeow.my.id:1935/live`).
  - **Spread 2 (`spined`)**: Left `Page` (`YouTube integration` preserving exact `youtube.force-ssl` disclosure and `<Link to="/privacy">`); Right `Page` (`Private by design` and `mailto:aarunalr@pm.me`).
- **[User Approved] `/privacy` (`src/pages/privacy.tsx`)**:
  - `MastheadBand` `folio="003"`, `title="Privacy Policy"`, `logo={<span>goodmeow.dev</span>}`.
  - Single `<Spread spined>`: Left `Page` (`<h1>Privacy Policy</h1>`, `<Badge variant="band">Last updated: November 16, 2026</Badge>`, scope intro for `stream.goodmeow.my.id`, `<Rule variant="light" />`, and `#policy-1`..`#policy-10` table-of-contents links); Right `Page` containing all 10 numbered legal sections verbatim (`id="policy-1"`..`id="policy-10"`).
- **[User Approved] `404` (`src/pages/not-found.tsx`)**:
  - `MastheadBand` `folio="404"`, `title="Page Not Found"`, `logo={<span>goodmeow.dev</span>}`.
  - Single `<Spread spined>`: Left `Page` displaying giant Folio display numeral `404` (`font-size: var(--t-numeral)`); Right `Page` with kicker `ERROR 404`, `<h1>Looks like you took a wrong turn.</h1>`, copy, `Go back home` (`/`), `Visit the blog` (`https://blog.goodmeow.my.id/`), `<Rule variant="light" />`, and `mailto:aarunalr@pm.me` issue link.

### 5.4 Layout Rhythm, Testing & Documentation
- **[Architect Call] Spread Vertical Sizing**: Folio's default `.folio-spread` sets `min-height: 100svh`. Apply full-viewport cover height (`min-height: calc(100svh - 40px)`) on desktop (`>=1024px`) for Spread 01 (`#top`) on `/`, and use a compact spread modifier (`min-height: 0; padding: var(--s-7) 0`) on content spreads (`#blog`, `#about`, `#contact`, `/stream`, `/privacy`, `404`) so shorter sections do not leave blank screen voids. Add `scroll-margin-top: 40px` to anchored sections (`#top`, `#blog`, `#about`, `#contact`, `#policy-1..10`) so fixed `MastheadBand` never overlaps headings on jump.
- **[Architect Call] Automated Tests**:
  - Keep `src/lib/ghost.test.ts` unchanged and passing.
  - Replace `src/hooks/use-theme-preference.test.ts` with `src/lib/folio-integration.test.ts` (Vitest) verifying:
    1. `index.html` contains the exact inline script produced by `getThemeInitScript()` from `folio-ui-framework`.
    2. All 7 `FOLIO_THEMES` are present and `resolveInitialTheme` resolves dark (`night-edition`) and light (`lavender-press`) fallbacks.
    3. `src/styles/globals.css` enforces Folio token hygiene (no raw hex color literals, no `backdrop-filter`, no non-`none` `box-shadow`, no non-zero `border-radius`, and no `@tailwind`/`@heroui` directives).
- **[User Approved] Root License Alignment**: Replace root `LICENSE` (stale NextUI MIT notice) with `GPL-3.0-only` copied from `/mnt/data/folio/LICENSE`, copy `/mnt/data/folio/THIRD_PARTY_NOTICES.md` to root `THIRD_PARTY_NOTICES.md`, and add `"license": "GPL-3.0-only"` to root `package.json`. Keep `LICENSE.md` (`CC BY-SA 4.0`) and the `SiteFooter` `CC BY-SA 4.0` badge unchanged for website editorial content.
- **[Architect Call] Documentation Sync**: Update `DESIGN.md` and `AGENTS.md` files (`AGENTS.md`, `src/AGENTS.md`, `src/components/AGENTS.md`, `src/pages/AGENTS.md`, `src/styles/AGENTS.md`, `src/hooks/AGENTS.md`) to match the new Folio UI Framework architecture and commands, fulfilling root `AGENTS.md` Definition of Done.

## 6. What Is Left to the Builder

- Exact app-level CSS class names (recommended `gm-` prefix) and responsive layout rules in `src/styles/globals.css` across `320px`–`1440px` using Folio's `--s-1..--s-8`, `--gutter`, `--outer-margin`, and `--t-*` tokens.
- Exact `DataTable` column definitions and default sort order for the 6-row verified credentials table on `/`.
- Exact wording of micro-kickers and Ghost status messages (ensuring clear English copy with no fabricated data or decorative symbols).
- Updating `package-lock.json` cleanly via `npm install` after packing `vendor/folio-ui-framework-0.1.0.tgz` and confirming `npm ci` works cleanly.
