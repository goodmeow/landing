# src/components Agent Guide

## Package Identity
- Shared editorial UI components built on `@goodmeow-prj/folio-ui-prj` primitives and React Router, written in strict TypeScript.
- Lives under the main Vite app; consumed via `@/components/...` imports.

## Setup & Run
- `npm run dev` – verify component behaviour inside the live app.
- `npx vitest run src/components/editorial-shell.test.tsx` – run component unit/render tests.
- `npx eslint src/components --max-warnings=0` – strict lint check on this folder.
- `npm run build` – ensures types and bundling still succeed after changes.

## Patterns & Conventions
- ✅ DO wrap shared layout chrome through `EditorialShell` (`MastheadBand`, conditional `.gm-subbar`, `<main>`, `SiteFooter`, `ThemePanel`, `GridOverlay`, `useEditorialShortcuts`).
- ✅ DO use `EditorialLink` (`forwardRef<HTMLAnchorElement>`) whenever a link (`<a>` or React Router `<Link>`) should look like a Folio `.folio-btn`; never use `<button>` for navigation.
- ✅ DO keep SVG icons in `src/components/contact-icons.tsx` theme-adaptive using `currentColor` and `var(--paper)` (no hardcoded `#hex` values).
- ✅ DO place reusable visual classes in `src/styles/globals.css` with the `.gm-*` prefix and Folio tokens (`var(--*)`).
- ✅ DO export components as named exports to keep tree-shaking effective.
- ❌ DON'T import HeroUI, Tailwind utility classes, or Framer Motion.

## Touch Points / Key Files
- Shared page shell: `src/components/editorial-shell.tsx`
- Button-styled anchor/router link: `src/components/editorial-link.tsx`
- Colophon footer (CC BY-SA 4.0, build stamp, clock, dev viewport badge): `src/components/site-footer.tsx`
- Theme-adaptive SVG channel icons: `src/components/contact-icons.tsx`
- Live clock & dev viewport indicator: `src/components/current-time.tsx`, `src/components/viewport-size-indicator.tsx`
- Component tests: `src/components/editorial-shell.test.tsx`

## JIT Index Hints
- `rg -n "forwardRef" src/components` – find ref-aware wrappers.
- `rg -n "export (function|const)" src/components` – inspect available components.
- `rg --files -g "*.tsx" src/components` – quick file inventory.

## Common Gotchas
- `EditorialLink` automatically adds `target="_blank"` and `rel="noopener noreferrer"` when `external` is set; omit `external` for `mailto:` or internal routes.
- `EditorialShell` omits `.gm-subbar` when `subpageNav` is undefined (`/`), renders home + `Gateway`/`Privacy` with `aria-current="page"` for `subpageNav="gateway"`, and renders home-only for `subpageNav="not-found"`.
- `ViewportSizeIndicator` uses native `window.innerWidth`/`innerHeight` with a `resize` listener and is only mounted when `import.meta.env.DEV` is true.

## Pre-PR Checks
- `npx vitest run src/components/editorial-shell.test.tsx && npx eslint src/components --max-warnings=0 && npm run build`
