import { describe, expect, it } from "vitest";

import worker from "./landing-worker.js";

function makeEnv() {
  return {
    ASSETS: {
      async fetch(request) {
        const path = new URL(request.url).pathname;

        if (
          path === "/index.html" ||
          path === "/stream.html" ||
          path === "/privacy.html"
        ) {
          return new Response(`<html>${path}</html>`, {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8" },
          });
        }
        if (path === "/visitor-metrics.json") {
          return new Response('{"days":[]}', {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        if (path.startsWith("/assets/")) {
          return new Response("asset", {
            status: 200,
            headers: { "content-type": "text/javascript" },
          });
        }

        return new Response("not found", { status: 404 });
      },
    },
  };
}

function call(path, host = "www.goodmeow.my.id") {
  return worker.fetch(
    new Request(`https://${host}${path}`),
    makeEnv(),
  );
}

describe("landing Cloudflare Worker", () => {
  it("serves HTML shells, assets, and security headers", async () => {
    const home = await call("/");

    expect(home.status).toBe(200);
    expect(home.headers.get("content-type")).toContain("text/html");
    expect(home.headers.get("cache-control")).toBe("no-cache");
    expect(home.headers.get("content-security-policy")).toContain(
      "connect-src 'self' https://blog.goodmeow.my.id",
    );
    expect(home.headers.get("strict-transport-security")).toContain(
      "max-age=31536000",
    );

    const stream = await call("/stream");
    const privacy = await call("/privacy");

    expect(await stream.text()).toContain("/stream.html");
    expect(await privacy.text()).toContain("/privacy.html");

    const asset = await call("/assets/app.js");

    expect(asset.status).toBe(200);
    expect(asset.headers.get("cache-control")).toBe(
      "public, max-age=604800, immutable",
    );
  });

  it("redirects canonical paths and apex to www", async () => {
    const index = await call("/index.html?x=1");
    const trailingStream = await call("/stream/");
    const htmlStream = await call("/stream.html");
    const trailingPrivacy = await call("/privacy/");
    const apex = await call("/post?q=1", "goodmeow.my.id");

    expect(index.status).toBe(301);
    expect(index.headers.get("location")).toBe(
      "https://www.goodmeow.my.id/?x=1",
    );
    expect(trailingStream.headers.get("location")).toBe(
      "https://www.goodmeow.my.id/stream",
    );
    expect(htmlStream.headers.get("location")).toBe(
      "https://www.goodmeow.my.id/stream",
    );
    expect(trailingPrivacy.headers.get("location")).toBe(
      "https://www.goodmeow.my.id/privacy",
    );
    expect(apex.status).toBe(301);
    expect(apex.headers.get("location")).toBe(
      "https://www.goodmeow.my.id/post?q=1",
    );
  });

  it("returns the app shell with 404 for unknown paths and serves metrics", async () => {
    const missing = await call("/no-such-page");

    expect(missing.status).toBe(404);
    expect(await missing.text()).toContain("/index.html");

    const metrics = await call("/visitor-metrics.json");

    expect(metrics.status).toBe(200);
    expect(metrics.headers.get("cache-control")).toBe("no-store");
    expect(metrics.headers.get("content-type")).toContain("application/json");
  });
});
