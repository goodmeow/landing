# Folio Editorial UI Revamp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the HeroUI, Tailwind v4, and Framer Motion UI of `goodmeow.dev` across all 4 routes (`/`, `/stream`, `/privacy`, `*`) with a Full Editorial Folio publication powered by a vendored `folio-ui-framework` tarball and token-pure CSS.

**Architecture:** Pack `/mnt/data/folio/packages/ui` into `vendor/folio-ui-framework-0.1.0.tgz` so `npm ci` runs standalone, layer `folio-ui-framework/styles.css` -> `folio-ui-framework/base.css` -> `@/styles/globals.css`, wrap all routes in Folio's `ThemeProvider` and a shared `EditorialShell` (`MastheadBand`, `ThemePanel`, `GridOverlay`, `SiteFooter`, conditional subpage bar), and compose each route from Folio's two-column `Spread` and `Page` primitives.

**Tech Stack:** React `18.3.1`, React Router `^6.30.3`, `folio-ui-framework` `0.1.0` (vendored `.tgz`), Vite `^7.3.3`, TypeScript `5.6.3`, Vitest `^3.2.4`, ESLint `^9.39.0`.

**Spec:** `docs/superpowers/specs/2026-12-25-folio-ui-revamp-design.md`

## Global Constraints

- Runtime & toolchain: React `18.3.1`, React Router `^6.30.3`, Vite `^7.3.3`, strict TypeScript `5.6.3`, ESM (`"type": "module"`), path alias `@/* -> ./src/*`.
- Package & licensing: `"license": "GPL-3.0-only"` in `package.json`; `"folio-ui-framework": "file:vendor/folio-ui-framework-0.1.0.tgz"`; root `LICENSE` replaced with `/mnt/data/folio/LICENSE` (`GPL-3.0-only`); root `THIRD_PARTY_NOTICES.md` copied from `/mnt/data/folio/THIRD_PARTY_NOTICES.md`; root `LICENSE.md` (`CC BY-SA 4.0`) and `SiteFooter` `CC BY-SA 4.0` badge kept intact.
- Legacy removals: remove `@heroui/*`, `@heroicons/react`, `@react-types/shared`, `framer-motion`, `tailwindcss`, `@tailwindcss/*`, `postcss`, `src/hero.js`, `tailwind.config.js`, `postcss.config.js`, `src/components/nav-button.tsx`, `src/components/page-header.tsx`, `src/components/theme-toggle.tsx`, `src/hooks/use-theme-preference.ts`, `src/hooks/use-theme-preference.test.ts`.
- CSS layering & token purity: `src/main.tsx` imports `folio-ui-framework/styles.css`, `folio-ui-framework/base.css`, then `@/styles/globals.css`. Zero hardcoded `#hex` colors, zero non-zero `border-radius`, zero non-`none` `box-shadow`, and zero `backdrop-filter` in `src/styles/globals.css` or JSX/icons.
- Lint & repo hygiene: `npm run lint` and `npx eslint src --max-warnings=0` must pass (`import/order`, `react/jsx-sort-props`, `padding-line-between-statements`, `jsx-a11y`, Prettier). Never touch, revert, or stage pre-existing uncommitted files under `deploy/`. All code, copy, docs, and commits remain in English.

## Review Focus

1. **Legacy or corrupted theme storage / throwing `localStorage`**: `localStorage['gm-theme-preference']` (`"light"`/`"dark"`), an unknown `folio-theme` string, or a throwing `localStorage` must never crash or leave an invalid `data-theme`; resolution falls back to `"night-edition"` (dark OS) or `"lavender-press"` (light OS) — pinned in Task 1 (`src/lib/folio-foundation.test.ts`).
2. **CSS & icon token drift**: a stray `#hex` color, non-zero `border-radius`, `box-shadow`, `backdrop-filter`, or `@tailwind`/`@heroui` directive breaks 7-theme contrast or sharp `0px` editorial rules — pinned in Task 1 (`src/lib/folio-foundation.test.ts`) and Task 2 (`src/components/editorial-shell.test.tsx`).
3. **External vs router link semantics in `EditorialLink`**: external links must emit `target="_blank"` + `rel="noopener noreferrer"` on `<a href>`, while router `to` links emit internal anchors with `.folio-btn` classes (never `<button>`) — pinned in Task 2 (`src/components/editorial-shell.test.tsx`).
4. **Subpage route isolation (`/` vs `/stream`, `/privacy`, `404`)**: `/` must not render `/stream` or `/privacy` links; `/stream` and `/privacy` must render `← goodmeow.dev` plus `Gateway` / `Privacy` with `aria-current="page"`; `404` must render `← goodmeow.dev` without `Gateway` / `Privacy` links — pinned in Task 2 (`src/components/editorial-shell.test.tsx`) and Task 4 (`src/pages/routes.test.tsx`).
5. **Unconfigured `VITE_GHOST_CONTENT_KEY` on `/`**: when no Ghost API key is configured (local/CI default), `/` must render an accessible `role="status"` fallback box linking to `https://blog.goodmeow.my.id/` rather than hanging in `"Loading..."` — pinned in Task 3 (`src/pages/index.test.tsx`).

