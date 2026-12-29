# Portfolio security and stability audit

**Audit date:** 2026-12-29

**Repository:** `juwainhq/portfolio`

**Active branch:** `arena/77a8161a-portfolio` (static export)
**Reference source:** `main` (Next.js source)

This is a point-in-time audit, not evidence of a breach. “Confirmed” below means the issue was observed in the current repository or in Supabase metadata. “Risk” means a hardening gap or configuration concern that still needs a decision or a live test.

## Confirmed findings and actions

### 1. Contact confirmation could be false

- **Evidence:** the exported React contact handler submitted to a hidden iframe and displayed `contactSuccessMessage` after a fixed 1.5-second timer. It did not inspect the response.
- **Impact:** a visitor could be told that a message was sent even when delivery failed. This was a functionality bug, not evidence of a security breach.
- **Action taken:** added `scripts/contact.js`, which intercepts the form before the generated React handler. It inserts into a private Supabase `contact_messages` table and shows success only after a successful HTTP response. Failures produce an honest error. The form also has a honeypot and field limits.
- **Database action:** migration `portfolio_phase1_security` is recorded as version `20261229110238`. Verified reads show `public.contact_messages` with RLS enabled, public/anonymous INSERT with `website = ''`, and owner-only SELECT. The `contact_messages_rate_limit` trigger calls `public.enforce_contact_rate_limit()`.
- **Remaining verification:** a real browser submission and an authenticated owner read still need to be tested before deployment. No real contact row was created during this audit.

### 2. Video uploads targeted the image-only bucket

- **Evidence:** both video upload paths in `admin.html` called the `project-images` bucket. That bucket had a 10 MB limit and allowed only JPEG/JPG/PNG/WebP, while the admin UI advertised MP4/WebM up to 50 MB.
- **Action taken:** verified the separate public `project-videos` bucket with a 52,428,800-byte (50 MiB) limit and MP4/WebM/QuickTime MIME allowlist. Both admin video paths use it. The `project-images` bucket remains limited to 10 MiB and JPEG/JPG/PNG/WebP; admin image uploads are compressed to WebP before storage.
- **Access control:** the new bucket has owner-only INSERT/UPDATE/DELETE policies and public read access for published portfolio media. Private media should not be placed in either public bucket.
- **Remaining verification:** test an authenticated video upload after deployment.

### 3. Archived dependency tree has known advisories

- **Evidence:** `pnpm audit` against the `main` branch manifest and lockfile reported 92 advisories: 5 critical, 41 high, 35 moderate, and 11 low. The pinned direct packages include `next@14.2.13` and `zod@3.25.28`; many transitive build-tool advisories were also reported.
- **Scope:** this audit applies to the archived Next.js source on `main`. The active branch contains a static export and no `package.json`; it does not prove that every advisory is reachable in the static site.
- **Action required before reusing the Next source:** upgrade Next.js, Zod, and the build toolchain, regenerate the lockfile, and rerun `pnpm audit`. Do not deploy the old source as a remediation shortcut. The static redesign should not ship the obsolete `_next` runtime after its replacement is verified.

### 4. Duplicate heavy animation assets

- **Evidence:** `work-4.gif` and `work-6.gif` are byte-for-byte identical (same SHA-256) and each is 2,301,751 bytes. No non-build reference to either GIF was found.
- **Action:** the duplicate root GIFs are removed in the working tree; project artwork is preserved through optimized still/WebP/AVIF assets and local fallbacks.

### 5. Internal routing check

- A current static resolution check covered 12 exported HTML pages and 449 local `href`, `src`, `srcset`, fallback, poster, and lightbox references. After accounting for the `/portfolio` base path, **0 missing local targets and 0 missing anchors** were found. All 22 local JSON asset references and every project fallback/gallery path also exist.
- External media availability and GitHub Pages deployment still need live verification. Supabase storage metadata confirms the seven published project image objects exist; direct image delivery was not verified from this sandbox.

