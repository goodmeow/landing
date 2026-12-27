# src/pages Agent Guide

## Package Identity
- Routed React screens for all 4 routes of `goodmeow.my.id`: `/` (`index.tsx`), `/stream` (`stream.tsx`), `/privacy` (`privacy.tsx`), and `*` (`not-found.tsx`).
- Composed with `EditorialShell`, `EditorialLink`, and `@goodmeow-prj/folio-ui-prj` layout/data primitives (`Spread`, `Page`, `Rule`, `Badge`, `BodyColumns`, `DataTable`).

## Setup & Run
- `npm run dev` – iterate on page UX with hot reload.
- `npx vitest run src/pages/index.test.tsx src/pages/routes.test.tsx` – run page route tests.
- `npx eslint src/pages --max-warnings=0` – strict lint pass focused on page code.
- `npm run build` – verify type safety and bundling after page edits.

## Patterns & Conventions
- ✅ DO wrap every route in `EditorialShell` with a unique `folio` code (`"001"`, `"002"`, `"003"`, `"404"`) and concise `title` (`logo={<span>goodmeow.my.id</span>}` is supplied by `EditorialShell` to avoid logotype duplication).
- ✅ DO preserve route isolation: `/` passes no `subpageNav` and never links to `/stream` or `/privacy`; `/stream` and `/privacy` pass `subpageNav="gateway"`; `404` passes `subpageNav="not-found"`.
- ✅ DO maintain valid heading order (`h1` → `h2` → `h3` without skipped heading levels) and preserve verbatim OAuth/legal copy on `/stream` and `/privacy`.
- ✅ DO fetch external Ghost posts on `/` with `AbortController`, `parseGhostPosts`, and accessible `role="status" aria-live="polite"` loading/error/unconfigured fallbacks.
- ✅ DO call `applyPageMeta` from `@/lib/seo` for `/`, `/stream`, and `/privacy` so client navigation updates title, description, canonical, and social tags; keep matching static tags in `index.html`, `stream.html`, and `privacy.html`.
- ✅ DO keep route registration centralized in `src/App.tsx`; page files export a default route component only.
- ❌ DON'T bypass `EditorialShell` or `EditorialLink` with bespoke headers, footers, or button-like navigation `<button>` elements.

## Touch Points / Key Files
- Homepage (6 spreads, scroll-spy, Ghost feed, projects, visitor metrics, credentials `DataTable`): `src/pages/index.tsx`
- Multi-Stream Gateway OAuth disclosure route: `src/pages/stream.tsx`
- Privacy Policy (TOC + 10 numbered legal sections): `src/pages/privacy.tsx`
- Catch-all 404 recovery route: `src/pages/not-found.tsx`
- Route tests: `src/pages/index.test.tsx`, `src/pages/routes.test.tsx`
- Route registration: `src/App.tsx`

## JIT Index Hints
- `rg -n "<EditorialShell" src/pages` – inspect shell configuration per route.
- `rg -n "useEffect" src/pages` – review document titles, scroll-spy, and Ghost fetch side effects.
- `rg -n "gm-spread" src/pages` – inspect cover vs compact spread sizing.

## Common Gotchas
- Guard browser-only APIs (`window`, `document`, `IntersectionObserver`, `matchMedia`) so static-render Vitest suites (`renderToStaticMarkup`) run cleanly under Node.
- Keep `VITE_GHOST_CONTENT_KEY` out of committed files—local and CI builds default to the unconfigured fallback box linking to `https://blog.goodmeow.my.id/`.
- Use `.gm-spread--cover` only for Spread 01 (`#top`) on `/`; use `.gm-spread--compact` on all other spreads so short sections do not leave full-viewport voids.

## Pre-PR Checks
- `npx vitest run src/pages/index.test.tsx src/pages/routes.test.tsx && npx eslint src/pages --max-warnings=0 && npm run build`