---

## File Structure

- **Create**:
  - `vendor/folio-ui-framework-0.1.0.tgz` — packed `folio-ui-framework` distribution for self-contained `npm ci`
  - `THIRD_PARTY_NOTICES.md` — Folio upstream attribution at repository root
  - `src/lib/folio-foundation.test.ts` — Vitest suite for zero-FOUC script parity, theme fallback, license files, and CSS token purity
  - `src/components/editorial-link.tsx` — ref-forwarding `<a>`/`<Link>` wrapper styled with `.folio-btn`
  - `src/components/editorial-shell.tsx` — shared `MastheadBand`, conditional subpage nav bar, `SiteFooter`, `ThemePanel`, `GridOverlay`, and `useEditorialShortcuts`
  - `src/components/editorial-shell.test.tsx` — static-render tests for `EditorialLink`, `EditorialShell`, `SiteFooter`, and hex-free `contact-icons.tsx`
  - `src/pages/index.test.tsx` — static-render tests for `/` 4-spread layout, credentials table, Ghost fallback, and route isolation
  - `src/pages/routes.test.tsx` — full `<App />` route tests for `/stream`, `/privacy`, and `404`
- **Modify**:
  - `LICENSE`, `package.json`, `package-lock.json`, `vite.config.ts`, `index.html`
  - `src/provider.tsx`, `src/main.tsx`, `src/App.tsx`, `src/styles/globals.css`
  - `src/components/contact-icons.tsx`, `src/components/viewport-size-indicator.tsx`, `src/components/site-footer.tsx`
  - `src/pages/index.tsx`, `src/pages/stream.tsx`, `src/pages/privacy.tsx`, `src/pages/not-found.tsx`
  - `DESIGN.md`, `AGENTS.md`, `src/AGENTS.md`, `src/components/AGENTS.md`, `src/pages/AGENTS.md`, `src/styles/AGENTS.md`, `src/hooks/AGENTS.md`
- **Delete**:
  - `src/hero.js`, `tailwind.config.js`, `postcss.config.js`
  - `src/hooks/use-theme-preference.ts`, `src/hooks/use-theme-preference.test.ts`
  - `src/components/nav-button.tsx`, `src/components/page-header.tsx`, `src/components/theme-toggle.tsx`

---

### Task 1: Folio Package Vendoring, Licensing, Zero-FOUC Entry & Token-Pure Stylesheet

**Files:**
- Create: `vendor/folio-ui-framework-0.1.0.tgz`, `THIRD_PARTY_NOTICES.md`, `src/lib/folio-foundation.test.ts`
- Modify: `LICENSE`, `package.json`, `package-lock.json`, `vite.config.ts`, `index.html`, `src/provider.tsx`, `src/main.tsx`, `src/App.tsx`, `src/styles/globals.css`
- Delete: `src/hero.js`, `tailwind.config.js`, `postcss.config.js`, `src/hooks/use-theme-preference.ts`, `src/hooks/use-theme-preference.test.ts`
- Test: `src/lib/folio-foundation.test.ts`

**Interfaces:**
- Consumes: `folio-ui-framework` (`ThemeProvider`, `FOLIO_THEMES`, `getThemeInitScript`, `resolveInitialTheme`, `styles.css`, `base.css`).
- Produces:
  - `Provider({ children }: { children: ReactNode }): JSX.Element` in `src/provider.tsx`
  - App CSS hooks in `src/styles/globals.css`: `.gm-shell`, `.gm-skip-link`, `.gm-subbar`, `.gm-subbar-inner`, `.gm-subbar-links`, `.gm-main`, `.gm-spread--cover`, `.gm-spread--compact`, `.gm-kicker`, `.gm-display`, `.gm-lede`, `.gm-actions`, `.gm-btn-link`, `.gm-ledger`, `.gm-ledger-row`, `.gm-dispatch-list`, `.gm-dispatch-link`, `.gm-status-box`, `.gm-dossier-head`, `.gm-avatar`, `.gm-channel-list`, `.gm-channel-link`, `.gm-toc`, `.gm-legal`, `.gm-404-numeral`, `.gm-footer`, `.gm-footer-inner`, `.gm-clock`, `.gm-viewport-indicator`

