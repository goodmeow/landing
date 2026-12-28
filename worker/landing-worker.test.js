import { describe, expect, it } from "vitest";

import worker from "./landing-worker.js";

function makeDb({ rows = [], fail = false } = {}) {
  const calls = [];

  return {
    calls,
    prepare(sql) {
      const statement = {
        args: [],
        bind(...args) {
          this.args = args;

          return this;
        },
        async run() {
          calls.push({ sql, args: this.args });
          if (fail) throw new Error("D1 unavailable");

          return { success: true };
        },
        async all() {
          calls.push({ sql, args: this.args });
          if (fail) throw new Error("D1 unavailable");

          return { results: rows };
        },
      };

      return statement;
    },
  };
}

function makeEnv(options = {}) {
  return {
    DB: makeDb(options),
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

function call(path, { host = "www.goodmeow.my.id", init, env } = {}) {
  const pending = [];
  const context = {
    waitUntil(promise) {
      pending.push(promise);
    },
  };
  const testEnv = env ?? makeEnv();

  return {
    env: testEnv,
    pending,
    response: worker.fetch(
      new Request(`https://${host}${path}`, init),
      testEnv,
      context,
    ),
  };
}

describe("landing Cloudflare Worker", () => {
  it("serves HTML shells, assets, and security headers", async () => {
    const home = await call("/").response;

    expect(home.status).toBe(200);
    expect(home.headers.get("content-type")).toContain("text/html");
    expect(home.headers.get("cache-control")).toBe("no-store");
    expect(home.headers.get("content-security-policy")).toContain(
      "connect-src 'self' https://blog.goodmeow.my.id",
    );
    expect(home.headers.get("strict-transport-security")).toContain(
      "max-age=31536000",
    );

    const stream = await call("/stream").response;
    const privacy = await call("/privacy").response;

    expect(await stream.text()).toContain("/stream.html");
    expect(await privacy.text()).toContain("/privacy.html");

    const asset = await call("/assets/app.js").response;

    expect(asset.status).toBe(200);
    expect(asset.headers.get("cache-control")).toBe(
      "public, max-age=604800, immutable",
    );
  });

  it("redirects canonical paths and apex to www", async () => {
    const index = await call("/index.html?x=1").response;
    const trailingStream = await call("/stream/").response;
    const htmlStream = await call("/stream.html").response;
    const trailingPrivacy = await call("/privacy/").response;
    const apex = await call("/post?q=1", { host: "goodmeow.my.id" }).response;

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
    const missing = await call("/no-such-page").response;

    expect(missing.status).toBe(404);
    expect(await missing.text()).toContain("/index.html");

    const metricsCall = call("/visitor-metrics.json", {
      env: makeEnv({
        rows: [{ date: "2026-12-27", human: 5, bot: 2 }],
      }),
    });
    const metrics = await metricsCall.response;

    expect(metrics.status).toBe(200);
    expect(metrics.headers.get("cache-control")).toBe("no-store");
    expect(metrics.headers.get("content-type")).toContain("application/json");
    expect(await metrics.json()).toMatchObject({
      source: "www.goodmeow.my.id Cloudflare Worker requests",
      days: [{ date: "2026-12-27", human: 5, bot: 2 }],
    });
    await Promise.all(metricsCall.pending);
    expect(metricsCall.env.DB.calls).toHaveLength(1);
  });

  it("records human and bot requests without storing IP addresses", async () => {
    const human = call("/", {
      init: { headers: { "user-agent": "Mozilla/5.0 Firefox/130" } },
    });

    await human.response;
    await Promise.all(human.pending);

    expect(human.env.DB.calls[0].args.slice(1)).toEqual([1, 0]);

    const bot = call("/wp-login.php", {
      init: { headers: { "user-agent": "Mozilla/5.0" } },
    });

    await bot.response;
    await Promise.all(bot.pending);

    expect(bot.env.DB.calls[0].args.slice(1)).toEqual([0, 1]);

    const crawler = call("/", {
      init: { headers: { "user-agent": "Googlebot/2.1" } },
    });

    await crawler.response;
    await Promise.all(crawler.pending);

    expect(crawler.env.DB.calls[0].args.slice(1)).toEqual([0, 1]);
  });

  it("falls back to the static snapshot when D1 fails", async () => {
    const result = await call("/visitor-metrics.json", {
      env: makeEnv({ fail: true }),
    }).response;

    expect(result.status).toBe(200);
    expect(await result.text()).toContain('"days":[]');
  });

  it("prunes old daily counters on the daily cron", async () => {
    const env = makeEnv();
    const pending = [];

    await worker.scheduled({}, env, {
      waitUntil(promise) {
        pending.push(promise);
      },
    });
    await Promise.all(pending);

    expect(env.DB.calls).toHaveLength(1);
    expect(env.DB.calls[0].sql).toContain("DELETE FROM daily_requests");
  });
});
