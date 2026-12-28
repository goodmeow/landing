const SECURITY_HEADERS = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://secure.gravatar.com; connect-src 'self' https://blog.goodmeow.my.id https://cloudflareinsights.com https://static.cloudflareinsights.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
};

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === "goodmeow.my.id") {
      return redirect(
        request,
        `https://www.goodmeow.my.id${url.pathname}${url.search}`,
      );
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
      const response = await env.ASSETS.fetch(request);

      return finish(response, url, {
        "Cache-Control": "no-store",
        "Content-Type": "application/json; charset=utf-8",
      });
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
};