- [ ] **Step 1: Vendor `folio-ui-framework` tarball, update `package.json` & root licenses, and remove legacy configs**

Run `mkdir -p vendor && npm pack /mnt/data/folio/packages/ui --pack-destination vendor`, copy `/mnt/data/folio/LICENSE` to `LICENSE` and `/mnt/data/folio/THIRD_PARTY_NOTICES.md` to `THIRD_PARTY_NOTICES.md` (leave `LICENSE.md` untouched).
Update `package.json` to set `"license": "GPL-3.0-only"`, `"dependencies": { "clsx": "2.1.1", "folio-ui-framework": "file:vendor/folio-ui-framework-0.1.0.tgz", "react": "18.3.1", "react-dom": "18.3.1", "react-router-dom": "^6.30.3" }`, and remove `"postcss"` from `"devDependencies"`.
Remove `src/hero.js`, `tailwind.config.js`, `postcss.config.js`, `src/hooks/use-theme-preference.ts`, `src/hooks/use-theme-preference.test.ts`, then run `npm install`.

- [ ] **Step 2: Write the failing foundation test in `src/lib/folio-foundation.test.ts`**

```ts
import { readFileSync } from "node:fs";
import path from "node:path";

import {
  FOLIO_THEMES,
  getThemeInitScript,
  resolveInitialTheme,
} from "folio-ui-framework";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");

describe("folio foundation", () => {
  it("embeds the exact zero-FOUC theme init script and Geist fonts in index.html", () => {
    const html = readFileSync(path.join(ROOT, "index.html"), "utf8");

    expect(html).toContain(getThemeInitScript());
    expect(html).toContain("family=Geist:wght@300..700");
    expect(html).toContain("family=Geist+Mono:wght@400;500");
    expect(html).not.toContain("gm-theme-preference");
  });

  it("exposes all 7 themes and safely ignores legacy or invalid theme keys", () => {
    expect(FOLIO_THEMES).toHaveLength(7);
    expect(resolveInitialTheme("dark", false)).toBe("lavender-press");
    expect(resolveInitialTheme("light", true)).toBe("night-edition");
    expect(resolveInitialTheme(null, true)).toBe("night-edition");
    expect(resolveInitialTheme(undefined, false)).toBe("lavender-press");
  });

  it("aligns root LICENSE to GPL-3.0-only while preserving CC BY-SA 4.0 content license", () => {
    const codeLicense = readFileSync(path.join(ROOT, "LICENSE"), "utf8");
    const contentLicense = readFileSync(path.join(ROOT, "LICENSE.md"), "utf8");
    const notices = readFileSync(
      path.join(ROOT, "THIRD_PARTY_NOTICES.md"),
      "utf8",
    );

    expect(codeLicense).toContain("GNU GENERAL PUBLIC LICENSE");
    expect(contentLicense).toContain("CC BY-SA 4.0");
    expect(notices).toContain("Google AI Studio");
  });

  it("keeps src/styles/globals.css strictly token-pure with 0px corners and no blur/shadow", () => {
    const css = readFileSync(
      path.join(ROOT, "src/styles/globals.css"),
      "utf8",
    );

    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/@tailwind|@heroui|@plugin|@config|@source/);
    expect(css).not.toMatch(/backdrop-filter\s*:/);
    expect(css).not.toMatch(/box-shadow\s*:\s*(?!none\b)/);
    expect(css).not.toMatch(/border-radius\s*:\s*(?!0(?:px)?\s*[;}])/);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run src/lib/folio-foundation.test.ts`
Expected: FAIL on `index.html` (still has `gm-theme-preference` / `Plus Jakarta Sans`) and `src/styles/globals.css` (still has `@tailwind`, `backdrop-filter`, `box-shadow`, `border-radius`).

- [ ] **Step 4: Update `vite.config.ts`, `index.html`, `src/provider.tsx`, `src/main.tsx`, `src/App.tsx`, and `src/styles/globals.css`**

