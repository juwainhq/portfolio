# Security notes

This site is a static GitHub Pages deployment with a Supabase backend used only for content
storage, image uploads and the contact inbox. There is no server we control at runtime.

Last reviewed: 2026-12-29.

## What is public by design

- `https://pqzjbvtkubgvaytofjop.supabase.co` and the `sb_publishable_…` key embedded in
  `assets/js/data.js` and `admin.html`. Publishable keys are meant to ship in browsers; they
  grant nothing beyond the RLS policies below.
- `site_config.config` — the published content (copy, project metadata, links).
- `project-images` and `project-videos` bucket objects — the artwork shown on the site.
- The Google Apps Script web-app URL — a write-only mail relay with no credentials in it.

## Access control (verified against the live database)

| Object | anon | authenticated owner (`juwain.me@gmail.com`) |
| --- | --- | --- |
| `site_config` | SELECT | SELECT, INSERT, UPDATE (no DELETE) |
| `contact_messages` | INSERT only, `website = ''` | SELECT |
| `sessions` | none | none (RLS deny-all) |
| `storage.objects` (project-images, project-videos) | read via public URL | insert/update/delete on own objects |

Publishing is therefore an RLS decision, not a UI decision. A forged `localStorage` payload can
only change what *that browser* renders; it cannot reach the shared row.

## Hardening applied in this pass

1. **Contact abuse limits.** `contact_messages` now has CHECK constraints for name (1–120),
   email length and shape, message (1–5000) and `website = ''`, plus a `BEFORE INSERT` trigger
   that rejects a fourth message from the same address within 30 minutes. Inputs are trimmed
   and emails lower-cased server-side, so the inbox is always clean. The form surfaces the
   rate-limit message instead of a generic failure.
2. **Auth URL configuration.** Supabase `site_url` was still `http://localhost:3000`; it now
   points at the GitHub Pages origin and the redirect allow-list contains it, so reset links
   work. Signups remain disabled, phone auth off, refresh-token rotation on. *Still manual:*
   raise the minimum password length (currently 6) in Authentication → Providers → Email.
3. **Rendering safety.** Every DB string is escaped (`esc`) before it reaches `innerHTML`;
   URLs pass through `assetUrl()`; the case-study renderer only emits the fields that exist.
   `normalize()` rebuilds the config into known shapes, so unexpected types cannot be used as
   markup or as script URLs.
4. **CSP.** Every page ships a `Content-Security-Policy` meta tag restricted to `'self'`,
   Supabase, `image.tmdb.org`/`s4.anilist.co` (watchlist posters) and `script.google.com`
   (the optional mail relay). No inline scripts on public pages.
5. **Secrets.** No secret keys, service-role keys, passwords or tokens exist in the repo or in
   the built pages. The admin stores only a Supabase user access token in `sessionStorage`.

## Known residual risks

- **Client-side admin gate.** `admin.html` redirects to the login page when there is no
  session, but the file itself is public. It contains no secrets, and every write is refused
  without an authenticated owner session. Treat the redirect as UX, not as security.
- **Public write surface.** Anyone can insert a contact message (that is the point of a contact
  form). Limits above bound the damage: no reads, no updates, no deletes, size- and
  rate-limited.
- **Email notification is best effort.** The Apps Script relay is called after the row is
  stored; if Google blocks it, the message is still in the admin inbox.
- **Publishable key exposure is expected,** but it should still be rotated if the project is
  ever repurposed.

## If something looks wrong

1. Supabase → Authentication → Users: confirm only the owner account exists.
2. Supabase → Logs → API/Postgres: look for unexpected `UPDATE site_config` or bulk
   `INSERT contact_messages` traffic.
3. Rotate the publishable key (Project Settings → API) and update `data.js` + `admin.html` if
   abuse is confirmed — note that rotating it does not change what an attacker could do, only
   invalidates the old value.
