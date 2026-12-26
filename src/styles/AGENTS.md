# src/styles Agent Guide

## Package Identity
- Pure token-based editorial CSS layer (`src/styles/globals.css`) built directly on top of `@goodmeow-prj/folio-ui-prj`.
- Zero Tailwind CSS, zero PostCSS config, and zero HeroUI theme overrides.

## Setup & Run
- `npm run dev` – inspect layout and all 7 Folio themes live in the browser.
- `npx vitest run src/lib/folio-foundation.test.ts` – verify CSS token purity assertions automatically.
- `npm run build` – bundle `@goodmeow-prj/folio-ui-prj/styles.css`, `@goodmeow-prj/folio-ui-prj/base.css`, and `src/styles/globals.css`.

## Patterns & Conventions
- ✅ DO preserve the exact CSS import order in `src/main.tsx`:
  1. `@goodmeow-prj/folio-ui-prj/styles.css`
  2. `@goodmeow-prj/folio-ui-prj/base.css`
  3. `@/styles/globals.css`
- ✅ DO prefix application classes with `.gm-*` (e.g., `.gm-shell`, `.gm-subbar`, `.gm-spread--cover`, `.gm-spread--compact`, `.gm-ledger`, `.gm-dispatch-list`, `.gm-legal`, `.gm-footer`).
- ✅ DO express every color, spacing, and typography value through Folio CSS custom properties (`var(--paper)`, `var(--paper-raised)`, `var(--ink)`, `var(--ink-2)`, `var(--ink-3)`, `var(--rule)`, `var(--violet-ink)`, `var(--s-1..8)`, `var(--t-*)`, `var(--d-1)`, `var(--ease-std)`).
- ✅ DO keep `[id] { scroll-margin-top: 40px; }` so fixed `MastheadBand` never overlaps anchored headings, and keep `min-height: 44px` on interactive links inside `@media (pointer: coarse)`.
- ❌ DON'T add raw `#hex` colors, non-zero `border-radius`, non-`none` `box-shadow`, `backdrop-filter`, or `@tailwind`/`@heroui` directives—`src/lib/folio-foundation.test.ts` fails on any violation.

## Touch Points / Key Files
- App editorial stylesheet: `src/styles/globals.css`
- CSS import order entrypoint: `src/main.tsx`
- Token purity test suite: `src/lib/folio-foundation.test.ts`

## JIT Index Hints
- `rg -n "^\\.gm-" src/styles/globals.css` – list custom editorial classes.
- `rg -n "@media" src/styles/globals.css` – inspect responsive and coarse-pointer breakpoints.
- `rg -n "var\\(--" src/styles/globals.css` – verify Folio token usage.

## Common Gotchas
- Inline prose links inside `<Page>` should sit within `.gm-legal` (or a token-styled rule) so they inherit `var(--violet-ink)` and `var(--ink)` hover colors across all 7 themes instead of browser defaults.
- Test responsive rules down to `320px` width to guarantee zero horizontal overflow (`overflow-x: clip` on `body` and `.gm-shell`).

## Pre-PR Checks
- `npx vitest run src/lib/folio-foundation.test.ts && npm run build`