- `vite.config.ts`: remove `@tailwindcss/vite` import and plugin; keep `[react(), tsconfigPaths(), buildVersionPlugin()]`.
- `index.html`: swap Google Fonts link to `Geist:wght@300..700` + `Geist+Mono:wght@400;500`, keep `<meta content="dev+unknown" name="x-build" />` and all SEO/OpenGraph/Twitter/JSON-LD metadata, and replace the legacy inline theme `<script>` with the exact `getThemeInitScript()` snippet.
- `src/provider.tsx`: export `Provider({ children }: { children: ReactNode })` wrapping `{children}` in `<ThemeProvider>`.
- `src/main.tsx`: import `"folio-ui-framework/styles.css"`, `"folio-ui-framework/base.css"`, then `"@/styles/globals.css"`.
- `src/App.tsx`: remove `MotionConfig` and render `<Routes>` with `/`, `/stream`, `/privacy`, and `*`.
- `src/styles/globals.css`: replace with token-pure editorial styles defining all `.gm-*` classes listed in Interfaces using only Folio tokens (`var(--paper)`, `var(--paper-raised)`, `var(--ink)`, `var(--ink-2)`, `var(--ink-3)`, `var(--rule)`, `var(--band)`, `var(--white)`, `var(--violet)`, `var(--violet-ink)`, `var(--vermilion)`, `var(--vermilion-ink)`, `var(--font-sans)`, `var(--font-mono)`, `var(--t-*)`, `var(--s-*)`, `var(--gutter)`, `var(--outer-margin)`), `scroll-margin-top: 40px` on `[id]`, `padding-top: 40px` on `.gm-shell`, `min-height: calc(100svh - 40px)` on `.gm-spread--cover` at `>=1024px`, `min-height: 0; padding: var(--s-7) 0` on `.gm-spread--compact`, `cursor: pointer` on enabled interactive controls, `min-height: 44px` on `@media (pointer: coarse)`, and zero horizontal overflow down to `320px`.

- [ ] **Step 5: Run tests to verify PASS**

Run: `npx vitest run src/lib/folio-foundation.test.ts src/lib/ghost.test.ts`
Expected: PASS (2 test files, 10 tests passed).

- [ ] **Step 6: Commit Task 1 by explicit paths**

```bash
git add -- vendor/folio-ui-framework-0.1.0.tgz LICENSE THIRD_PARTY_NOTICES.md package.json package-lock.json vite.config.ts index.html src/provider.tsx src/main.tsx src/App.tsx src/styles/globals.css src/lib/folio-foundation.test.ts src/hero.js tailwind.config.js postcss.config.js src/hooks/use-theme-preference.ts src/hooks/use-theme-preference.test.ts
git commit -m "chore: vendor folio-ui-framework, align gpl-3.0 license, and add token-pure css"
```

---

### Task 2: Shared Editorial Chrome & Primitives (`EditorialLink`, `EditorialShell`, `SiteFooter`, Icons)

**Files:**
- Create: `src/components/editorial-link.tsx`, `src/components/editorial-shell.tsx`, `src/components/editorial-shell.test.tsx`
- Modify: `src/components/contact-icons.tsx`, `src/components/viewport-size-indicator.tsx`, `src/components/site-footer.tsx`
- Delete: `src/components/nav-button.tsx`, `src/components/page-header.tsx`, `src/components/theme-toggle.tsx`
- Test: `src/components/editorial-shell.test.tsx`

**Interfaces:**
- Consumes: `ThemeProvider`, `MastheadBand`, `MastheadSection`, `ThemePanel`, `GridOverlay`, `useEditorialShortcuts` (`folio-ui-framework`); `useBuildInfo` (`@/hooks/use-build-info`); `CurrentTime` (`@/components/current-time`).
- Produces:
  - `EditorialLink`: `forwardRef<HTMLAnchorElement, EditorialLinkProps>` where `EditorialLinkProps` accepts `variant?: "solid" | "outline" | "ghost"` (default `"solid"`), `size?: "sm" | "md" | "lg"` (default `"md"`), `fullWidth?: boolean`, `external?: boolean`, and either `{ to: string; href?: never }` or `{ href: string; to?: never }` plus `AnchorHTMLAttributes<HTMLAnchorElement>`.
  - `EditorialShellProps`: `{ folio: string; title: string; sections?: readonly MastheadSection[]; activeSection?: number; onNavigateSection?: (index: number) => void; subpageNav?: "gateway" | "not-found"; children: ReactNode }`.
  - `EditorialShell(props: EditorialShellProps): JSX.Element`
  - `SiteFooter(): JSX.Element`
  - `ViewportSizeIndicator(): JSX.Element`
  - `ProtonMailIcon`, `GithubIcon`, `LinkedinIcon`, `CredlyIcon`, `LinktreeIcon` (all free of hardcoded hex colors).

