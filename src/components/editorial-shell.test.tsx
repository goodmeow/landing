import type { ReactNode } from "react";

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { EditorialLink } from "@/components/editorial-link";
import { EditorialShell } from "@/components/editorial-shell";
import { Provider } from "@/provider";

const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));

function renderInApp(node: ReactNode, route = "/") {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[route]}>
      <Provider>{node}</Provider>
    </MemoryRouter>,
  );
}

describe("EditorialLink & EditorialShell", () => {
  it("renders external EditorialLink as a secured anchor and router EditorialLink as an internal anchor", () => {
    const ext = renderInApp(
      <EditorialLink
        external
        href="https://blog.goodmeow.my.id/"
        size="lg"
        variant="outline"
      >
        Full Archive
      </EditorialLink>,
    );
    const internal = renderInApp(
      <EditorialLink to="/privacy" variant="solid">
        Privacy Policy
      </EditorialLink>,
    );
    const full = renderInApp(
      <EditorialLink fullWidth href="mailto:aarunalr@pm.me" variant="ghost">
        Email me
      </EditorialLink>,
    );

    const paddedRel = renderInApp(
      <EditorialLink
        external
        href="https://blog.goodmeow.my.id/"
        rel="  external  "
      >
        External
      </EditorialLink>,
    );
    const bareBlank = renderInApp(
      <EditorialLink href="https://blog.goodmeow.my.id/" target="_blank">
        Blank
      </EditorialLink>,
    );

    expect(ext).toContain("<a ");
    expect(ext).toContain(
      'class="folio-btn folio-btn--outline folio-btn--lg gm-btn-link"',
    );
    expect(ext).toContain('target="_blank"');
    expect(ext).toContain('rel="noopener noreferrer"');
    expect(paddedRel).toContain('rel="external noopener noreferrer"');
    expect(bareBlank).toContain('rel="noopener noreferrer"');
    expect(internal).toContain('href="/privacy"');
    expect(internal).toContain(
      'class="folio-btn folio-btn--solid folio-btn--md gm-btn-link"',
    );
    expect(internal).not.toContain('target="_blank"');
    expect(full).toContain("folio-btn--full");
    expect(full).toContain("folio-btn--ghost");
  });

  it("omits subpage nav on homepage and left-aligns goodmeow.my.id logotype without folio number", () => {
    const html = renderInApp(
      <EditorialShell
        activeSection={0}
        sections={[{ id: "top", label: "Cover" }]}
        title="Ops Notes"
      >
        <p>Body</p>
      </EditorialShell>,
      "/",
    );

    const bandMatch = html.match(
      /<header[^>]*class="folio-band gm-band"[^>]*>[\s\S]*?<\/header>/,
    );

    expect(bandMatch).not.toBeNull();
    expect(bandMatch?.[0]).toContain('<span class="folio-band-folio"></span>');
    expect(bandMatch?.[0]).toContain(
      '<a class="gm-band-brand" href="/">goodmeow.my.id</a>',
    );
    expect(bandMatch?.[0].match(/goodmeow\.my\.id/g)).toHaveLength(1);
    expect(html).toContain("Skip to content");
    expect(html).toContain('href="#main-content"');
    expect(html).toContain("goodmeow.my.id");
    expect(html).toContain("Ops Notes");
    expect(html).toContain("Themes");
    expect(html).not.toContain("gm-subbar");
    expect(html).not.toContain('href="/stream"');
    expect(html).not.toContain('href="/privacy"');
    expect(html).toContain("CC BY-SA 4.0");
    expect(html).toContain("<time");
  });

  it("renders gateway/privacy subbar with aria-current on /stream and home-only subbar on 404", () => {
    const streamHtml = renderInApp(
      <EditorialShell
        folio="002"
        subpageNav="gateway"
        title="Multi-Stream Gateway"
      >
        <p>Gateway</p>
      </EditorialShell>,
      "/stream",
    );
    const trailingSlashStreamHtml = renderInApp(
      <EditorialShell
        folio="002"
        subpageNav="gateway"
        title="Multi-Stream Gateway"
      >
        <p>Gateway</p>
      </EditorialShell>,
      "/stream/",
    );
    const uppercasePrivacyHtml = renderInApp(
      <EditorialShell folio="003" subpageNav="gateway" title="Privacy Policy">
        <p>Privacy</p>
      </EditorialShell>,
      "/PRIVACY/",
    );
    const privacyHtml = renderInApp(
      <EditorialShell folio="003" subpageNav="gateway" title="Privacy Policy">
        <p>Privacy</p>
      </EditorialShell>,
      "/privacy",
    );
    const notFoundHtml = renderInApp(
      <EditorialShell folio="404" subpageNav="not-found" title="Page Not Found">
        <p>404</p>
      </EditorialShell>,
      "/missing",
    );

    expect(streamHtml).toContain('href="/"');
    expect(streamHtml).toContain('aria-current="page"');
    expect(streamHtml).toContain('href="/stream"');
    expect(streamHtml).toContain('href="/privacy"');
    expect(trailingSlashStreamHtml).toMatch(
      /<a[^>]*aria-current="page"[^>]*href="\/stream"|<a[^>]*href="\/stream"[^>]*aria-current="page"/,
    );
    expect(uppercasePrivacyHtml).toMatch(
      /<a[^>]*aria-current="page"[^>]*href="\/privacy"|<a[^>]*href="\/privacy"[^>]*aria-current="page"/,
    );
    expect(privacyHtml).toContain('aria-current="page"');
    expect(notFoundHtml).toContain('href="/"');
    expect(notFoundHtml).not.toContain('href="/stream"');
    expect(notFoundHtml).not.toContain('href="/privacy"');
  });

  it("uses no hardcoded hex colors in contact-icons.tsx", () => {
    const src = readFileSync(
      path.resolve(CURRENT_DIR, "contact-icons.tsx"),
      "utf8",
    );

    expect(src).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});
