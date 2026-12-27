# src Agent Guide

## Package Identity
- Main `goodmeow.my.id` React 18 + Vite 7 application powered by `@goodmeow-prj/folio-ui-prj` (`0.1.4`, vendored at `vendor/goodmeow-prj-folio-ui-prj-0.1.4.tgz`) and pure token-based CSS.
- TypeScript everywhere (`.ts`/`.tsx`) with path alias imports via `@/` mapping to this folder.

## Setup & Run
- `npm install` / `npm ci` (run at repo root).
- `npm run dev` – Vite dev server with hot reload.
- `npm test` – run Vitest suites across `src/`.
- `npm run lint` / `npx eslint src --max-warnings=0` – ESLint autofix and strict zero-warning check.
- `npm run build` – type-checks (`tsc`), stamps `dist/index.html`, `dist/stream.html`, and `dist/privacy.html`, and bundles.
- `npm run preview` – serve the production build for smoke tests.

## Patterns & Conventions
- ✅ DO keep routing minimal in `src/App.tsx` (`/`, `/stream`, `/privacy`, `*`).
- ✅ DO funnel global providers through `src/provider.tsx` (wraps app in Folio's `ThemeProvider`).
- ✅ DO maintain the exact CSS import order in `src/main.tsx`: `@goodmeow-prj/folio-ui-prj/styles.css`, `@goodmeow-prj/folio-ui-prj/base.css`, then `@/styles/globals.css`.
- ✅ DO compose pages inside `EditorialShell` (`@/components/editorial-shell`) using Folio `Spread`, `Page`, `Rule`, `Badge`, `BodyColumns`, `DataTable`, and `EditorialLink`.
- ✅ DO keep Ghost API parsing in `src/lib/ghost.ts` (`parseGhostPosts`) and abort-safe fetching in `src/pages/index.tsx`.
- ❌ DON'T introduce untyped JavaScript components, HeroUI, Tailwind CSS, or Framer Motion.
- ❌ DON'T hardcode `#hex` colors in CSS or JSX—always use Folio CSS custom properties (`var(--*)`) or `currentColor`.

## Touch Points / Key Files
- App entrypoint & CSS layering: `src/main.tsx`
- Router entry: `src/App.tsx`
- Global Folio theme provider: `src/provider.tsx`
- Shared editorial shell & link primitives: `src/components/editorial-shell.tsx`, `src/components/editorial-link.tsx`
- Pages: `src/pages/index.tsx`, `src/pages/stream.tsx`, `src/pages/privacy.tsx`, `src/pages/not-found.tsx`
- Ghost feed parser & foundation tests: `src/lib/ghost.ts`, `src/lib/ghost.test.ts`, `src/lib/folio-foundation.test.ts`
- Token-pure editorial stylesheet: `src/styles/globals.css`

## JIT Index Hints
- `rg -n "export (function|const)" src` – locate exported components, hooks, and utilities.
- `rg -n "@/" src` – find alias-based imports for shared modules.
- `find src -name "*.test.*"` – list all Vitest suites.

## Common Gotchas
- Always wrap rendered apps and static-render tests in `Provider` (`@/provider`) so Folio's `ThemeProvider` context is present.
- `@/` alias resolves inside Vite and Vitest tooling; avoid using it in standalone Node scripts.
- `VITE_GHOST_CONTENT_KEY` must stay out of git; when unset, `/` renders a `role="status"` fallback linking to `https://blog.goodmeow.my.id/`.

## Pre-PR Checks
- `npm test && npm run lint && npx eslint src --max-warnings=0 && npm run build`