- [ ] **Step 1: Write the failing component tests in `src/components/editorial-shell.test.tsx`**

```tsx
import { readFileSync } from "node:fs";
import path from "node:path";

import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { EditorialLink } from "@/components/editorial-link";
import { EditorialShell } from "@/components/editorial-shell";
import { Provider } from "@/provider";

function renderInApp(node: JSX.Element, route = "/") {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[route]}>
      <Provider>{node}</Provider>
    </MemoryRouter>,
  );
}

describe("EditorialLink & EditorialShell", () => {
  it("renders external EditorialLink as a secured anchor and router EditorialLink as an internal anchor", () => {
    const ext = renderInApp(
      <EditorialLink external href="https://blog.goodmeow.my.id/" size="lg" variant="outline">
        Full Archive
      </EditorialLink>,
    );
    const internal = renderInApp(
      <EditorialLink to="/privacy" variant="solid">
        Privacy Policy
      </EditorialLink>,
    );

    expect(ext).toContain("<a ");
    expect(ext).toContain('class="folio-btn folio-btn--outline folio-btn--lg gm-btn-link"');
    expect(ext).toContain('target="_blank"');
    expect(ext).toContain('rel="noopener noreferrer"');
    expect(internal).toContain('href="/privacy"');
    expect(internal).not.toContain('target="_blank"');
  });

  it("omits subpage nav on homepage and avoids duplicating goodmeow.dev in MastheadBand", () => {
    const html = renderInApp(
      <EditorialShell
        activeSection={0}
        folio="001"
        sections={[{ id: "top", label: "Cover" }]}
        title="Ops Notes"
      >
        <p>Body</p>
      </EditorialShell>,
      "/",
    );

    expect(html).toContain("Skip to content");
    expect(html).toContain("goodmeow.dev");
    expect(html).toContain("Ops Notes");
    expect(html).not.toContain('href="/stream"');
    expect(html).not.toContain('href="/privacy"');
    expect(html).toContain("CC BY-SA 4.0");
    expect(html).toContain("<time");
  });

  it("renders gateway/privacy subbar with aria-current on /stream and home-only subbar on 404", () => {
    const streamHtml = renderInApp(
      <EditorialShell folio="002" subpageNav="gateway" title="Multi-Stream Gateway">
        <p>Gateway</p>
      </EditorialShell>,
      "/stream",
    );
    const notFoundHtml = renderInApp(
      <EditorialShell folio="404" subpageNav="not-found" title="Page Not Found">
        <p>404</p>
      </EditorialShell>,
      "/missing",
    );

    expect(streamHtml).toContain('href="/"');
    expect(streamHtml).toContain('aria-current="page"');
    expect(streamHtml).toContain('href="/privacy"');
    expect(notFoundHtml).toContain('href="/"');
    expect(notFoundHtml).not.toContain('href="/stream"');
    expect(notFoundHtml).not.toContain('href="/privacy"');
  });

  it("uses no hardcoded hex colors in contact-icons.tsx", () => {
    const src = readFileSync(
      path.resolve(import.meta.dirname, "contact-icons.tsx"),
      "utf8",
    );

    expect(src).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/editorial-shell.test.tsx`
Expected: FAIL (missing `editorial-link.tsx` and `editorial-shell.tsx`).

- [ ] **Step 3: Implement shared components and delete obsolete HeroUI components**

