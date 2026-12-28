const SECURITY_HEADERS = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://secure.gravatar.com; connect-src 'self' https://blog.goodmeow.my.id https://cloudflareinsights.com https://static.cloudflareinsights.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
};

const BOT_UA =
  /bot|crawl|spider|slurp|headless|python|curl|wget|go-http|okhttp|libwww|scan|fetcher|preview|facebookexternalhit|bytespider|claudebot/i;
const SCANNER_PATH =
  /\.(git|svn|hg|env|php|asp|aspx)|wp-|\.well-known|cgi-bin|actuator|vendor\/|config|backup/i;
const METRICS_SOURCE = "www.goodmeow.my.id Cloudflare Worker requests";
const RETENTION_DAYS = 90;

function finish(response, url, extraHeaders = {}) {
  const headers = new Headers(response.headers);

  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(name, value);
  }
  for (const [name, value] of Object.entries(extraHeaders)) {
    headers.set(name, value);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function redirect(request, url) {
  return Response.redirect(new URL(url, request.url), 301);
}

function utcDate(offsetDays = 0) {
  return new Date(Date.now() + offsetDays * 86400000)
    .toISOString()
    .slice(0, 10);
}

function classify(request, pathname) {
  const userAgent = request.headers.get("user-agent") ?? "";

  return BOT_UA.test(userAgent) || SCANNER_PATH.test(pathname)
    ? "bot"
    : "human";
}

async function recordRequest(env, request, url) {
  if (
    !env.DB ||
    url.pathname === "/visitor-metrics.json" ||
    url.pathname.startsWith("/cdn-cgi/")
  ) {
    return;
  }

  const isBot = classify(request, url.pathname) === "bot";

  try {
    await env.DB.prepare(
      `INSERT INTO daily_requests (date, human, bot)
       VALUES (?1, ?2, ?3)
       ON CONFLICT(date) DO UPDATE SET
         human = human + excluded.human,
         bot = bot + excluded.bot`,
    )
      .bind(utcDate(), isBot ? 0 : 1, isBot ? 1 : 0)
      .run();
  } catch {
    // Counting must never break page delivery.
  }
}

async function metricsResponse(env, request, url) {
  try {
    const { results } = await env.DB.prepare(
      "SELECT date, human, bot FROM daily_requests ORDER BY date DESC LIMIT 90",
    ).all();

    if (Array.isArray(results) && results.length > 0) {
      const days = results
        .map((row) => ({
          date: String(row.date),
          human: Number(row.human) || 0,
          bot: Number(row.bot) || 0,
          humanIps: 0,
          botIps: 0,
        }))
        .sort((a, b) => a.date.localeCompare(b.date));
      const body = JSON.stringify({
        generatedAt: new Date().toISOString(),
        source: METRICS_SOURCE,
        days,
      });

      return finish(
        new Response(body, {
          status: 200,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        }),
        url,
        { "Cache-Control": "no-store" },
      );
    }
  } catch {
    // Fall back to the deployed snapshot if D1 is unavailable.
  }

  const response = await env.ASSETS.fetch(request);

  return finish(response, url, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.hostname === "goodmeow.my.id") {
      return redirect(
        request,
        `https://www.goodmeow.my.id${url.pathname}${url.search}`,
      );
    }

    if (ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(recordRequest(env, request, url));
    }

    if (url.pathname === "/index.html") {
      return redirect(request, `/${url.search}`);
    }
    if (url.pathname === "/stream/" || url.pathname === "/stream.html") {
      return redirect(request, `/stream${url.search}`);
    }
    if (url.pathname === "/privacy/" || url.pathname === "/privacy.html") {
      return redirect(request, `/privacy${url.search}`);
    }

    if (url.pathname === "/visitor-metrics.json") {
      return metricsResponse(env, request, url);
    }

    let assetPath = url.pathname;

    if (assetPath === "/") assetPath = "/index.html";
    if (assetPath === "/stream") assetPath = "/stream.html";
    if (assetPath === "/privacy") assetPath = "/privacy.html";

    const assetResponse = await env.ASSETS.fetch(
      new Request(new URL(assetPath, url), request),
    );

    if (assetResponse.status === 200) {
      const isAsset = url.pathname.startsWith("/assets/");

      return finish(assetResponse, url, {
        "Cache-Control": isAsset
          ? "public, max-age=604800, immutable"
          : "no-store",
      });
    }

    if (url.pathname.startsWith("/assets/")) {
      return finish(assetResponse, url);
    }

    const shell = await env.ASSETS.fetch(
      new Request(new URL("/index.html", url), request),
    );

    return finish(
      new Response(shell.body, {
        status: 404,
        statusText: "Not Found",
        headers: shell.headers,
      }),
      url,
      { "Cache-Control": "no-store" },
    );
  },

  async scheduled(_event, env, ctx) {
    if (!env.DB) return;

    ctx.waitUntil(
      env.DB.prepare("DELETE FROM daily_requests WHERE date < ?1")
        .bind(utcDate(-RETENTION_DAYS))
        .run()
        .catch(() => {}),
    );
  },
};
