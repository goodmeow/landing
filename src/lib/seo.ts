const SITE_URL = "https://www.goodmeow.my.id";
const DEFAULT_ROBOTS = "index, follow, max-image-preview:large";

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  robots?: string;
}

export function applyPageMeta({
  description,
  path,
  robots = DEFAULT_ROBOTS,
  title,
}: PageMeta): void {
  if (typeof document === "undefined") {
    return;
  }

  const url = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;

  document.title = title;

  const values: Array<[string, "content" | "href", string]> = [
    ['meta[name="description"]', "content", description],
    ['meta[name="robots"]', "content", robots],
    ['link[rel="canonical"]', "href", url],
    ['link[rel="alternate"][hreflang="en"]', "href", url],
    ['link[rel="alternate"][hreflang="x-default"]', "href", url],
    ['meta[property="og:title"]', "content", title],
    ['meta[property="og:description"]', "content", description],
    ['meta[property="og:url"]', "content", url],
    ['meta[name="twitter:title"]', "content", title],
    ['meta[name="twitter:description"]', "content", description],
  ];

  for (const [selector, attribute, value] of values) {
    document.querySelector(selector)?.setAttribute(attribute, value);
  }
}