- Create `src/components/editorial-link.tsx` implementing `EditorialLink` with `forwardRef<HTMLAnchorElement, EditorialLinkProps>`.
- Update `src/components/viewport-size-indicator.tsx` to read `window.innerWidth` / `window.innerHeight` on mount and `"resize"` (guarded for SSR), rendering `viewport ${width} x ${height}` or `viewport --`.
- Update `src/components/contact-icons.tsx`: replace `CredlyIcon`'s `#f36c21` with `currentColor` and `#fff` with `var(--paper)`.
- Update `src/components/site-footer.tsx`: render editorial colophon inside `.folio-spread-container` with `CC BY-SA 4.0` link + `v{version}` (`useBuildInfo`) + dev `ViewportSizeIndicator` on the left and `<CurrentTime className="gm-clock folio-num" />` on the right.
- Create `src/components/editorial-shell.tsx`: render skip link, `MastheadBand` (`logo={<span>goodmeow.dev</span>}`, `actionLabel="Themes"`), conditional `.gm-subbar` (only when `subpageNav` is `"gateway"` or `"not-found"`), `<main className="gm-main" id="main-content" tabIndex={-1}>`, `<SiteFooter />`, `<ThemePanel />`, and `<GridOverlay />` wired to `useEditorialShortcuts`.
- Delete `src/components/nav-button.tsx`, `src/components/page-header.tsx`, `src/components/theme-toggle.tsx`.

- [ ] **Step 4: Run tests to verify PASS**

Run: `npx vitest run src/components/editorial-shell.test.tsx`
Expected: PASS (4 tests passed).

- [ ] **Step 5: Commit Task 2 by explicit paths**

```bash
git add -- src/components/editorial-link.tsx src/components/editorial-shell.tsx src/components/editorial-shell.test.tsx src/components/contact-icons.tsx src/components/viewport-size-indicator.tsx src/components/site-footer.tsx src/components/nav-button.tsx src/components/page-header.tsx src/components/theme-toggle.tsx
git commit -m "feat: add folio editorial shell, link primitive, and colophon footer"
```

---

### Task 3: Homepage (`/`) 4-Spread Editorial Implementation

**Files:**
- Create: `src/pages/index.test.tsx`
- Modify: `src/pages/index.tsx`
- Test: `src/pages/index.test.tsx`

**Interfaces:**
- Consumes: `EditorialShell`, `EditorialLink`, `ProtonMailIcon`, `GithubIcon`, `CredlyIcon`, `LinkedinIcon`, `LinktreeIcon`, `parseGhostPosts`, `BlogPost`, Folio's `Spread`, `Page`, `BodyColumns`, `Rule`, `Badge`, `DataTable`, `DataTableColumn`, `MastheadSection`.
- Produces: Default export `IndexPage(): JSX.Element` for route `/`.

- [ ] **Step 1: Write the failing homepage test in `src/pages/index.test.tsx`**

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import IndexPage from "@/pages/index";
import { Provider } from "@/provider";

function renderHome() {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={["/"]}>
      <Provider>
        <IndexPage />
      </Provider>
    </MemoryRouter>,
  );
}

