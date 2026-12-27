#!/usr/bin/env bash
# Validate folio-editorial, copy it into Ghost's persistent themes directory, and
# optionally activate it. Run from anywhere inside the landing checkout.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
THEME_NAME="folio-editorial"
THEME_SOURCE="$ROOT/ghost-theme/$THEME_NAME"
THEMES_ROOT="${GHOST_THEMES_DIR:-/home/ubuntu/blog_data/blog_content/themes}"
ACTIVATE=false

if [[ "${1:-}" == "--activate" ]]; then
  ACTIVATE=true
fi

cd "$ROOT"
npx --yes gscan "$THEME_SOURCE"

run_root() {
  if [[ "$(id -u)" -eq 0 ]]; then "$@"; else sudo "$@"; fi
}

run_root rm -rf "$THEMES_ROOT/$THEME_NAME"
run_root cp -a "$THEME_SOURCE" "$THEMES_ROOT/$THEME_NAME"
run_root chown -R 1001:1001 "$THEMES_ROOT/$THEME_NAME"

if $ACTIVATE; then
  docker exec -i blog_mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" ghost' >/dev/null <<'SQL'
UPDATE settings SET value = 'folio-editorial' WHERE `key` = 'active_theme';
SQL
fi

docker restart blog_ghost >/dev/null

READY=false
for _ in $(seq 1 25); do
  if docker exec blog_ghost node -e "require('http').get('http://127.0.0.1:2368/', (r) => process.exit(r.statusCode < 400 ? 0 : 1)).on('error', () => process.exit(1))" >/dev/null 2>&1; then
    READY=true
    break
  fi
  sleep 1
done

if ! $READY; then
  echo "blog_ghost did not become ready" >&2
  exit 1
fi

echo "Installed $THEME_NAME into $THEMES_ROOT and restarted blog_ghost."
if $ACTIVATE; then
  echo "Activated folio-editorial in Ghost settings."
fi
