# Juwain Haque — Creative Archive

A hand-authored static site: no framework, no build step, no bundler. Every page ships as
plain HTML, one stylesheet and a handful of small ES5 scripts, so GitHub Pages serves it
exactly as it is.

Live: <https://juwainhq.github.io/portfolio/>

```
index.html            Home — hero, about, timeline, work, services, process, contact
work.html             The archive (filterable index of every published project)
work/project-0N.html  Case studies, one static shell each
work/case.html        Fallback shell for any new slug (?p=slug)
archive.html          The Variant Archive (hidden room, noindex)
404.html              Self-contained "wrong timeline" page
admin.html            Studio admin (drafts, publishing, uploads, inbox)
admin/login.html      Admin sign-in
assets/css/site.css   The entire design system
assets/js/boot.js     Pre-paint theme bootstrap
assets/js/data.js     Content model, defaults, Supabase loader, helpers
assets/js/site.js     Chrome, sections, interactions, easter eggs
assets/js/case.js     Case-study renderer
assets/js/secret.js   Variant-room renderer
assets/js/preview.js  Legacy preview redirect
assets/img/, images/  Brand marks, icons, social card, photographs
dev-server.py         Local static server that behaves like GitHub Pages
```

## How content works

The site is static, so content is read at runtime from a single public row:
`site_config.config` in Supabase (project `pqzjbvtkubgvaytofjop`). Loading order:

1. **Preview payload** — `localStorage["site-config-preview"]`, only when the URL has `?preview=1`
2. **Published config** — the Supabase row (public read; only the owner can write)
3. **Defaults** — the snapshot in `assets/js/data.js`, so the site never renders empty

The Supabase key in `data.js` is a *publishable* key: it is meant to be public. Every write is
gated by row level security, so the key cannot publish, delete or read private data.

`normalize()` in `data.js` repairs shape, types and missing keys before anything is rendered,
so a half-filled config degrades gracefully instead of breaking a section.

## Editing content

Open `/admin.html`, sign in with the owner account, edit, then **Preview** and **Publish**.
The admin writes the same JSON the site reads, which is why a preview looks exactly like the
published page.

- **Tabs** cover identity, theme, hero, about, journey, beyond, availability, stats, services,
  work, contact, categories, messages, photos, videos, watchlist, repos, Instagram, marquee,
  nav, socials, sections, footer.
- **Work** rows carry the project fields used by the archive *and* the case-study pages:
  slug, number, title, client, year, category, description, image, gallery, services, tools,
  problem, idea, process, result, lessons, plus the flags `featured`, `highlight`, `hidden`
  and `fit`.
- **Categories** drive the filters on `work.html`; any category used by a project appears
  automatically even if it is not listed.
- **Messages** is the contact inbox (`contact_messages`, owner-only reads).
- **Sections** controls which home sections render and in what order they are labelled.
- Uploads go to the public `project-images` bucket (jpeg/jpg/png/webp, 10 MB cap). The admin
  compresses images before upload and keeps the originals on disk only if you ask for it.
- Drafts live in `localStorage` (`admin-draft`); the session lives in `sessionStorage`.

Nothing in the admin is trusted by the database: publishing requires an authenticated session
for `juwain.me@gmail.com`, enforced by RLS, not by the UI.

## Local development

```bash
python3 dev-server.py 8080     # http://localhost:8080/
```

The server maps `/portfolio/…` onto the repo root and resolves extensionless routes, so
absolute URLs from GitHub Pages behave the same locally. There is no watcher: edit files and
refresh. `?preview=1` reads the admin preview payload.

Useful checks before committing:

```bash
for f in assets/js/*.js; do node --check "$f"; done
```

## Theme and interaction model

- `archive` — night archive (default), `atrium` — day gallery, `variant` — the hidden room.
- Theme is applied by `boot.js` before first paint from `localStorage["archive-theme"]`, so
  there is no flash. `data-theme` on `<html>` drives every colour in `site.css`.
- `prefers-reduced-motion: reduce` disables particles, counters, reveals, magnetic buttons,
  the custom cursor and smooth scrolling.
- Everything that animates uses `IntersectionObserver`, one `requestAnimationFrame`-throttled
  scroll listener, or CSS transitions — no scroll-jacking, no layout thrash.

### Easter eggs

| Trigger | Result |
| --- | --- |
| Logo clicked five times | Secret archive modal |
| Konami code, or `loki` typed | Variant theme unlocked |
| Footer sigil (bottom right) | Branch room — `404.html` |
| `archive.html` | The Variant Archive |

Eggs are additive: no navigation depends on discovering them.

## Deployment

GitHub Pages is configured to publish **`arena/835a1924-portfolio`** at `/` (`.nojekyll` is
present, so there is no Jekyll pass). `main` holds an unrelated Next.js source tree with no
shared history, so it is neither the deployment source nor mergeable without an
`--allow-unrelated-histories` merge.

1. Open a PR from the working branch into `arena/835a1924-portfolio` and merge it.
2. Pages rebuilds automatically — confirm with
   `gh api repos/juwainhq/portfolio/pages/builds/latest` (it reports the commit it built).
3. The HTML is cached briefly; hard-refresh once after a deploy.

**Manual configuration that lives outside this repo**

- Supabase → Authentication → URL configuration: `site_url` is
  `https://juwainhq.github.io/portfolio/` and the redirect allow-list contains that origin.
  Needed for password-reset links to come back to the site.
- Supabase → Authentication: email signups are disabled; the owner account must already exist.
- The contact form writes to `contact_messages`; the Google Apps Script web app is an optional
  best-effort email notification and is not required for a message to be stored.
- If a custom domain is added later, update the `canonical`, `og:url` and `sitemap.xml` URLs.

## Accessibility and performance notes

- Skip link, visible focus rings, `aria-expanded`/`aria-controls` on the menu, labelled
  sections, `aria-hidden` on decorative art, and a `noscript` fallback on every page.
- Fonts are self-hosted `woff2` with `font-display: swap`; the hero font is preloaded.
- Images are WebP, sized, and lazy-loaded below the fold.
- No third-party scripts. The only cross-origin calls are Supabase reads and the optional
  Apps Script notification.

## License

Content, photographs and project work © Juwain Haque. Code is free to read and learn from;
please don't republish the content as your own.
