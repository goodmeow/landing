import { describe, expect, it } from "vitest";

import { parseBuildVersion } from "@/hooks/use-build-info";

describe("parseBuildVersion", () => {
  it("builds a GitHub commit link for valid hex SHAs", () => {
    expect(parseBuildVersion("2026.12.25+3bc6911")).toEqual({
      version: "2026.12.25+3bc6911",
      commitInfo: {
        sha: "3bc6911",
        url: "https://github.com/goodmeow/landing/commit/3bc6911",
      },
    });
  });

  it("omits commitInfo for unknown or non-hex build suffixes", () => {
    expect(parseBuildVersion("dev+unknown")).toEqual({
      version: "dev+unknown",
      commitInfo: null,
    });
    expect(parseBuildVersion("2026.12.25+unknown")).toEqual({
      version: "2026.12.25+unknown",
      commitInfo: null,
    });
    expect(parseBuildVersion("")).toEqual({
      version: "",
      commitInfo: null,
    });
  });
});
