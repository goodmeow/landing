import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  FOLIO_THEME_IDS,
  getThemeInitScript,
} from "@goodmeow-prj/folio-ui-prj";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const THEME = path.join(ROOT, "ghost-theme/folio-editorial");

function readTheme(...parts: string[]): string {
  const file = path.join(THEME, ...parts);

  expect(existsSync(file), file).toBe(true);

  return readFileSync(file, "utf8");
}

describe("folio-editorial Ghost theme", () => {
  it("declares required Ghost theme files with matching package metadata", () => {
    const pkg = JSON.parse(readTheme("package.json")) as {
      name: string;
      engines?: { ghost?: string };
      config?: { posts_per_page?: number };
    };

    expect(pkg.name).toBe("folio-editorial");
    expect(pkg.engines?.ghost).toMatch(/>=5/);
    expect(pkg.config?.posts_per_page).toBeGreaterThan(0);

    for (const file of [
      "default.hbs",
      "index.hbs",
      "post.hbs",
      "page.hbs",
      "tag.hbs",
      "author.hbs",
      "error.hbs",
      "assets/css/tokens.css",
      "assets/css/screen.css",
      "assets/js/folio-theme.js",
    ]) {
      expect(existsSync(path.join(THEME, file)), file).toBe(true);
    }
  });

  it("mirrors Folio tokens and the exact zero-FOUC init script in the theme shell", () => {
    const tokens = readTheme("assets/css/tokens.css");
    const packageTokens = readFileSync(
      path.join(
        ROOT,
        "node_modules/@goodmeow-prj/folio-ui-prj/dist/tokens.css",
      ),
      "utf8",
    );
    const shell = readTheme("default.hbs");

    expect(tokens).toBe(packageTokens);
    expect(shell).toContain(getThemeInitScript());
    expect(shell).toContain("family=Geist:wght@300..700");
    expect(shell).toContain("family=Geist+Mono:wght@400;500");
    expect(shell).toContain("{{ghost_head}}");
    expect(shell).toContain("{{ghost_foot}}");
    expect(shell).toContain("{{body_class}}");
    expect(shell).toContain('{{asset "css/tokens.css"}}');
    expect(shell).toContain('{{asset "css/screen.css"}}');
    expect(shell).toContain('{{asset "js/folio-theme.js"}}');
  });

  it("ships all route templates and partials with the 7 theme options", () => {
    for (const template of [
      "index.hbs",
      "post.hbs",
      "page.hbs",
      "tag.hbs",
      "author.hbs",
      "error.hbs",
    ]) {
      expect(readTheme(template)).toContain("{{!< default}}");
    }

    expect(readTheme("post.hbs")).toContain("{{content}}");
    expect(readTheme("post.hbs")).toContain("{{post_class}}");
    expect(readTheme("index.hbs")).toContain("{{#foreach posts");
    expect(readTheme("partials/pagination.hbs")).toContain("{{page_url");
    expect(readTheme("partials/footer.hbs")).toContain("CC BY-SA 4.0");

    const panel = readTheme("partials/theme-panel.hbs");

    for (const themeId of FOLIO_THEME_IDS) {
      expect(panel).toContain(`value="${themeId}"`);
    }
  });

  it("keeps the Ghost theme CSS token-pure with 0px corners and no blur/shadow", () => {
    const css = readTheme("assets/css/screen.css");

    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/backdrop-filter\s*:/);
    expect(css).not.toMatch(/box-shadow\s*:(?!\s*none\b)/);
    expect(css).not.toMatch(/border-radius\s*:(?!\s*0(?:px)?\s*[;}])/);
  });
});