## Supabase authentication and RLS findings

### Confirmed controls

- `public.site_config` has RLS enabled. Public read is limited to the published configuration; INSERT and UPDATE policies require the owner email. The configuration row contains seven projects and the expected redesign configuration.
- `storage.objects` has RLS enabled. The image bucket has public read for published media and owner-only write policies.
- The new contact table and video bucket follow the same owner-only write model.
- The browser code uses a **publishable** Supabase key. That key is intended for client-side use and is not a service-role credential. No service-role key or private key was found in tracked source. Supabase’s own client library contains the string `sb_secret_` when validating key formats; that is not an exposed credential.
- Public signup is disabled in the Supabase auth configuration.

### Risks / manual hardening decisions

- Supabase Auth currently has a six-character minimum password length and CAPTCHA disabled. Consider a stronger password policy, CAPTCHA, and MFA for the owner account in the Supabase dashboard. These are hardening recommendations, not proof of compromise.
- The auth site URL is `http://localhost:3000` and the redirect allowlist is empty. Set the production site URL and any required redirect URIs manually if magic links, OAuth, or email redirects are used. Password sign-in does not require a redirect.
- Admin access tokens are kept in `sessionStorage` by the standalone admin. This is a same-origin XSS risk if unsafe markup is ever introduced. Keep admin rendering escaped and consider an HttpOnly-cookie architecture if a server becomes available.
- Public buckets intentionally make published images and videos publicly retrievable. Use a private bucket and signed URLs for anything non-public.
- The contact trigger rate-limits by email, not IP. Honeypots and validation reduce basic abuse but do not replace IP-based rate limiting or a CAPTCHA/Turnstile at an edge function. Add that layer if spam becomes a problem; no CAPTCHA keys are stored in this repository.
- The archived `src/app/api/contact/route.ts` logs message contents and accepts a recipient from the request body. It is not available on GitHub Pages and should not be restored unchanged; use validated server-side delivery rather than logging message bodies.

## Deployment configuration requiring manual attention

- GitHub Pages currently reports its source as branch `arena/835a1924-portfolio`, path `/`, while this session is working on `arena/77a8161a-portfolio`. The workflow on `main` builds the Next.js app and publishes `./out` to `gh-pages`; it does not build this branch's dependency-free static generator. Confirm the intended publishing branch/workflow before deployment.
- Admin **Publish** writes the Supabase configuration only. It does not rewrite generated HTML or deploy GitHub Pages. Rebuild with `python3 scripts/generate_static.py`, deploy the static export, and then verify `/portfolio/` clean routes, `404.html`, admin login, and asset paths. The admin success message now states this distinction.
- No production deployment or real contact/upload write was performed during this audit. No private credentials or service-role keys should be added to GitHub Actions, HTML, JavaScript, or environment files committed to the repository.

## Verification completed and still open

- [x] Python generator and JavaScript syntax checks pass.
- [x] jsdom smoke tests pass for homepage interactions, themes, filtering, mobile menu, archive tabs, lightbox, secret dialog, mocked contact validation/delivery, static case studies, and dynamic slugs.
- [x] Mocked admin tests pass for project editing/publish and signed-out login.
- [x] Mocked Supabase refresh tests pass for navigation, metadata, stats, project cards, themes, and nested section visibility.
- [x] Current local link/asset audit passes: 12 pages, 449 references, 0 missing targets, 0 missing anchors.
- [ ] Submit a real contact message and confirm the owner can read it in a protected admin view.
- [ ] Upload a small MP4/WebM as the owner and confirm the public video URL works.
- [ ] Test owner login, unauthorized write rejection, and token refresh/expiry against Supabase (only mocked login is covered here).
- [ ] Decide whether to retain the archived Next source; if retained, complete the dependency upgrade and audit again.
- [ ] Resolve the Pages source/workflow mismatch, deploy the verified static export, and verify the final live site and external links.
