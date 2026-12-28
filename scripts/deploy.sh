#!/usr/bin/env bash
# Build the landing page and deploy it to Cloudflare Workers.
set -eu

: "${CLOUDFLARE_API_TOKEN:?set CLOUDFLARE_API_TOKEN}"
: "${CLOUDFLARE_ACCOUNT_ID:?set CLOUDFLARE_ACCOUNT_ID}"

if [[ -n "$(git status --porcelain)" ]]; then
  echo "working tree is not clean; commit or stash first" >&2
  exit 1
fi

npm ci --ignore-scripts
npm run test
./node_modules/.bin/eslint src vite.config.ts --max-warnings=0
npm run build

if [[ -f metrics/visitor-metrics.json ]]; then
  cp metrics/visitor-metrics.json dist/visitor-metrics.json
fi

./node_modules/.bin/wrangler deploy

echo "deployed: $(grep -o 'content="[^"]*" name="x-build"' dist/index.html)"
