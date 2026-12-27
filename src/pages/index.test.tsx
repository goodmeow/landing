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
  it("renders all 6 editorial spreads and MastheadBand section pagers", () => {
    const html = renderHome();

    expect(html).toContain('id="top"');
    expect(html).toContain('id="blog"');
    expect(html).toContain('id="projects"');
    expect(html).toContain('id="visitors"');
    expect(html).toContain('id="about"');
    expect(html).toContain('id="contact"');
    expect(html).toContain("folio-spread--spined");
    expect(html).toContain("Cover");
    expect(html).toContain("Writing");
    expect(html).toContain("Projects");
    expect(html).toContain("Visitors");
    expect(html).toContain("About");
    expect(html).toContain("Contact");
    expect(html).toContain(
      "Network Engineering, IT Infrastructure, and Developer Notes",
    );
    expect(html).toContain("Routing &amp; Switching");
    expect(html).toContain("Folio UI &amp; Folio Web");
    expect(html).toContain("https://folio.goodmeow.my.id/");
    expect(html).toContain("https://github.com/goodmeow/folio-web");
    expect(html).toContain("https://github.com/goodmeow/folio-ui");
    expect(html).toMatch(
      /<a[^>]*href="https:\/\/github\.com\/goodmeow\/folio-ui"[^>]*>View source<\/a>/,
    );
    expect(html).toContain("Built after hours");
    expect(html).toContain("Who is reading");
    expect(html).toContain("Human requests");
    expect(html).toContain("Bot / scanner");
    expect(html).toContain("522");
    expect(html).toContain("206");
    expect(html).toContain("316");
    expect(html).toContain("folio-kpi-strip");
    expect(html).toContain("Visitor requests by 3-hour window");
    expect(html).not.toContain("Top request paths");
  });

  it("renders all 9 verified credentials inside Folio DataTable and all 5 contact channels", () => {
    const html = renderHome();

    expect(html).toContain("folio-data-table");
    expect(html).toContain(
      "Cisco Networking Devices and Initial Configuration",
    );
    expect(html).toContain(
      "Fortinet Certified Associate (FCA) in Cybersecurity",
    );
    expect(html).toContain("FortiGate 7.6 Operator");
    expect(html).toContain("AWS Certified Cloud Practitioner");
    expect(html).toContain("Cisco Networking Basics");
    expect(html).toContain("AWS re/Start Graduate");
    expect(html).toContain(
      "Google Business Intelligence Professional Certificate",
    );
    expect(html).toContain("SCRUM Fundamentals");
    expect(html).toContain("EF SET English Certificate 62/100 (C1 Advanced)");
    expect(html).toContain("mailto:aarunalr@pm.me");
    expect(html).toContain("https://github.com/goodmeow");
    expect(html).toContain("https://www.linkedin.com/in/aarunalr");
    expect(html).toContain("https://linktr.ee/goodmeow");
    expect(html).toContain(
      "https://www.credly.com/users/harun-al-rasyid.244a3d00",
    );
  });

  it("renders accessible Ghost fallback status with blog archive link and keeps /stream & /privacy off /", () => {
    const html = renderHome();

    expect(html).toContain('role="status"');
    expect(html).toContain("https://blog.goodmeow.my.id/");
    expect(html).not.toContain('href="/stream"');
    expect(html).not.toContain('href="/privacy"');
  });

  it("maintains sequential heading levels without skipping levels", () => {
    const html = renderHome();
    const levels = Array.from(html.matchAll(/<h([1-6])\b/g), (match) =>
      Number(match[1]),
    );

    expect(levels.length).toBeGreaterThan(0);
    expect(levels[0]).toBe(1);

    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
    }
  });
});
