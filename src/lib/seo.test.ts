import { describe, expect, it, vi } from "vitest";

import { applyPageMeta } from "@/lib/seo";

function createFakeDocument() {
  const nodes = new Map<string, { attributes: Record<string, string> }>();
  const fakeElement = (selector: string) => {
    let node = nodes.get(selector);

    if (!node) {
      node = { attributes: {} };
      nodes.set(selector, node);
    }

    return {
      setAttribute(attribute: string, value: string) {
        node.attributes[attribute] = value;
      },
    };
  };

  return {
    document: {
      title: "",
      querySelector: (selector: string) => fakeElement(selector),
    },
    nodes,
  };
}

describe("applyPageMeta", () => {
  it("updates title, description, canonical, and social tags", () => {
    const { document, nodes } = createFakeDocument();

    vi.stubGlobal("document", document);

    applyPageMeta({
      title: "Privacy Policy | goodmeow.my.id",
      description: "Privacy policy copy",
      path: "/privacy",
    });

    expect(document.title).toBe("Privacy Policy | goodmeow.my.id");
    expect(nodes.get('meta[name="description"]')?.attributes.content).toBe(
      "Privacy policy copy",
    );
    expect(nodes.get('link[rel="canonical"]')?.attributes.href).toBe(
      "https://www.goodmeow.my.id/privacy",
    );
    expect(nodes.get('meta[property="og:url"]')?.attributes.content).toBe(
      "https://www.goodmeow.my.id/privacy",
    );
    expect(nodes.get('meta[name="twitter:title"]')?.attributes.content).toBe(
      "Privacy Policy | goodmeow.my.id",
    );

    vi.unstubAllGlobals();
  });
});
