# Phase 1 portfolio parity and mobile-clearance report

## Scope and branch

- Work branch: `arena/0f232168-portfolio` (base `dd2e880166e682c416602e4fa04a31c4d093c694`).
- No push or source change was made to `main`, `gh-pages`, or the live branch `arena/835a1924-portfolio`.
- The intentional SUBARU g-1 **“ALWAYS THE BEST”** hero poster is preserved. Facts and poster-peel layers remain later-phase scope.
- `src/components/contact.tsx` and Supabase configuration/source were not changed in this follow-up.

## Result

- **Desktop and phone visual/geometry verification: PASS**, with the home hero treated as the approved intentional g-1 exception.
- **Short-phone clearance: PASS** at 320×568 and the other tested phone sizes; no descendant is clipped by the hero and no horizontal overflow was found.
- **Non-hero reference parity: PASS** against the archived `dd2e880` export for work, project-01, and extras viewport captures.
- **Supabase write restrictions: PASS (read-only audit).**
- **Contact delivery: NOT CONFIRMED.** The existing Apps Script URL remains in place, but an owner-approved end-to-end POST/receipt test is still required. No delivery is claimed.

## Hero and export changes

The follow-up source adds five scoped hooks in `src/components/hero.tsx` (`rj-hero`, `rj-hero-center`, `rj-hero-subtitle`, `rj-hero-poster`, and `rj-hero-bottom`) and a short-phone-only rule in `src/styles/redesign.css` for viewports up to 767px wide and 700px high. The rule reduces vertical clearance pressure without changing the desktop composition or the normal 390×844 phone composition.

`npm run ship` completed successfully with 14 routes and synchronized the static export. The root `index.html` and `out/index.html` are identical. The home, work, project-01, and extras routes returned HTTP 200, as did the g-1 image, local font, and final CSS asset checks.

## Settled geometry verification

The probe waited for hero entrance opacity and transforms to finish, then checked every visible hero descendant against the hero bounds. All eight results had `settled=true`, `clipped=0`, and `docWidth=viewport width`.

| Viewport | Hero height (px) | Footer bottom (px) | Document width (px) | Clipped descendants |
|---|---:|---:|---:|---:|
| 1440×900 | 900 | 860 | 1440 | 0 |
| 390×844 | 844 | 812 | 390 | 0 |
| 375×812 | 812 | 780 | 375 | 0 |
| 360×800 | 800 | 768 | 360 | 0 |
| 320×568 | 568 | 552 | 320 | 0 |
| 360×640 | 640 | 624 | 360 | 0 |
| 375×667 | 667 | 651 | 375 | 0 |
| 768×1024 | 1024 | 984 | 768 | 0 |

Machine-readable result: `final-screenshots/geometry_final.json`.

## Visual comparisons

### Archived reference (non-hero sections)

The archived `dd2e880` export was compared with the refreshed current captures at matching viewport dimensions.

| Capture | MAE | Maximum channel difference | Pixels over 10 |
|---|---:|---:|---:|
| Work — desktop | 0.111394 | 3 | 0% |
| Work — phone | 0.122756 | 5 | 0% |
| Project-01 — desktop | 0.381020 | 5 | 0% |
| Project-01 — phone | 0.557154 | 6 | 0% |
| Extras — desktop | 0.438002 | 152* | 0.000309%* |
| Extras — phone | 0.504107 | 111* | 0.000608%* |

\* The only extras differences above 10 were four desktop pixels and eight phone pixels in the dynamic top progress bar. Excluding the top 10 rows, both extras captures have maximum channel difference 6 and **0% pixels over 10**. Details are in `final-screenshots/reference_parity.json`.

The old archived home hero does not contain the intentional g-1 poster, so its raw home-top pixel difference is not used as a failure criterion. The poster was not removed to improve a score.

### Pre-fix regression check

The refreshed captures were also compared with the prior settled captures from the same branch:

- Work, project-01, and extras: **0% pixels over 10** at both desktop and phone sizes.
- Home desktop: differences above 10 are confined to the live Dhaka clock. Excluding the clock/meta band, maximum channel difference is 7 and **0% pixels over 10**.
- Home phone: differences above 10 are confined to the pulsing availability dot. Excluding that dot, maximum channel difference is 8 and **0% pixels over 10**.

Details are in `final-screenshots/pixel_checks.json`.

## Screenshot deliverables

All files are in `final-screenshots/` (and mirrored to the ignored `.arena/final-screenshots/` handoff folder).

| File | Dimensions |
|---|---|
| `final_home_top_desktop.png` | 1440×900 |
| `final_home_top_phone.png` | 780×1688 (390×844 CSS viewport, DSF 2) |
| `final_home_top_short_phone.png` | 640×1136 (320×568 CSS viewport, DSF 2; supplemental clearance evidence) |
| `final_home-extras_desktop.png` | 1440×900 |
| `final_home-extras_phone.png` | 780×1688 |
| `final_work_top_desktop.png` | 1440×900 |
| `final_work_top_phone.png` | 780×1688 |
| `final_project01_top_desktop.png` | 1440×900 |
| `final_project01_top_phone.png` | 780×1688 |
| `final_home_full_desktop.png` | 1440×15687 |

The required desktop and phone evidence consists of viewport captures; no tiled full-phone capture is used as parity evidence. The full-desktop overview was captured with Chromium’s `--disable-gpu` flag because the software renderer’s ordinary full-page path repeated content near an 8192px tile boundary. The resulting full-desktop image was inspected and contains one hero and all page sections.

## Interaction checks

Theme switching passed at desktop and phone sizes, and the mobile menu opened and closed with body scroll locked while open. The interaction run covered 1440×900, 390×844, 375×812, and 360×800 and finished with `interaction errors=0`.

## Supabase read-only audit

Project: `pqzjbvtkubgvaytofjop` (`ACTIVE_HEALTHY`). No database or storage writes were performed.

The `storage.objects` policies for `project-images` remain:

- Public `SELECT`: `bucket_id = 'project-images'`.
- Authenticated `INSERT`: `with_check` requires `bucket_id = 'project-images'` and `auth.email() = 'juwain.me@gmail.com'`.
- Authenticated `UPDATE`: both `qual` and `with_check` require the same bucket and email.
- Authenticated `DELETE`: `qual` requires the same bucket and email.

Auth configuration remains: signup disabled, `site_url=http://localhost:3000`, mailer autoconfirm enabled, external phone auth disabled, and JWT expiry 3600 seconds.

## Contact delivery — owner action required

The form remains on the existing Apps Script `/exec` URL. The source attempts to use a same-origin `rj_contact` result as a receipt and shows an error/mail fallback when confirmation is not received; no blind-success path was added.

However, the deployed Apps Script source and redeployment were not available in this environment. Previous GET checks returned only health JSON, and no approved POST plus owner receipt was obtained. Therefore **email delivery is not confirmed**. The owner/Google action remains to verify or update/redeploy the Apps Script and perform an approved end-to-end delivery test.

## Later-phase scope

No facts cleanup or poster-peel layer implementation was included in this Phase 1 follow-up.
