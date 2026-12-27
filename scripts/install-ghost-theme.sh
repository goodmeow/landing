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

# Match the owner Ghost uses for the rest of the content tree (usually 1000:1001).
THEME_OWNER="${GHOST_THEME_OWNER:-$(stat -c '%u:%g' "$THEMES_ROOT" 2>/dev/null || echo 1000:1001)}"
STAGE="$THEMES_ROOT/.$THEME_NAME.stage.$$"
BACKUP="$THEMES_ROOT/.$THEME_NAME.backup.$$"

cleanup() {
  run_root rm -rf "$STAGE"
  if [[ -e "$BACKUP" ]]; then
    if [[ -e "$THEMES_ROOT/$THEME_NAME" ]]; then
      run_root rm -rf "$BACKUP"
    else
      run_root mv "$BACKUP" "$THEMES_ROOT/$THEME_NAME"
    fi
  fi
}
trap cleanup EXIT

run_root rm -rf "$STAGE" "$BACKUP"
run_root cp -a "$THEME_SOURCE" "$STAGE"
run_root chown -R "$THEME_OWNER" "$STAGE"

if [[ -e "$THEMES_ROOT/$THEME_NAME" ]]; then
  run_root mv "$THEMES_ROOT/$THEME_NAME" "$BACKUP"
fi

if ! run_root mv "$STAGE" "$THEMES_ROOT/$THEME_NAME"; then
  if [[ -e "$BACKUP" ]]; then
    run_root mv "$BACKUP" "$THEMES_ROOT/$THEME_NAME"
  fi
  exit 1
fi

run_root rm -rf "$BACKUP"

if $ACTIVATE; then
  docker exec -i blog_mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" ghost' >/dev/null <<'SQL'
SET @activating = (SELECT COALESCE(MAX(value), '') <> 'folio-editorial' FROM settings WHERE `key` = 'active_theme');
UPDATE settings SET value = 'folio-editorial' WHERE `key` = 'active_theme';
UPDATE settings SET value = '' WHERE @activating AND `key` IN ('heading_font', 'body_font');
UPDATE settings SET value = NULL WHERE @activating AND `key` = 'meta_title';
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
