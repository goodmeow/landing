---
name: goodmeow-landing
version: 2.0.0
description: Full Editorial Folio design system and visual language for goodmeow.my.id.
framework: @goodmeow-prj/folio-ui-prj@0.1.4 (vendored at vendor/goodmeow-prj-folio-ui-prj-0.1.4.tgz)
themes:
  storageKey: "folio-theme"
  defaultLight: "lavender-press"
  defaultDark: "night-edition"
  available:
    - lavender-press
    - newsprint
    - night-edition
    - gazette-mono
    - swiss-poster
    - forest-ochre
    - riso-pastel
tokens:
  surfaces:
    - "var(--paper)"
    - "var(--paper-raised)"
    - "var(--band)"
    - "var(--white)"
  ink:
    - "var(--ink)"
    - "var(--ink-2)"
    - "var(--ink-3)"
  rules:
    - "var(--rule)"
  accents:
    - "var(--violet)"
    - "var(--violet-ink)"
    - "var(--vermilion)"
    - "var(--vermilion-ink)"
typography:
  fontFamily:
    sans: "Geist, system-ui, -apple-system, sans-serif (var(--font-sans))"
    mono: "Geist Mono, ui-monospace, SFMono-Regular, monospace (var(--font-mono))"
  scale:
    display: "var(--t-display)"
    numeral: "var(--t-numeral)"
    h2: "var(--t-h2)"
    h3: "var(--t-h3)"
    lede: "var(--t-lede)"
    body: "var(--t-body)"
    label: "var(--t-label)"
    micro: "var(--t-micro)"
geometry:
  borderRadius: "0px"
  boxShadow: "none"
  backdropFilter: "none"
  hairlineWidth: "1px"
spacing:
  scale: "var(--s-1) through var(--s-8)"
  gutter: "var(--gutter)"
  outerMargin: "var(--outer-margin)"
  containerMax: "var(--container-max)"
---

## Overview

`goodmeow.my.id` is a print-inspired technical notebook and IT operations publication for Harun Al Rasyid. Its interface uses the **Full Editorial Folio** visual system powered by `@goodmeow-prj/folio-ui-prj` (`0.1.4`, vendored at `vendor/goodmeow-prj-folio-ui-prj-0.1.4.tgz`), completely replacing the legacy HeroUI, Tailwind CSS v4, and Framer Motion stack.

Every route (`/`, `/stream`, `/privacy`, and `*` `404`) follows editorial publication geometry: sharp `0px` corners, `1px` hairline rules, zero drop shadows, zero glassmorphism or backdrop blur, two-column `Spread` / `Page` layouts with a central spine, and `Geist` + `Geist Mono` typography.

## Themes & Color Tokens

The site ships all 7 WCAG 2.2 AA runtime themes from `@goodmeow-prj/folio-ui-prj`, toggled via `ThemePanel` from the fixed 40px `MastheadBand`:

- `lavender-press` (default when OS prefers light)
- `night-edition` (default when OS prefers dark)
- `newsprint`
- `gazette-mono`
- `swiss-poster`
- `forest-ochre`
- `riso-pastel`

Theme selection is persisted in `localStorage['folio-theme']` and applied before first paint via Folio's inline `getThemeInitScript()` embedded in `index.html` (zero FOUC). Legacy `gm-theme-preference` keys or invalid values safely fall back to `prefers-color-scheme`.

All application CSS (`src/styles/globals.css`) and SVG icons (`src/components/contact-icons.tsx`) consume Folio semantic custom properties (`var(--paper)`, `var(--paper-raised)`, `var(--ink)`, `var(--ink-2)`, `var(--ink-3)`, `var(--rule)`, `var(--band)`, `var(--white)`, `var(--violet)`, `var(--violet-ink)`, `var(--vermilion)`, `var(--vermilion-ink)`) or `currentColor`. Hardcoded `#hex` colors are forbidden and verified by Vitest (`src/lib/folio-foundation.test.ts` and `src/components/editorial-shell.test.tsx`).

## CSS Layering

`src/main.tsx` imports stylesheets in strict cascade order:

1. `@goodmeow-prj/folio-ui-prj/styles.css` — theme tokens, typography scale, and Folio component styles
2. `@goodmeow-prj/folio-ui-prj/base.css` — global `body` defaults, `:focus-visible` ring, and `prefers-reduced-motion` handling
3. `@/styles/globals.css` — goodmeow.my.id `.gm-*` editorial layout, typography, ledger, dispatch index, legal TOC, and footer rules

## Typography

Loaded via Google Fonts in `index.html`:

- **Geist** (`wght@300..700`, `--font-sans`): Display headings (`.gm-display`), section headings (`h2`, `h3`), lead copy (`.gm-lede`), and body prose.
- **Geist Mono** (`wght@400;500`, `--font-mono`): Kickers (`.gm-kicker`), tabular indices (`.folio-num`), timestamps (`.gm-clock`), subpage bar links (`.gm-subbar`), inline code, and metadata.

## Layout & Navigation

