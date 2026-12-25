export type CommitInfo = {
  sha: string;
  url: string;
};

const COMMIT_SHA_PATTERN = /^[0-9a-f]{7,40}$/i;

export function parseBuildVersion(version: string): {
  version: string;
  commitInfo: CommitInfo | null;
} {
  const sha = version.split("+")[1]?.trim() ?? "";
  const hasCommitSha = COMMIT_SHA_PATTERN.test(sha);

  return {
    version,
    commitInfo: hasCommitSha
      ? { sha, url: `https://github.com/goodmeow/landing/commit/${sha}` }
      : null,
  };
}

function readBuildInfo(): { version: string; commitInfo: CommitInfo | null } {
  if (typeof document === "undefined") {
    return { version: "", commitInfo: null };
  }

  const version =
    document.querySelector<HTMLMetaElement>('meta[name="x-build"]')?.content ??
    "";

  return parseBuildVersion(version);
}

const BUILD_INFO = readBuildInfo();

export function useBuildInfo() {
  return BUILD_INFO;
}
