# src/hooks Agent Guide

## Package Identity
- Reusable React hooks that encapsulate shared DOM or metadata reads across pages.
- Live under the main Vite app; import via `@/hooks/...`.

## Current Hooks
- `src/hooks/use-build-info.ts` – reads `<meta name="x-build">` stamped at build time by `vite.config.ts` and parses the GitHub commit link shown in `SiteFooter`.
- Theme state (`useTheme`) and editorial keyboard shortcuts (`useEditorialShortcuts`) come directly from `@goodmeow-prj/folio-ui-prj` rather than custom local hooks.

## Patterns & Conventions
- ✅ DO colocate small DOM/metadata hooks here when shared across components or pages.
- ✅ DO guard `window` and `document` so static-render Vitest suites run cleanly in Node.
- ✅ DO export explicit TypeScript return types for hook results.
- ❌ DON'T duplicate `@goodmeow-prj/folio-ui-prj` theme or shortcut hooks locally.
- ❌ DON'T fetch remote data inside generic hooks (keep Ghost fetching page-local in `src/pages/index.tsx`).

## Pre-PR Checks
- `npx eslint src/hooks --max-warnings=0 && npm run build`