- **Shared Shell (`EditorialShell`)**: Wraps every route with a skip-to-content link (`#main-content`), fixed 40px `MastheadBand` (`logo={<span>goodmeow.my.id</span>}`, route `folio`, route `title`, `Themes` action), optional slim `1px`-bordered subpage navigation bar (`.gm-subbar`), `<main id="main-content">`, colophon `SiteFooter`, `ThemePanel` drawer, and `GridOverlay` (toggled with `g` via `useEditorialShortcuts`).
- **Two-Page Spreads**: Content is structured in Folio `<Spread spined>` containers split into left and right `<Page>` columns.
  - Spread 01 (`#top`) on `/` uses `.gm-spread--cover` (`min-height: calc(100svh - 40px)` on desktop `>=1024px`).
  - Content spreads (`#blog`, `#projects`, `#visitors`, `#about`, `#contact`, `/stream`, `/privacy`, `404`) use `.gm-spread--compact` (`min-height: 0; padding: var(--s-7) 0`) to avoid empty vertical voids.
  - All anchored IDs carry `scroll-margin-top: 40px` to clear the fixed `MastheadBand`.
- **Route Isolation**: `/stream` and `/privacy` remain unlisted on `/`. Subpages render `.gm-subbar` with `← goodmeow.my.id` (`/`), plus `Gateway` (`/stream`) and `Privacy` (`/privacy`) with `aria-current="page"` on `subpageNav="gateway"`. The `404` route uses `subpageNav="not-found"` (home link only).

## Components

- **Folio Primitives**: `ThemeProvider`, `ThemePanel`, `MastheadBand`, `Spread`, `Page`, `BodyColumns`, `Rule`, `Badge`, `DataTable`, `KpiStrip`, `ChartFigure`, `GroupedBarChart`, `GridOverlay`, `useEditorialShortcuts`.
- **Visitor Pulse (`src/components/visitor-pulse.tsx`)**: fetches `/visitor-metrics.json` daily human vs bot/scanner counts (hourly host refresh, bundled fallback), shows KPI strip + grouped bar chart with data table.
- **`EditorialShell` (`src/components/editorial-shell.tsx`)**: Shared page frame, theme panel state, keyboard shortcuts (`1`–`6`, `j`/`k`, `g`, `Escape`), and conditional `.gm-subbar`.
- **`EditorialLink` (`src/components/editorial-link.tsx`)**: Ref-forwarding anchor (`<a href>`) and router link (`<Link to>`) styled with Folio's `.folio-btn` classes (`solid`, `outline`, `ghost`; `sm`, `md`, `lg`; `fullWidth`), automatically setting `target="_blank"` and `rel="noopener noreferrer"` when `external` is set.
- **`SiteFooter` (`src/components/site-footer.tsx`)**: Colophon bar with `1px solid var(--ink)` top border, `CC BY-SA 4.0` content license badge, Vite build/commit tag (`useBuildInfo`), dev-only `ViewportSizeIndicator`, and live `CurrentTime`.

## Blog Theme (`ghost-theme/folio-editorial`)

The Ghost blog at `blog.goodmeow.my.id` renders the same Folio visual language through a custom Handlebars theme:

- **Templates**: `default`, `index` (cover + latest dispatch + numbered ledger), `post`, `page`, `tag`, `author`, `error`.
- **Shared tokens/runtime**: `assets/css/tokens.css` is a verbatim copy of `@goodmeow-prj/folio-ui-prj` v0.1.4 tokens; the inline head script matches landing's `getThemeInitScript()` and persists the 7 themes under `localStorage["folio-theme"]`.
- **Theme switcher**: native `<dialog>` side panel with Folio-style swatches and radio options; vanilla JS syncs the current theme, applies changes, closes on Escape/backdrop/Close, and updates the masthead scroll progress bar.
- **Editorial layer**: `fe-*` classes with Geist / Geist Mono, `0px` corners, `1px` hairlines, 12-column spined spreads, ledger rows, long-form `.fe-prose` typography, Ghost editor card overrides, and wide/full card breakout within the viewport.
- **Ghost integration**: seeded `{{ghost_head}}` / `{{ghost_foot}}`, RSS/sitemap/SEO preserved, Ghost announcement bar styled to band tokens and offset above the fixed masthead while visible; legacy Ghost custom-font settings cleared so Geist remains authoritative.

## Do's and Don'ts

### Do's
- **Do** use Folio CSS custom properties (`var(--paper)`, `var(--ink)`, `var(--rule)`, `var(--violet-ink)`, `var(--s-*)`, `var(--t-*)`) for all colors, spacing, and typography.
- **Do** preserve `0px` border radius, `1px` hairlines, and zero shadows/blur across all surfaces.
- **Do** use `EditorialLink` for navigational CTAs (`<a>` / `<Link>`) and Folio `<Button>` only for in-page actions.
- **Do** maintain heading hierarchy (`h1` -> `h2` -> `h3` without skipped levels), `44px` minimum touch targets on coarse pointers, and zero horizontal overflow down to `320px`.

### Don'ts
- **Don't** hardcode `#hex` color literals, non-zero `border-radius`, non-`none` `box-shadow`, or `backdrop-filter` in CSS or JSX.
- **Don't** reintroduce `@heroui/*`, `tailwindcss`, `postcss`, or `framer-motion`.
- **Don't** expose `/stream` or `/privacy` links in the `/` homepage masthead or footer.
