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

function extractHeadingLevels(html: string): number[] {
  return Array.from(html.matchAll(/<h([1-6])\b/g), (match) => Number(match[1]));
}

function assertNoSkippedHeadings(html: string) {
  const levels = extractHeadingLevels(html);

  expect(levels.length).toBeGreaterThan(0);
  expect(levels[0]).toBe(1);

  for (let i = 1; i < levels.length; i += 1) {
    expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  }
}

describe("Subpage routes", () => {
  it("renders /stream with gateway subbar, RTMP pipeline, and YouTube OAuth disclosure", () => {
    const html = renderRoute("/stream");

    expect(html).toContain("Multi-Stream Gateway");
    expect(html).toContain("rtmp://rtmp.goodmeow.my.id:1935/live");
    expect(html).toContain("youtube.force-ssl");
    expect(html).toContain("https://stream.goodmeow.my.id");
    expect(html).toContain("mailto:aarunalr@pm.me");
    expect(html).toMatch(
      /<a[^>]*aria-current="page"[^>]*href="\/stream"|<a[^>]*href="\/stream"[^>]*aria-current="page"/,
    );
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/privacy"');
    assertNoSkippedHeadings(html);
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
    expect(html).toMatch(
      /<a[^>]*aria-current="page"[^>]*href="\/privacy"|<a[^>]*href="\/privacy"[^>]*aria-current="page"/,
    );
    assertNoSkippedHeadings(html);
  });

  it("canonicalizes .html entry URLs via Navigate rather than rendering 404", () => {
    for (const htmlPath of ["/index.html", "/stream.html", "/privacy.html"]) {
      const html = renderRoute(htmlPath);

      expect(html, htmlPath).not.toContain("gm-404-numeral");
    }
  });

  it("renders 404 with Folio numeral, recovery actions, and no gateway/privacy subbar links", () => {
    const html = renderRoute("/does-not-exist");

    expect(html).toContain("gm-404-numeral");
    expect(html).toContain("Looks like you took a wrong turn.");
    expect(html).toContain('href="/"');
    expect(html).toContain("https://blog.goodmeow.my.id/");
    expect(html).toContain("mailto:aarunalr@pm.me");
    expect(html).not.toContain('href="/stream"');
    expect(html).not.toContain('href="/privacy"');
    assertNoSkippedHeadings(html);
  });
});