describe("IndexPage", () => {
  it("renders all 4 editorial spreads and MastheadBand section pagers", () => {
    const html = renderHome();

    expect(html).toContain('id="top"');
    expect(html).toContain('id="blog"');
    expect(html).toContain('id="about"');
    expect(html).toContain('id="contact"');
    expect(html).toContain("folio-spread--spined");
    expect(html).toContain("IT Operations, Monitoring, and Developer Notes");
    expect(html).toContain("Routing &amp; Switching");
  });

  it("renders all 6 verified credentials inside Folio DataTable and all 5 contact channels", () => {
    const html = renderHome();

    expect(html).toContain("folio-data-table");
    expect(html).toContain("Fortinet Certified Associate (FCA) in Cybersecurity");
    expect(html).toContain("FortiGate 7.6 Operator");
    expect(html).toContain("AWS Certified Cloud Practitioner");
    expect(html).toContain("Cisco Networking Basics");
    expect(html).toContain("Google Business Intelligence Professional Certificate");
    expect(html).toContain("EF SET English Certificate 62/100 (C1 Advanced)");
    expect(html).toContain("mailto:aarunalr@pm.me");
    expect(html).toContain("https://github.com/goodmeow");
    expect(html).toContain("https://www.linkedin.com/in/aarunalr");
    expect(html).toContain("https://linktr.ee/goodmeow");
    expect(html).toContain("https://www.credly.com/users/harun-al-rasyid.244a3d00");
  });

  it("renders accessible Ghost fallback status with blog archive link and keeps /stream & /privacy off /", () => {
    const html = renderHome();

    expect(html).toContain('role="status"');
    expect(html).toContain("https://blog.goodmeow.my.id/");
    expect(html).not.toContain('href="/stream"');
    expect(html).not.toContain('href="/privacy"');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/pages/index.test.tsx`
Expected: FAIL (legacy `index.tsx` still imports removed `@heroui/*` and `framer-motion`).

- [ ] **Step 3: Implement `IndexPage` in `src/pages/index.tsx`**

- Configure `SECTIONS`: `top` (`Cover`), `blog` (`Writing`), `about` (`About`), `contact` (`Contact`), tracked via `IntersectionObserver` scroll-spy and scrolled cleanly on pager click / editorial shortcuts (`prefers-reduced-motion` aware).
- Preserve the exact `AbortController`-guarded Ghost Content API loader (`VITE_GHOST_CONTENT_URL` defaulting to `https://blog.goodmeow.my.id/ghost/api/content/posts/`, `VITE_GHOST_CONTENT_KEY`, `limit=3`, `include=tags`, `fields=title,url,excerpt,published_at`, `parseGhostPosts`).
- Render the 4 spined `<Spread spined>` sections per Spec Section 5.2:
  - Spread 01 (`#top`, `.gm-spread--cover`): Left `Page` (`headlineFirst`) with `<h1>`, lead, `<Rule variant="light" />`, `EditorialLink` CTAs (`Read the Blog` -> `#blog`, `Full Archive` -> `https://blog.goodmeow.my.id/`); Right `Page` with the 4 `OPERATIONAL FOCUS` ledger rows.
  - Spread 02 (`#blog`, `.gm-spread--compact`): Left `Page` intro + `View all posts`; Right `Page` numbered Ghost article list (`<Badge variant="follow">` tags) + explicit `role="status"` loading, error, and empty/unconfigured boxes linking to `https://blog.goodmeow.my.id/`.
  - Spread 03 (`#about`, `.gm-spread--compact`): Left `Page` with `64x64` `1px`-framed Gravatar `<img>`, `<h2>About</h2>`, `<Rule variant="strong" />`, and `<BodyColumns>` holding the 4 real bio paragraphs; Right `Page` with sortable `<DataTable>` of the 6 JSON-LD certifications + Credly verification link.
  - Spread 04 (`#contact`, `.gm-spread--compact`): Left `Page` with `<h2>Let's catch up!</h2>` + `mailto:aarunalr@pm.me` CTA; Right `Page` with the 5-row hairline channel directory.

- [ ] **Step 4: Run tests to verify PASS**

Run: `npx vitest run src/pages/index.test.tsx`
Expected: PASS (3 tests passed).

- [ ] **Step 5: Commit Task 3 by explicit paths**

```bash
git add -- src/pages/index.tsx src/pages/index.test.tsx
git commit -m "feat: revamp homepage with four-spread folio editorial layout"
```

---

### Task 4: Subpages (`/stream`, `/privacy`, `404`), Documentation Sync & Full Verification

**Files:**
- Create: `src/pages/routes.test.tsx`
- Modify: `src/pages/stream.tsx`, `src/pages/privacy.tsx`, `src/pages/not-found.tsx`, `DESIGN.md`, `AGENTS.md`, `src/AGENTS.md`, `src/components/AGENTS.md`, `src/pages/AGENTS.md`, `src/styles/AGENTS.md`, `src/hooks/AGENTS.md`
- Test: `src/pages/routes.test.tsx`

**Interfaces:**
- Consumes: `EditorialShell`, `EditorialLink`, Folio's `Spread`, `Page`, `Rule`, `Badge`; `App` (`@/App`), `Provider` (`@/provider`).
- Produces: Default exports `StreamPage`, `PrivacyPage`, `NotFoundPage` wired cleanly through `src/App.tsx`.

- [ ] **Step 1: Write the failing route tests in `src/pages/routes.test.tsx`**

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import App from "@/App";
import { Provider } from "@/provider";

function renderRoute(route: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[route]}>
      <Provider>
        <App />
      </Provider>
    </MemoryRouter>,
  );
}

describe("Subpage routes", () => {
  it("renders /stream with gateway subbar, RTMP pipeline, and YouTube OAuth disclosure", () => {
    const html = renderRoute("/stream");

    expect(html).toContain("Multi-Stream Gateway");
    expect(html).toContain("rtmp://rtmp.goodmeow.my.id:1935/live");
    expect(html).toContain("youtube.force-ssl");
    expect(html).toContain("https://stream.goodmeow.my.id");
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/privacy"');
  });

  it("renders /privacy with TOC jump links and all 10 numbered legal sections", () => {
    const html = renderRoute("/privacy");

    expect(html).toContain("Privacy Policy");
    expect(html).toContain("Last updated: November 16, 2026");
    for (let i = 1; i <= 10; i += 1) {
      expect(html).toContain(`href="#policy-${i}"`);
      expect(html).toContain(`id="policy-${i}"`);
    }
    expect(html).toContain("Google API Services User Data Policy");
  });

  it("renders 404 with Folio numeral, recovery actions, and no gateway/privacy subbar links", () => {
    const html = renderRoute("/does-not-exist");

    expect(html).toContain("gm-404-numeral");
    expect(html).toContain("Looks like you took a wrong turn.");
    expect(html).toContain('href="/"');
    expect(html).toContain("https://blog.goodmeow.my.id/");
    expect(html).not.toContain('href="/stream"');
    expect(html).not.toContain('href="/privacy"');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/pages/routes.test.tsx`
Expected: FAIL (legacy `stream.tsx`, `privacy.tsx`, `not-found.tsx` still import removed `@heroui/*` and `page-header.tsx`).

- [ ] **Step 3: Implement `src/pages/stream.tsx`, `src/pages/privacy.tsx`, and `src/pages/not-found.tsx`**

- `src/pages/stream.tsx`: `EditorialShell` (`folio="002"`, `title="Multi-Stream Gateway"`, `subpageNav="gateway"`); Spread 1 (`spined`, `.gm-spread--compact`) with Left `Page` (`<h1>`, lead, `Open dashboard` -> `https://stream.goodmeow.my.id`, `Privacy Policy` -> `/privacy`) and Right `Page` (`01 Publish`, `02 Relay`, `03 Go live` rows with `rtmp://rtmp.goodmeow.my.id:1935/live`); Spread 2 (`spined`, `.gm-spread--compact`) with Left `Page` (`YouTube integration` `youtube.force-ssl` disclosure) and Right `Page` (`Private by design` + `mailto:aarunalr@pm.me`).
- `src/pages/privacy.tsx`: `EditorialShell` (`folio="003"`, `title="Privacy Policy"`, `subpageNav="gateway"`); `<Spread className="gm-spread--compact" spined>` with Left `Page` (`<h1>Privacy Policy</h1>`, `<Badge variant="band">Last updated: November 16, 2026</Badge>`, summary, `#policy-1`..`#policy-10` TOC) and Right `Page` holding all 10 verbatim legal sections (`id="policy-1"`..`id="policy-10"`).
- `src/pages/not-found.tsx`: `EditorialShell` (`folio="404"`, `title="Page Not Found"`, `subpageNav="not-found"`); `<Spread className="gm-spread--compact" spined>` with Left `Page` giant `404` `.gm-404-numeral.folio-num` and Right `Page` copy + `Go back home` (`/`), `Visit the blog` (`https://blog.goodmeow.my.id/`), and `mailto:aarunalr@pm.me`.

- [ ] **Step 4: Sync `DESIGN.md` and `AGENTS.md` guides**

Update `DESIGN.md`, `AGENTS.md`, `src/AGENTS.md`, `src/components/AGENTS.md`, `src/pages/AGENTS.md`, `src/styles/AGENTS.md`, and `src/hooks/AGENTS.md` to reflect Folio UI Framework, the vendored `vendor/folio-ui-framework-0.1.0.tgz` tarball workflow, token-only CSS layering, `EditorialShell`/`EditorialLink`, and zero HeroUI/Tailwind dependencies.

- [ ] **Step 5: Run full verification suite**

Run:
```bash
npm test && npm run lint && npx eslint src --max-warnings=0 && npm run build
```
Verify:
- All Vitest suites pass (`ghost.test.ts`, `folio-foundation.test.ts`, `editorial-shell.test.tsx`, `index.test.tsx`, `routes.test.tsx`).
- ESLint finishes with 0 errors and 0 warnings.
- `tsc && vite build` succeeds cleanly and `dist/index.html` contains the stamped `<meta content="2026.12.25+..." name="x-build" />` and the Folio `getThemeInitScript()` inline script.
- `git status` confirms `deploy/*` remains completely untouched.

- [ ] **Step 6: Commit Task 4 by explicit paths**

```bash
git add -- src/pages/stream.tsx src/pages/privacy.tsx src/pages/not-found.tsx src/pages/routes.test.tsx DESIGN.md AGENTS.md src/AGENTS.md src/components/AGENTS.md src/pages/AGENTS.md src/styles/AGENTS.md src/hooks/AGENTS.md
git commit -m "feat: revamp stream, privacy, and 404 routes with folio and sync docs"
```
