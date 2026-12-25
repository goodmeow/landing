const SITE_URL = "https://www.goodmeow.my.id";

export interface PageMeta {
  title: string;
  description: string;
  path: string;
}

export function applyPageMeta({ description, path, title }: PageMeta): void {
  if (typeof document === "undefined") {
    return;
  }

  const url = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;

  document.title = title;

  const values: Array<[string, "content" | "href", string]> = [
    ['meta[name="description"]', "content", description],
    ['link[rel="canonical"]', "href", url],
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
