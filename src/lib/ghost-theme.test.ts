import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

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
    expect(pkg.config?.posts_per_page).toBe(10);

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
    expect(readTheme("index.hbs")).toContain("More notes are on the way.");
    expect(readTheme("index.hbs")).toContain("{{#unless @first}}");
    expect(readTheme("index.hbs")).toContain("{{#if @last}}");
    expect(readTheme("index.hbs")).toContain("No posts yet.");
    expect(readTheme("page.hbs")).toContain("updated_at");
    expect(readTheme("default.hbs")).toContain(
      "{{#match statusCode 404}}Page not found",
    );
    expect(readTheme("default.hbs")).toContain("Error {{statusCode}}");
    expect(readTheme("error.hbs")).toContain("{{#match statusCode 404}}");
    expect(readTheme("error.hbs")).toContain(
      "This page slipped through the firewall.",
    );
    expect(readTheme("error.hbs")).toContain(
      "Something went wrong on our side.",
    );
    expect(readTheme("tag.hbs")).toContain(
      '<h2 class="fe-h2">Latest writing</h2>',
    );
    expect(readTheme("author.hbs")).toContain(
      '<h2 class="fe-h2">Latest writing</h2>',
    );
    expect(readTheme("partials/post-row.hbs")).toContain("{{post_class}}");
    expect(readTheme("partials/post-row.hbs")).toContain("{{title}}");
    expect(readTheme("partials/pagination.hbs")).toContain("{{page_url");
    expect(readTheme("partials/footer.hbs")).toContain("CC BY-SA 4.0");
    expect(readTheme("partials/theme-panel.hbs")).toContain(
      'id="fe-theme-dialog"',
    );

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

  it("overrides Ghost editor cards after cards.min.css with scoped resets", () => {
    const css = readTheme("assets/css/screen.css");

    for (const card of [
      "kg-bookmark-card",
      "kg-file-card",
      "kg-button-card",
      "kg-callout-card",
      "kg-toggle-card",
      "kg-product-card",
      "kg-audio-card",
      "kg-header-card",
      "kg-signup-card",
      "kg-cta-card",
      "kg-nft-card",
      "kg-video-card",
    ]) {
      expect(css).toContain(`.fe-prose .kg-card.${card}`);
    }

    expect(css).toContain(
      ".fe-prose .kg-card.kg-bookmark-card a.kg-bookmark-container",
    );
    expect(css).toContain(
      ".fe-prose .kg-card.kg-file-card a.kg-file-card-container",
    );
    expect(css).toContain(".fe-prose .kg-card.kg-button-card a.kg-btn");
    expect(css).toContain(".fe-prose .kg-card.kg-video-card .kg-video-player");
    expect(css).toContain(
      ".fe-prose .kg-card.kg-header-card .kg-header-card-subheading",
    );
    expect(css).toContain(
      ".fe-prose .kg-card.kg-signup-card .kg-signup-card-success",
    );
    expect(css).toContain(".fe-prose .kg-card.kg-cta-card .kg-cta-content");
    expect(css).toContain("background: var(--paper-raised) !important;");
    expect(css).toContain("background: var(--ink) !important;");
    expect(css).toContain("color: var(--paper) !important;");
    expect(css).toContain("overflow-wrap: anywhere;");
  });

  it("keeps theme switching, dialog, and announcement offset behavior intact", () => {
    interface Listener {
      (event?: { target?: unknown }): void;
    }
    interface FakeNode {
      value?: string;
      checked?: boolean;
      open?: boolean;
      dataset?: Record<string, string>;
      classList?: {
        add: (name: string) => void;
        remove: (name: string) => void;
        contains: (name: string) => boolean;
      };
      scrollHeight?: number;
      style: {
        transform: string;
        props: Record<string, string>;
        setProperty: (name: string, value: string) => void;
      };
      listeners: Record<string, Listener>;
      addEventListener: (type: string, listener: Listener) => void;
      querySelectorAll?: (selector: string) => FakeNode[];
      showModal?: () => void;
      close?: () => void;
      setAttribute?: (name: string, value: string) => void;
      removeAttribute?: (name: string) => void;
      getBoundingClientRect?: () => { bottom: number; height: number };
    }
    const makeNode = (extra: Partial<FakeNode> = {}): FakeNode => {
      const listeners: Record<string, Listener> = {};
      const style = {
        transform: "",
        props: {} as Record<string, string>,
        setProperty(name: string, value: string) {
          style.props[name] = value;
        },
      };

      return {
        style,
        listeners,
        addEventListener(type, listener) {
          listeners[type] = listener;
        },
        ...extra,
      };
    };

    const classes = new Set<string>();
    const radios = FOLIO_THEME_IDS.map((value) =>
      makeNode({ value, checked: false }),
    );
    const dialog = makeNode({
      open: false,
      querySelectorAll: () => radios,
    });

    dialog.showModal = () => {
      dialog.open = true;
    };
    dialog.close = () => {
      dialog.open = false;
    };
    const openBtn = makeNode();
    const closeBtn = makeNode();
    const progress = makeNode();
    const barRect = { bottom: 34, height: 34 };
    const bar = makeNode({
      getBoundingClientRect: () => ({ ...barRect }),
    });
    const fakeRootClasses = {
      add: (name: string) => classes.add(name),
      remove: (name: string) => classes.delete(name),
      contains: (name: string) => classes.has(name),
    };
    const fakeRoot = makeNode({
      dataset: { theme: "lavender-press" },
      classList: fakeRootClasses,
      scrollHeight: 1000,
    });
    const fakeDocument = {
      documentElement: fakeRoot,
      getElementById: (id: string) =>
        id === "fe-theme-dialog" ? dialog : null,
      querySelectorAll: (selector: string) => {
        if (selector === "[data-theme-open]") return [openBtn];
        if (selector === "[data-theme-close]") return [closeBtn];

        return [];
      },
      querySelector: (selector: string) => {
        if (selector === "[data-theme-progress]") return progress;
        if (selector === "#announcement-bar-root .gh-announcement-bar") {
          return bar;
        }

        return null;
      },
      body: {},
    };
    const stored: Record<string, string> = {};
    const timers: Array<() => void> = [];
    const winListeners: Record<string, Listener> = {};
    const observers: Array<{
      callback: () => void;
      target: unknown;
      options: unknown;
    }> = [];
    let failStorage = false;

    class FakeMutationObserver {
      callback: () => void;

      constructor(callback: () => void) {
        this.callback = callback;
      }

      observe(target: unknown, options: unknown) {
        observers.push({ callback: this.callback, target, options });
      }
    }

    const fakeWindow = {
      localStorage: {
        setItem(name: string, value: string) {
          if (failStorage) throw new Error("Storage blocked");

          stored[name] = value;
        },
        getItem(name: string) {
          return stored[name] ?? null;
        },
      },
      setTimeout(callback: () => void) {
        timers.push(callback);

        return timers.length;
      },
      innerHeight: 800,
      scrollY: 100,
      addEventListener(type: string, listener: Listener) {
        winListeners[type] = listener;
      },
      MutationObserver: FakeMutationObserver,
    };

    runInNewContext(readTheme("assets/js/folio-theme.js"), {
      document: fakeDocument,
      window: fakeWindow,
      MutationObserver: FakeMutationObserver,
    });

    expect(radios[0].checked).toBe(true);
    expect(progress.style.transform).toBe("scaleX(0.5)");
    expect(fakeRoot.style.props["--fe-band-top"]).toBe("34px");

    const nightRadio = radios[FOLIO_THEME_IDS.indexOf("night-edition")];

    nightRadio.checked = true;
    nightRadio.listeners.change({ target: nightRadio });
    expect(fakeRoot.dataset?.theme).toBe("night-edition");
    expect(stored["folio-theme"]).toBe("night-edition");
    expect(classes.has("theme-fading")).toBe(true);
    timers[0]();
    expect(classes.has("theme-fading")).toBe(false);

    radios[0].value = "not-a-theme";
    radios[0].checked = true;
    radios[0].listeners.change({ target: radios[0] });
    expect(fakeRoot.dataset?.theme).toBe("night-edition");
    expect(stored["folio-theme"]).toBe("night-edition");

    const newsprintRadio = radios[FOLIO_THEME_IDS.indexOf("newsprint")];

    failStorage = true;
    newsprintRadio.checked = true;
    newsprintRadio.listeners.change({ target: newsprintRadio });
    expect(fakeRoot.dataset?.theme).toBe("newsprint");
    expect(stored["folio-theme"]).toBe("night-edition");

    openBtn.listeners.click();
    expect(dialog.open).toBe(true);
    dialog.listeners.click({ target: dialog });
    expect(dialog.open).toBe(false);
    openBtn.listeners.click();
    closeBtn.listeners.click();
    expect(dialog.open).toBe(false);

    fakeWindow.scrollY = 50;
    winListeners.scroll();
    expect(progress.style.transform).toBe("scaleX(0.25)");
    barRect.bottom = -10;
    winListeners.resize();
    expect(fakeRoot.style.props["--fe-band-top"]).toBe("0px");

    expect(observers).toHaveLength(1);
    expect(observers[0].target).toBe(fakeDocument.body);
    barRect.bottom = 12;
    observers[0].callback();
    expect(fakeRoot.style.props["--fe-band-top"]).toBe("12px");
  });

  it("restores the previous theme when installing fails after backup", () => {
    const tempRoot = mkdtempSync(path.join(os.tmpdir(), "folio-theme-"));
    const bin = path.join(tempRoot, "bin");
    const themes = path.join(tempRoot, "themes");
    const activeTheme = path.join(themes, "folio-editorial");

    mkdirSync(bin, { recursive: true });
    mkdirSync(activeTheme, { recursive: true });
    writeFileSync(path.join(activeTheme, "previous.txt"), "previous");

    const realMv = spawnSync("sh", ["-c", "command -v mv"], {
      encoding: "utf8",
    }).stdout.trim();
    const stubs: Record<string, string> = {
      chown: "#!/bin/sh\nexit 0\n",
      docker: "#!/bin/sh\nexit 0\n",
      npx: "#!/bin/sh\nexit 0\n",
      sudo: '#!/bin/sh\nexec "$@"\n',
      mv: `#!/bin/sh
case "$2" in
  */folio-editorial)
    case "$1" in
      */.folio-editorial.stage.*) exit 1 ;;
    esac
    ;;
esac
exec "${realMv}" "$@"
`,
    };

    for (const [name, content] of Object.entries(stubs)) {
      const file = path.join(bin, name);

      writeFileSync(file, content);
      chmodSync(file, 0o755);
    }

    const result = spawnSync(
      "bash",
      [path.join(ROOT, "scripts/install-ghost-theme.sh")],
      {
        encoding: "utf8",
        env: {
          ...process.env,
          GHOST_THEMES_DIR: themes,
          PATH: `${bin}:${process.env.PATH ?? ""}`,
        },
      },
    );

    try {
      expect(result.status).toBe(1);
      expect(readFileSync(path.join(activeTheme, "previous.txt"), "utf8")).toBe(
        "previous",
      );
      expect(
        readdirSync(themes).some((name) =>
          name.startsWith(".folio-editorial."),
        ),
      ).toBe(false);
    } finally {
      rmSync(tempRoot, { recursive: true, force: true });
    }
  });
});
