import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  FOLIO_THEMES,
  getThemeInitScript,
  resolveInitialTheme,
} from "folio-ui-framework";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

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
    expect(resolveInitialTheme("unknown-theme", false)).toBe("lavender-press");
    expect(resolveInitialTheme(null, true)).toBe("night-edition");
    expect(resolveInitialTheme(undefined, false)).toBe("lavender-press");

    const runInit = (
      getItem: (key: string) => string | null,
      prefersDark: boolean,
    ) => {
      const root = { dataset: {} as Record<string, string> };
      const runner = new Function(
        "window",
        "document",
        "localStorage",
        getThemeInitScript(),
      );

      runner(
        { matchMedia: () => ({ matches: prefersDark }) },
        { documentElement: root },
        { getItem },
      );

      return root.dataset.theme;
    };

    expect(
      runInit(() => {
        throw new Error("storage blocked");
      }, true),
    ).toBe("night-edition");
    expect(
      runInit(() => {
        throw new Error("storage blocked");
      }, false),
    ).toBe("lavender-press");
    expect(runInit(() => "invalid-theme", false)).toBe("lavender-press");
    expect(runInit(() => "dark", true)).toBe("night-edition");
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
    const css = readFileSync(path.join(ROOT, "src/styles/globals.css"), "utf8");

    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/@tailwind|@heroui|@plugin|@config|@source/);
    expect(css).not.toMatch(/backdrop-filter\s*:/);
    expect(css).not.toMatch(/box-shadow\s*:(?!\s*none\b)/);
    expect(css).not.toMatch(/border-radius\s*:(?!\s*0(?:px)?\s*[;}])/);
  });
});
