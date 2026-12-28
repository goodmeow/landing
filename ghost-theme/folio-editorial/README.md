# folio-editorial

Custom Ghost theme for **goodmeow.my.id Notebook** (`blog.goodmeow.my.id`). It
renders Ghost's Handlebars templates with the Folio editorial system from the
landing site: seven runtime themes, Geist / Geist Mono, `0px` corners, `1px`
hairlines, spined two-page spreads, and a ledger-style writing index.

## Structure

- `default.hbs`, `index.hbs`, `post.hbs`, `page.hbs`, `tag.hbs`, `author.hbs`, `error.hbs`
- `partials/`: `post-row.hbs`, `pagination.hbs`, `theme-panel.hbs`, `footer.hbs`
- `assets/css/tokens.css`: exact copy of `@goodmeow-prj/folio-ui-prj` v0.1.5 tokens
- `assets/css/screen.css`: `fe-*` theme layer, token-only colors, responsive rules, Ghost card/prose styles
- `assets/js/folio-theme.js`: theme radio sync + persistence, native `<dialog>` panel, scroll progress, Ghost announcement-bar offset

Theme choices use the same `localStorage["folio-theme"]` key and zero-FOUC init
script as the landing site. Ghost's legacy custom-font settings are cleared so
the blog stays on Geist; Ghost's announcement bar, if enabled, is styled with
the active Folio band color and pushes the fixed masthead down until it scrolls
away.

Ghost keeps its admin, content, RSS, sitemap, SEO helpers, and backup flow; the
theme only supplies templates and static assets.

## Validate

From the landing repo root:

```bash
make blog-theme-check
# or: npx --yes gscan ghost-theme/folio-editorial
npm test -- src/lib/ghost-theme.test.ts
```

The Vitest suite enforces token file parity with the vendored package, the exact
landing zero-FOUC init script, required templates/partials, all seven theme ids,
and token-pure `screen.css`.

## Install / update

From the landing repo root:

```bash
make blog-theme-deploy
```

This runs GScan, copies `ghost-theme/folio-editorial` into the host Ghost themes
directory (`/home/ubuntu/blog_data/blog_content/themes/folio-editorial` by
default), sets Ghost's `active_theme` to `folio-editorial`, restarts
`blog_ghost`, and waits for it to answer. `GHOST_THEMES_DIR` overrides the
destination directory.

On first activation (`--activate` when the active theme is not already
`folio-editorial`), the script also clears Ghost's legacy `heading_font` /
`body_font` settings (the old journal theme's Libre Baskerville / Fira Mono) and
the stale `meta_title` so the home `<title>` uses the current site title. Later
deploys leave `meta_title` alone, so a custom SEO title set in Ghost Admin is
preserved. Rollback to `journal` does not restore the cleared settings.

Manual install without activation:

```bash
./scripts/install-ghost-theme.sh
```

Then activate through Ghost Admin → Settings → Design → Themes, or set
`active_theme` to `folio-editorial` and restart `blog_ghost`.

## Rollback

Ghost's built-in `journal` theme remains installed. Switch back in Ghost Admin
→ Design, or run:

```bash
docker exec -i blog_mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" ghost' <<'SQL'
UPDATE settings SET value = 'journal' WHERE `key` = 'active_theme';
SQL
docker restart blog_ghost
```
