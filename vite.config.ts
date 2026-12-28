import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

function getGitShortSha(): string | null {
  try {
    let gitDir = path.resolve(process.cwd(), ".git");

    if (statSync(gitDir).isFile()) {
      const pointer = readFileSync(gitDir, "utf8").trim();
      const match = /^gitdir:\s*(.+)$/.exec(pointer);

      if (!match) return null;
      gitDir = path.resolve(process.cwd(), match[1]);
    }

    const head = readFileSync(path.join(gitDir, "HEAD"), "utf8").trim();

    if (!head.startsWith("ref: ")) return head.slice(0, 7);

    const ref = head.slice(5);
    const refPath = path.join(gitDir, ref);

    if (existsSync(refPath)) {
      return readFileSync(refPath, "utf8").trim().slice(0, 7);
    }

    const packedRefs = path.join(gitDir, "packed-refs");

    if (!existsSync(packedRefs)) return null;

    for (const line of readFileSync(packedRefs, "utf8").split("\n")) {
      if (line.endsWith(` ${ref}`)) return line.slice(0, 7);
    }

    return null;
  } catch {
    return null;
  }
}

function getBuildVersion() {
  if (process.env.VERSION) {
    return process.env.VERSION;
  }

  const now = new Date();
  const year = now.getUTCFullYear().toString().padStart(4, "0");
  const month = (now.getUTCMonth() + 1).toString().padStart(2, "0");
  const day = now.getUTCDate().toString().padStart(2, "0");
  const sha = getGitShortSha() ?? "unknown";

  return `${year}.${month}.${day}+${sha}`;
}

function buildVersionPlugin() {
  return {
    name: "goodmeow-build-version",
    transformIndexHtml(html: string) {
      return html.replace(/<meta([^>]*name=["']x-build["'][^>]*)>/i, (tag) => {
        if (tag.includes("content=")) {
          return tag.replace(
            /content=["'][^"']*["']/i,
            `content="${getBuildVersion()}"`,
          );
        }

        return tag.replace(/\/?>$/, ` content="${getBuildVersion()}" />`);
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tsconfigPaths(), buildVersionPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        stream: fileURLToPath(new URL("./stream.html", import.meta.url)),
        privacy: fileURLToPath(new URL("./privacy.html", import.meta.url)),
      },
    },
  },
});
