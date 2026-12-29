#!/usr/bin/env python3
"""Build the dependency-free GitHub Pages portfolio.

Content lives in scripts/site-defaults.json. The browser merges the published
Supabase configuration into the same model; these HTML files are the no-JS and
first-paint fallback. Run after changing the JSON:

    python3 scripts/generate_static.py
"""
from __future__ import annotations

import html
import json
import re
from datetime import date
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "scripts/site-defaults.json").read_text())
BASE = "/portfolio"
SITE = "https://juwainhq.github.io/portfolio"
ORIGIN = "https://juwainhq.github.io"


def esc(value) -> str:
    return html.escape(str(value if value is not None else ""), quote=True)


def safe_url(value) -> str:
    """Allow normal site links while rejecting executable URL schemes."""
    url = str(value or "").strip()
    if not url or url.startswith("//"):
        return "#"
    if re.match(r"^(https?:|mailto:|tel:)", url, re.I):
        return url
    if url.startswith(("/", "#", "./", "../")):
        return url
    if re.match(r"^[a-z][a-z0-9+.-]*:", url, re.I):
        return "#"
    return url


def asset(value) -> str:
    value = str(value or "").replace("\\", "/")
    if value.startswith(("http://", "https://", "data:")):
        return value
    if value.startswith(BASE + "/"):
        return value
    value = value.lstrip("/")
    if value.startswith("work-"):
        value = "images/" + value
    return BASE + "/" + value


def external(url: str) -> bool:
    return url.startswith(("http://", "https://"))


def absolute_asset(value) -> str:
    value = asset(value)
    return value if value.startswith(("http://", "https://")) else ORIGIN + value


def image_mime(value) -> str:
    path = str(value or "").split("?", 1)[0].lower()
    if path.endswith(".png"):
        return "image/png"
    if path.endswith(".webp"):
        return "image/webp"
    if path.endswith(".avif"):
        return "image/avif"
    if path.endswith(".svg"):
        return "image/svg+xml"
    return "image/jpeg"


def link_attrs(url: str) -> str:
    return ' target="_blank" rel="noopener noreferrer"' if external(url) else ""


def section_link(section: str, home: bool = True) -> str:
    return f"#{section}" if home else f"{BASE}/index.html#{section}"


NAV_TARGETS = {
    "rj-stats": "about",
    "rj-journey": "timeline",
    "how-i-work": "process",
    "rj-extras": "archive",
    "instagram": "archive",
    "rj-beyond": "archive",
    "rj-availability": "contact",
}


def nav_url(value, home: bool = True) -> str:
    """Resolve legacy Supabase navigation without breaking Pages routes."""
    url = str(value or "#").strip()
    if url.startswith("#"):
        target = NAV_TARGETS.get(url[1:], url[1:])
        return section_link(target, home)
    if url in ("/work", "/work/", "work", "work/"):
        return BASE + "/work.html"
    if url.startswith(BASE + "/"):
        return url
    if url.startswith("/"):
        return BASE + url
    return safe_url(url)


def navigation_html(home: bool = True) -> str:
    items = [item for item in DATA.get("navLinks", []) if item.get("showInNav", True)]
    if not items:
        items = [
            {"label": "About", "href": "#about", "kind": "section"},
            {"label": "Work", "href": "#work", "kind": "section"},
            {"label": "Services", "href": "#services", "kind": "section"},
            {"label": "Contact", "href": "#contact", "kind": "section"},
        ]
    links = []
    has_archive = False
    for item in items:
        url = nav_url(item.get("href"), home)
        is_archive = item.get("kind") == "page" and url == BASE + "/work.html"
        has_archive = has_archive or is_archive
        class_name = ' class="archive-link"' if is_archive else ""
        arrow = ' <span aria-hidden="true">↗</span>' if is_archive else ""
        links.append(f'<a{class_name} href="{esc(safe_url(url))}">{esc(item.get("label", "Link"))}{arrow}</a>')
    if not has_archive:
        links.append(f'<a class="archive-link" href="{BASE}/work.html">Archive <span aria-hidden="true">↗</span></a>')
    return "".join(links)


def section_state(*ids: str) -> bool:
    matches = [section for section in DATA.get("sections", []) if section.get("id") in ids]
    return all(section.get("visible") is not False for section in matches) if matches else True


def section_off(*ids: str) -> str:
    return "" if section_state(*ids) else ' data-section-off="true"'


def project_href(project: dict) -> str:
    if project.get("href"):
        return safe_url(project["href"])
    slug = str(project.get("slug", ""))
    if re.fullmatch(r"project-0[1-7]", slug):
        return f"{BASE}/work/{slug}.html"
    return f"{BASE}/work/project.html?slug={quote(slug)}"


# Intrinsic dimensions prevent layout shift for the local archive assets.
DIMENSIONS = {
    "images/work-1.jpg": (1440, 1800),
    "images/work-3.jpg": (1440, 1800),
    "images/work-4.jpg": (1350, 1687),
    "images/work-8.jpg": (1080, 1080),
    "images/work-8.webp": (1152, 1440),
    "images/work-8-square.webp": (1080, 1080),
    "images/work-9.webp": (1152, 1440),
    "images/work-10.webp": (1200, 1426),
    "images/work-11.webp": (1200, 1680),
    "images/work-12.webp": (1200, 1200),
    "images/gallery/portrait.webp": (900, 900),
}
VARIANTS = {
    "images/work-1.jpg": ("images/work-1.avif", "images/work-1.webp"),
    "images/work-3.jpg": ("images/work-3.avif", "images/work-3.webp"),
    "images/work-4.jpg": ("images/work-4.avif", "images/work-4.webp"),
    "images/work-8.jpg": ("images/work-8-square.avif", "images/work-8-square.webp"),
    "images/work-8.webp": ("images/work-8.avif", "images/work-8.webp"),
    "images/work-9.webp": ("images/work-9.avif", "images/work-9.webp"),
    "images/work-10.webp": ("images/work-10.avif", "images/work-10.webp"),
    "images/work-11.webp": ("images/work-11.avif", "images/work-11.webp"),
    "images/work-12.webp": ("images/work-12.avif", "images/work-12.webp"),
    "images/gallery/portrait.webp": ("images/gallery/portrait.avif", "images/gallery/portrait.webp"),
}


def normalized_image(value) -> str:
    value = str(value or "").replace("\\", "/")
    if value.startswith(("http://", "https://", "data:")):
        return value
    if value.startswith(BASE + "/"):
        value = value[len(BASE) + 1 :]
    value = value.lstrip("/")
    if value.startswith("work-"):
        value = "images/" + value
    return value


def image(value, alt: str, class_name: str = "", eager: bool = False, fallback=None) -> str:
    """Render responsive local media, or a published image with a local fallback.

    The small inline error listener in head() handles a failed published image
    before deferred scripts run. No inline event handler or remote script is
    needed, and the fallback remains usable when Supabase is unavailable.
    """
    key = normalized_image(value)
    fallback_key = normalized_image(fallback) if fallback else ""
    src = asset(value)
    loading = 'loading="eager" fetchpriority="high"' if eager else 'loading="lazy"'
    dims = DIMENSIONS.get(fallback_key or key)
    size_attrs = f' width="{dims[0]}" height="{dims[1]}"' if dims else ""
    fallback_attrs = ""
    if fallback and fallback_key != key:
        fallback_attrs = f' data-fallback-src="{esc(asset(fallback))}"'
    img = f'<img src="{esc(src)}" alt="{esc(alt)}"{size_attrs}{fallback_attrs} {loading} decoding="async">'
    if key in VARIANTS and not fallback_attrs:
        avif, webp = VARIANTS[key]
        return (
            f'<picture class="{esc(class_name)}">'
            f'<source type="image/avif" srcset="{esc(asset(avif))}">'
            f'<source type="image/webp" srcset="{esc(asset(webp))}">'
            f'{img}</picture>'
        )
    return f'<span class="image-frame {esc(class_name)}">{img}</span>'


def theme_select() -> str:
    options = [
        ("mischief", "God of Mischief"),
        ("timeline", "The Sacred Timeline"),
        ("void", "The Void"),
        ("monochrome", "Original Monochrome"),
    ]
    return (
        '<label class="theme-control"><span class="sr-only">Color theme</span>'
        '<span class="theme-control__dot" aria-hidden="true"></span>'
        '<select data-theme-select aria-label="Color theme">'
        + "".join(f'<option value="{value}">{esc(label)}</option>' for value, label in options)
        + "</select></label>"
    )


def header(home: bool = True) -> str:
    nav = navigation_html(home)
    return f'''
<a class="skip-link" href="#main">Skip to content</a>
<div class="scroll-progress" aria-hidden="true"><span data-scroll-progress></span></div>
<header class="site-header" data-header>
  <nav class="site-nav container" aria-label="Main navigation">
    <a class="brand" href="{BASE}/" data-logo aria-label="Juwain Haque — home"><span class="brand__mark" aria-hidden="true">J</span><span data-site-name>Juwain Haque</span></a>
    <div class="desktop-nav">{nav}</div>
    <div class="nav-actions">{theme_select()}<button class="menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span><span class="sr-only">Open menu</span></button></div>
  </nav>
  <div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
    <nav class="mobile-nav container" aria-label="Mobile navigation">{nav}</nav>
    <div class="mobile-menu__foot">{theme_select()}<span>Dhaka · Working worldwide</span></div>
  </div>
</header>
'''


def footer() -> str:
    return f'''
<footer class="site-footer" data-section="footer"{section_off('footer')}>
  <div class="container footer__top">
    <div><a class="brand brand--footer" href="{BASE}/" data-logo data-footer-business-link><span class="brand__mark" aria-hidden="true">J</span><span data-footer-business-name>Juwain Haque</span></a><p data-footer-tagline>{esc(DATA['footerTagline'])}</p></div>
    <div class="footer__links"><a href="{BASE}/work.html">Project archive</a><a href="{BASE}/admin.html">Admin</a><a data-footer-email href="mailto:{esc(DATA['contactFormRecipient'])}">Email</a></div>
    <div class="footer__timeline"><span class="eyebrow">Timeline detail</span><span data-established>{esc(DATA['established'])}</span><span data-clock>Dhaka · Local time</span><span data-footer-copyright>{esc(DATA['footerCopyright'])}</span></div>
  </div>
  <div class="container footer__bottom"><span data-footer-year>{esc(DATA['footerCopyright'])}</span><span>Made between moments.</span><button class="timeline-symbol" type="button" data-secret-symbol aria-label="Open the secret archive">✦</button></div>
</footer>
<div class="toast" data-toast role="status" aria-live="polite" hidden></div>
<dialog class="secret-dialog" data-secret-dialog aria-labelledby="secret-title"><div class="secret-dialog__inner"><button class="dialog-close" type="button" data-dialog-close aria-label="Close secret archive">×</button><span class="eyebrow">Secret archive / unlocked</span><h2 id="secret-title">You found the other side.</h2><p>This is a small door into the existing photo archive and experiments — no hidden claims, just another way in.</p><div class="secret-dialog__actions"><a class="button button--gold" href="{BASE}/index.html#archive">Open the photo archive</a><button class="button button--ghost" type="button" data-variant-toggle>Enter Variant Mode</button><button class="button button--ghost" type="button" data-cursor-toggle aria-pressed="false">Cursor: off</button></div></div></dialog>
'''


def head(title: str, description: str, canonical: str, body_class: str, noindex: bool = False, social_image=None, social_image_alt: str = "Juwain Haque creative archive") -> str:
    robots = '<meta name="robots" content="noindex">' if noindex else ""
    # This listener is intentionally tiny: it only swaps a declared local
    # fallback if a published image cannot be loaded.
    fallback_listener = '''<script>document.addEventListener('error',function(e){var i=e.target;if(i&&i.tagName==='IMG'&&i.getAttribute('data-fallback-src')){var u=i.getAttribute('data-fallback-src');i.removeAttribute('data-fallback-src');i.src=u;}},true);try{var t=localStorage.getItem('portfolio-theme')||localStorage.getItem('rj-theme');if(['mischief','timeline','void','monochrome'].includes(t))document.documentElement.dataset.theme=t;if(localStorage.getItem('portfolio-variant')==='true'||localStorage.getItem('rj-variant')==='true')document.documentElement.dataset.variant='true';}catch(e){}</script>'''
    published_favicon = asset(DATA.get("favicon") or "favicon.png")
    social_image_url = absolute_asset(social_image or "images/work-1.jpg")
    return f'''<!doctype html>
<html lang="en" data-theme="mischief">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
{robots}
<link rel="canonical" href="{esc(canonical)}">
<link rel="icon" href="{esc(published_favicon)}" type="{image_mime(DATA.get('favicon'))}">
<link rel="icon" href="{BASE}/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{BASE}/favicon.png" type="image/png">
<link rel="icon" href="{BASE}/favicon.ico" sizes="any">
<link rel="preload" href="{BASE}/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{BASE}/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{BASE}/styles/redesign.css">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{esc(canonical)}">
<meta property="og:image" content="{esc(social_image_url)}">
<meta property="og:image:alt" content="{esc(social_image_alt)}">
<meta property="og:site_name" content="Juwain Haque">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(description)}">
<meta name="twitter:image" content="{esc(social_image_url)}">
<meta name="theme-color" content="#F5F5F0">
{fallback_listener}
</head>
<body class="{esc(body_class)}">
'''


def scripts() -> str:
    return f'''<script src="{BASE}/scripts/site-defaults.js" defer></script>
<script src="{BASE}/scripts/site-config.js" defer></script>
<script src="{BASE}/scripts/contact.js" defer></script>
<script src="{BASE}/scripts/redesign.js" defer></script>
</body></html>'''


def project_card(project: dict, index: int, eager: bool = False) -> str:
    title = project.get("title", "Untitled project")
    category = project.get("category", "Creative work")
    gallery = project.get("gallery") or []
    hover = gallery[0] if gallery else project.get("image", "")
    href = safe_url(project_href(project))
    return f'''<article class="project-card reveal" data-project-card data-slug="{esc(project.get('slug', ''))}" data-category="{esc(category)}">
<a class="project-card__link" href="{esc(href)}" aria-label="Open {esc(title)} case study">
  <div class="project-card__media">{image(project.get('image', ''), title, 'project-card__image', eager, project.get('fallbackImage'))}{image(hover, title + ' — alternate view', 'project-card__hover', fallback=project.get('fallbackImage') if hover == project.get('image') else None)}<span class="project-card__number">{esc(project.get('number', str(index + 1).zfill(2)))}</span><span class="project-card__arrow" aria-hidden="true">↗</span></div>
  <div class="project-card__meta"><div class="project-card__meta-top"><span>{esc(category)}</span><span>{esc(project.get('year', ''))}</span></div><h3>{esc(title)}</h3><p>{esc(project.get('description', ''))}</p></div>
</a></article>'''


def project_grid(projects: list[dict], prefix: str, eager: bool = False) -> str:
    categories = []
    for project in projects:
        category = project.get("category", "Creative work")
        if category not in categories:
            categories.append(category)
    filters = f'<button type="button" class="filter-button is-active" data-filter="all" aria-pressed="true">All <span>{len(projects):02d}</span></button>'
    filters += "".join(f'<button type="button" class="filter-button" data-filter="{esc(category)}" aria-pressed="false">{esc(category)} <span>{sum(1 for p in projects if p.get("category") == category):02d}</span></button>' for category in categories)
    cards = "".join(project_card(project, i, eager and i == 0) for i, project in enumerate(projects))
    return f'''<div class="project-filters" data-project-filters role="group" aria-label="Filter projects">{filters}</div><div class="project-grid" id="{prefix}-grid" data-project-grid>{cards}</div><p class="filter-empty" data-filter-empty hidden>No projects in this branch of the archive.</p>'''


def timeline_html() -> str:
    items = DATA["rj"].get("journey", [])
    return "".join(f'''<li class="timeline-item reveal"><span class="timeline-item__year">{esc(item.get('year', ''))}</span><span class="timeline-item__node" aria-hidden="true"></span><div><h3>{esc(item.get('title', ''))}</h3><p>{esc(item.get('text', item.get('description', '')))}</p></div></li>''' for item in items)


def services_html() -> str:
    return "".join(f'''<article class="service-card reveal"><span class="service-card__number">{esc(item.get('number', ''))}</span><h3>{esc(item.get('title', ''))}</h3><p>{esc(item.get('description', ''))}</p></article>''' for item in DATA.get("services", []))


def process_html() -> str:
    return "".join(f'''<li class="process-step reveal"><span>{esc(item.get('number', ''))}</span><div><h3>{esc(item.get('title', ''))}</h3><p>{esc(item.get('description', ''))}</p></div></li>''' for item in DATA.get("howIWorkSteps", []))


def stats_html() -> str:
    rj = DATA["rj"]
    established = re.search(r"20\d{2}", str(DATA.get("established", "")))
    years = date.today().year - int(established.group(0)) if established else None
    automatic = {
        "projects": len([p for p in DATA.get("projects", []) if not p.get("hidden")]),
        "services": len(DATA.get("services", [])),
        "photos": len(rj.get("gallery", [])),
        "years": years,
    }
    items = rj.get("stats", {}).get("items")
    if items is None:
        items = [
            {"value": "auto", "auto": "projects", "label": "Selected Projects"},
            {"value": "auto", "auto": "services", "label": "Creative Services"},
            {"value": "auto", "auto": "photos", "label": "Photographs"},
            {"value": "auto", "auto": "years", "label": "Years Independent"},
        ]
    cells = []
    for item in items:
        raw = item.get("value", "auto")
        value = automatic.get(item.get("auto"), "") if raw in (None, "", "auto") else raw
        if value in (None, ""):
            continue
        if isinstance(value, (int, float)):
            value = f"{int(value):02d}"
        cells.append(f'<div class="stat reveal"><strong>{esc(value)}</strong><span>{esc(item.get("label", ""))}</span></div>')
    return "".join(cells)


def archive_html() -> str:
    rj = DATA["rj"]
    gallery = "".join(f'''<button type="button" class="gallery-item reveal" data-gallery-index="{i}" data-lightbox-image="{esc(asset(item.get('src', '')))}" data-lightbox-title="{esc(item.get('caption', item.get('alt', '')))}" aria-label="Open photo: {esc(item.get('caption', item.get('alt', '')))}">{image(item.get('src', ''), item.get('alt', ''))}<span><b>{i + 1:02d}</b>{esc(item.get('caption', ''))}</span></button>''' for i, item in enumerate(rj.get("gallery", [])))
    ig = "".join(f'''<a class="instagram-tile reveal" href="{esc(safe_url(post.get('href') or rj['instagram']['url']))}"{link_attrs(post.get('href') or rj['instagram']['url'])} aria-label="View Instagram post">{image(post.get('src', ''), post.get('alt', ''))}<span aria-hidden="true">↗</span></a>''' for post in rj["instagram"].get("posts", []))
    repos = "".join(f'''<a class="repo-row reveal" href="{esc(safe_url(repo.get('url', '')))}"{link_attrs(repo.get('url', ''))}><span><b>{esc(repo.get('name', ''))}</b><small>{esc(repo.get('desc', repo.get('description', '')))}</small></span><span>{esc(repo.get('lang', repo.get('language', '')))} {esc(repo.get('updated', ''))} <i aria-hidden="true">↗</i></span></a>''' for repo in rj.get("repos", {}).get("items", []))
    watch = "".join(f'''<a class="watch-card reveal" href="{esc(safe_url(item.get('url') or rj['watchlist']['url']))}"{link_attrs(item.get('url') or rj['watchlist']['url'])}><span class="watch-card__image">{image(item.get('img', item.get('image', '')), item.get('t', item.get('title', '')) + ' poster')}<b>{esc(item.get('k', item.get('type', '')))}</b></span><span><strong>{esc(item.get('t', item.get('title', '')))}</strong><small>{esc(item.get('y', item.get('year', '')))} · {esc(item.get('g', item.get('genre', '')))}</small></span></a>''' for item in rj.get("watchlist", {}).get("items", []))
    beyond = "".join(f'''<article class="beyond-card reveal"><h3>{esc(item.get('title', ''))}</h3><p>{esc(item.get('text', item.get('description', '')))}</p>{('<a href="' + esc(safe_url(item['link'])) + '"' + link_attrs(item['link']) + '>' + esc(item.get('linkLabel', 'Visit')) + ' ↗</a>') if item.get('link') else ''}</article>''' for item in rj.get("beyond", []))
    videos = "".join(f'''<article class="video-card reveal"><video src="{esc(asset(v.get('src', v.get('url', ''))))}" controls playsinline preload="metadata" aria-label="{esc(v.get('title', 'Vertical video'))}"></video><h3>{esc(v.get('title', 'Vertical video'))}</h3></article>''' for v in rj.get("videos", []))
    tabs = [("photos", "Photos"), ("instagram", "Instagram"), ("code", "Code"), ("watchlist", "Watchlist"), ("beyond", "Beyond")]
    if videos:
        tabs.insert(2, ("videos", "Videos"))
    tab_html = "".join(
        f'<button type="button" role="tab" data-archive-tab="{key}"'
        + (f' data-section="{ {"instagram": "instagram", "beyond": "rj-beyond"}.get(key) }"{section_off({"instagram": "instagram", "beyond": "rj-beyond"}.get(key))}' if key in ("instagram", "beyond") else "")
        + f' aria-selected="{str(i == 0).lower()}" aria-controls="archive-{key}" id="tab-{key}" tabindex="{0 if i == 0 else -1}">{esc(label)}</button>'
        for i, (key, label) in enumerate(tabs)
    )
    panels = f'''<div class="archive-panel" role="tabpanel" id="archive-photos" data-archive-panel="photos" aria-labelledby="tab-photos"><div class="gallery-grid" data-gallery-grid>{gallery}</div></div>
<div class="archive-panel" role="tabpanel" id="archive-instagram" data-archive-panel="instagram" data-section="instagram"{section_off('instagram')} aria-labelledby="tab-instagram" hidden><div class="instagram-grid" data-instagram-grid>{ig}</div><a class="text-link" data-instagram-follow href="{esc(safe_url(rj['instagram']['url']))}"{link_attrs(rj['instagram']['url'])}>Follow <span data-instagram-handle>{esc(rj['instagram']['handle'])}</span> ↗</a></div>
<div class="archive-panel" role="tabpanel" id="archive-code" data-archive-panel="code" aria-labelledby="tab-code" hidden><div class="repo-list" data-repo-list>{repos}</div></div>
{f'<div class="archive-panel" role="tabpanel" id="archive-videos" data-archive-panel="videos" aria-labelledby="tab-videos" hidden><div class="video-grid" data-video-grid>{videos}</div></div>' if videos else ''}
<div class="archive-panel" role="tabpanel" id="archive-watchlist" data-archive-panel="watchlist" aria-labelledby="tab-watchlist" hidden><div class="watch-rail" data-watch-rail>{watch}</div><a class="text-link" data-watchlist-link href="{esc(safe_url(rj['watchlist']['url']))}"{link_attrs(rj['watchlist']['url'])}>Open the full watchlist <span data-watchlist-count>{esc(rj['watchlist'].get('count', ''))}</span> ↗</a></div>
<div class="archive-panel" role="tabpanel" id="archive-beyond" data-archive-panel="beyond" data-section="rj-beyond"{section_off('rj-beyond')} aria-labelledby="tab-beyond" hidden><div class="beyond-grid" data-beyond-grid>{beyond}</div></div>'''
    return f'''<div class="archive" id="archive" data-archive data-section="rj-extras"{section_off('rj-extras')}><span id="rj-extras" class="anchor-target" aria-hidden="true"></span><div class="archive__head"><span class="eyebrow">Off the clock</span><h3 data-repo-heading>{esc(rj.get('repos', {}).get('heading', 'The archive beyond the brief.'))}</h3><p data-repo-sub>{esc(rj.get('repos', {}).get('sub', 'Photography, code, films and the things that keep the visual voice moving.'))}</p></div><div class="archive-tabs" data-archive-tabs role="tablist" aria-label="Archive categories">{tab_html}</div>{panels}</div>'''


def contact_html() -> str:
    socials = "".join(f'<a href="{esc(safe_url(item.get("href", "")))}"{link_attrs(item.get("href", ""))}><span>{esc(item.get("platform", "Link"))}</span><b>{esc(item.get("label", ""))}</b><i aria-hidden="true">↗</i></a>' for item in DATA.get("socials", []))
    return f'''<section class="section contact" id="contact" data-section="contact"{section_off('contact')}><div class="container"><div class="section-kicker">07 / <span data-contact-heading>{esc(DATA['contactHeading'])}</span></div><div class="contact__heading"><h2 data-contact-title-line1>{esc(DATA['contactTitleLine1'])}<br><em data-contact-title-line2>{esc(DATA['contactTitleLine2'])}</em></h2><p data-contact-intro data-section="rj-availability"{section_off('rj-availability')}>{esc(DATA['rj']['availability']['line'])}. Tell me what you are making, and I’ll take it from there.</p></div><div class="contact__layout"><div class="contact-form-wrap"><form data-portfolio-contact action="mailto:{esc(DATA['contactFormRecipient'])}" method="post" enctype="text/plain"><div class="form-row"><label for="contact-name">Name</label><input id="contact-name" name="name" type="text" autocomplete="name" placeholder="Your name" required maxlength="200"></div><div class="form-row"><label for="contact-email">Email</label><input id="contact-email" name="email" type="email" autocomplete="email" placeholder="you@email.com" required maxlength="320"></div><div class="form-row"><label for="contact-message">Message</label><textarea id="contact-message" name="message" rows="5" placeholder="Tell me about your project" required maxlength="5000"></textarea></div><input class="contact-honeypot" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="button button--gold" type="submit"><span data-contact-button>{esc(DATA['contactSubmitText'])}</span><span aria-hidden="true">↗</span></button><p class="contact-status" data-contact-status role="status" aria-live="polite"></p><noscript><p class="form-note">JavaScript is off. Use the email address beside this form to send your message.</p></noscript></form></div><aside class="contact__aside"><span class="eyebrow">Direct line</span><a class="contact-email" data-contact-email href="mailto:{esc(DATA['contactFormRecipient'])}">{esc(DATA['contactFormRecipient'])}</a><button class="copy-button" type="button" data-copy-email="{esc(DATA['contactFormRecipient'])}">Copy email</button><div class="social-list" data-social-list>{socials}</div><a class="button button--ghost" data-availability-link href="#contact"><span data-availability-cta>{esc(DATA['rj']['availability']['cta'])}</span> <span aria-hidden="true">↓</span></a></aside></div></div></section>'''


def home_page() -> str:
    rj = DATA["rj"]
    facts = "".join(f'<div><dt>{esc(fact[0])}</dt><dd>{esc(fact[1])}</dd></div>' for fact in rj["about"].get("facts", []))
    stat_html = stats_html()
    highlights = [p for p in DATA["projects"] if p.get("highlight") and not p.get("hidden")][:3]
    highlight_html = "".join(f'<a href="{esc(safe_url(project_href(p)))}"><span>{esc(p.get("number", ""))}</span><b>{esc(p.get("title", ""))}</b><i aria-hidden="true">↗</i></a>' for p in highlights)
    featured = [p for p in DATA["projects"] if p.get("featured") and not p.get("hidden")]
    hero_visual = (
        '<div class="hero-visual-card">'
        + image("images/work-8-square.webp", "Selected project artwork", "hero-visual-card__image", True)
        + '<div class="hero-visual-card__caption"><span>Selected work</span><span>Creative archive</span></div></div>'
    )
    content = f'''{header(True)}
<main id="main">
<section class="hero" id="hero" data-section="hero"{section_off('hero')}><div class="hero__ambient" aria-hidden="true"></div><div class="container hero__grid"><div class="hero__copy"><p class="eyebrow hero__eyebrow"><span class="status-dot"></span><span data-hero-status>{esc(DATA['heroStatusText'])}</span></p><div class="hero__top-right" data-hero-top-right><span data-hero-top-right="0">{esc(DATA['heroTopRight'][0])}</span><span data-hero-top-right="1">{esc(DATA['heroTopRight'][1])}</span></div><h1><span data-hero-name-first>Juwain</span><span data-hero-name-last>Haque</span></h1><p class="hero__role" data-hero-role>{esc(DATA['tagline'])}</p><p class="hero__intro" data-hero-intro>A creative archive outside of time. Identity, editorial and photography — made with intention, tension and a little mischief.</p><div class="hero__specialties"><span>Identity</span><span>Editorial</span><span>Photography</span><span>Strategy</span></div><a class="button button--gold" data-magnetic data-hero-link href="{esc(safe_url(nav_url(DATA['heroButtonTarget'].get('href'), True)))}"><span data-hero-button>{esc(DATA['heroButtonText'])}</span><span aria-hidden="true">↗</span></a></div><div class="hero__visual">{hero_visual}</div></div><div class="container hero__bottom"><div class="hero__bottom-left"><span data-hero-bottom-left="0">{esc(DATA['heroBottomLeft'][0])}</span><span data-hero-bottom-left="1">{esc(DATA['heroBottomLeft'][1])}</span></div><a href="#about" class="scroll-cue"><span>Scroll to enter</span><i aria-hidden="true">↓</i></a><span data-hero-location>{esc(DATA['location'])}</span><span>Creative archive / 001</span></div><div class="marquee" data-marquee aria-hidden="true"><div class="marquee__track" data-marquee-track>{esc(' · '.join(rj.get('marquee', {}).get('items', [])))}</div></div></section>
<section class="section about" id="about" data-section="about"{section_off('about')}><div class="container"><div class="section-kicker">02 / About Me · <span data-about-status>{esc(DATA['aboutStatusText'])}</span></div><div class="about__layout"><figure class="about__portrait reveal">{image(rj['about']['portrait'], rj['about']['portraitAlt'])}<figcaption>{esc(rj['about']['caption'])}</figcaption></figure><div class="about__copy reveal"><h2 data-about-heading>{esc(DATA['aboutHeading'])}</h2><p data-about-body>{esc(DATA['aboutBody'])}</p><dl class="facts" data-about-facts>{facts}</dl></div></div><div class="stats" data-stats data-section="rj-stats"{section_off('rj-stats')}>{stat_html}</div></div></section>
<section class="section timeline-section" id="timeline" data-section="timeline" data-section-aliases="rj-journey"{section_off('timeline', 'rj-journey')}><div class="container"><div class="section-heading"><div><div class="section-kicker">03 / Creative Timeline</div><h2>The work, in order.</h2></div><p>Milestones from the archive, with room for the next branch.</p></div><ol class="timeline" data-timeline>{timeline_html()}</ol></div></section>
<section class="section work" id="work" data-section="work"{section_off('work')}><div class="container"><div class="section-heading"><div><div class="section-kicker">04 / Featured Projects · <span data-work-footer-note>{esc(DATA['workFooterNote'])}</span></div><h2 data-work-heading>{esc(DATA['workHeading'])}</h2></div><span class="section-count" data-project-count>{len(featured):02d} selected</span></div>{project_grid(featured, 'home')}<div class="highlights" data-highlights data-section="highlights"{section_off('highlights')}><div class="section-kicker">{esc(DATA['highlightsHeading'])}</div><div class="highlights__list">{highlight_html}</div></div></div></section>
<section class="section services" id="services" data-section="services"{section_off('services')}><div class="container"><div class="section-heading"><div><div class="section-kicker">05 / Skills & Services</div><h2 data-services-heading>{esc(DATA['servicesHeading'])}</h2></div><p>Strategy and craft, connected from the first thought to the final frame.</p></div><div class="services-grid" data-services>{services_html()}</div><div class="skill-tags"><span>Visual identity</span><span>Editorial design</span><span>Photography direction</span><span>Brand strategy</span><span>Creative direction</span></div></div></section>
<section class="section process" id="process" data-section="process"{section_off('process')}><div class="container"><div data-process-main data-section="how-i-work"{section_off('how-i-work', 'process')}> <div class="section-heading"><div><div class="section-kicker">06 / Creative Process</div><h2 data-process-heading>{esc(DATA['howIWorkHeading'])}</h2></div><p>A clear path through uncertainty, experimentation and finished work.</p></div><ol class="process-steps" data-process>{process_html()}</ol></div>{archive_html()}</div></section>
{contact_html()}
</main>{footer()}{scripts()}'''
    return head("Juwain Haque — Creative Designer & Business Consultant", DATA["aboutBody"], SITE + "/", "page-home") + content


def work_page() -> str:
    projects = [p for p in DATA["projects"] if not p.get("hidden")]
    content = f'''{header(False)}
<main id="main" class="archive-page"><section class="archive-hero" data-section="archive-hero"><div class="container"><div class="section-kicker">Project archive / all branches</div><h1>The Creative<br><em>Archive.</em></h1><p>{len(projects)} selected studies in identity, editorial, photography and visual direction. Filter the archive or let chance choose a door.</p><button class="button button--gold" type="button" data-surprise data-magnetic>Surprise me <span aria-hidden="true">↗</span></button></div></section><section class="section"><div class="container"><div class="section-heading"><div><div class="section-kicker">All projects</div><h2>Selected work</h2></div><span class="section-count" data-project-count>{len(projects):02d} projects</span></div>{project_grid(projects, 'work', True)}</div></section></main>{footer()}{scripts()}'''
    return head("Project Archive — Juwain Haque", "Selected identity, editorial, photography and creative direction projects by Juwain Haque.", SITE + "/work.html", "page-work") + content


def detail_field(label: str, key: str, value: str) -> str:
    body = esc(value) if value else '<span class="case-note">Not yet documented — this field can be completed through the admin dashboard.</span>'
    return f'<section class="case-field" data-case-field="{key}"><h2>{esc(label)}</h2><p>{body}</p></section>'


def case_body(project: dict, projects: list[dict], dynamic: bool = False) -> str:
    slug = project.get("slug", "")
    title = project.get("title", "Project archive" if dynamic else "Project")
    description = project.get("description", "Choose a project from the archive, or open a project created in the admin dashboard." if dynamic else "")
    visible = [p for p in projects if not p.get("hidden")]
    index = next((i for i, p in enumerate(visible) if p.get("slug") == slug), 0)
    related = [p for p in visible if p.get("slug") != slug][:2]
    next_project = visible[(index + 1) % len(visible)] if visible else project
    gallery = project.get("gallery") or []
    gallery_html = "".join(f'<a href="{esc(asset(src))}" data-lightbox-image="{esc(asset(src))}" data-lightbox-title="{esc(title + " — view " + str(i + 2))}">{image(src, title + f" — view {i + 2}")}</a>' for i, src in enumerate(gallery))
    related_html = "".join(f'<a href="{esc(safe_url(project_href(p)))}"><span>{esc(p.get("number", ""))}</span><b>{esc(p.get("title", ""))}</b><i aria-hidden="true">↗</i></a>' for p in related)
    services = ", ".join(project.get("services") or [])
    main_image = image(project.get("image", ""), title, eager=True, fallback=project.get("fallbackImage")) if project.get("image") else ""
    return f'''<div class="container project-breadcrumb"><a href="{BASE}/work.html">← All projects</a><span>{esc(project.get('number', ''))} / {esc(slug or 'Dynamic archive')}</span></div>
<section class="case-hero"><div class="container"><div class="section-kicker" data-project-kicker>{esc(project.get('category', 'Creative work'))} / {esc(project.get('year', ''))}</div><h1 data-project-title>{esc(title)}</h1><p data-project-description>{esc(description)}</p><div class="case-meta"><div><span>Category</span><b data-project-category>{esc(project.get('category', ''))}</b></div><div><span>Year</span><b data-project-year>{esc(project.get('year', ''))}</b></div><div><span>Tools / services</span><b data-project-services>{esc(services)}</b></div><div><span>Client</span><b data-project-client>{esc(project.get('client', ''))}</b></div></div></div></section>
<div class="container case-image" data-project-image>{main_image}</div>
<div class="container case-layout" data-case-content><div class="case-overview"><div class="section-kicker">Case study</div><h2>Overview</h2><p data-project-overview>{esc(project.get('overview') or description)}</p></div><div class="case-fields">{detail_field('The problem', 'challenge', project.get('challenge', project.get('problem', '')))}{detail_field('The creative idea', 'approach', project.get('approach', project.get('idea', '')))}{detail_field('Design & development', 'process', project.get('process', ''))}{detail_field('Final result', 'result', project.get('result', ''))}{detail_field('Lessons learned', 'lessons', project.get('lessons', ''))}</div></div>
<div class="container case-gallery" data-project-gallery {'hidden' if not gallery else ''}><div class="section-kicker">Selected frames</div><div class="case-gallery__grid" data-case-gallery-grid>{gallery_html}</div></div>
<div class="container related"><div class="section-kicker">Related branches</div><div class="related__list" data-related-projects>{related_html}</div></div>
<nav class="container next-project" aria-label="Next project"><span>Next project</span><a href="{esc(safe_url(project_href(next_project)))}" data-next-project><b data-next-project-title>{esc(next_project.get('title', ''))}</b><i aria-hidden="true">→</i></a></nav>
<div class="container" data-generic-project {'hidden' if not dynamic else ''}><p class="case-note" data-generic-message>{'Select a valid project slug to open its case study.' if dynamic else ''}</p></div>'''


def project_page(project: dict | None = None) -> str:
    dynamic = project is None
    if dynamic:
        project = {}
    slug = project.get("slug", "")
    projects = [p for p in DATA["projects"] if not p.get("hidden")]
    body = case_body(project, projects, dynamic)
    canonical = SITE + (f"/work/{slug}.html" if slug else "/work/project.html")
    page_title = (project.get("title", "Project Case Study") + " — Juwain Haque") if not dynamic else "Project Case Study — Juwain Haque"
    body_class = "page-project" + (" page-project-generic" if dynamic else "")
    content = f'''{header(False)}
<main id="main" data-project-page data-project-slug="{esc(slug)}">{body}</main>{footer()}{scripts()}'''
    return head(
        page_title,
        project.get("description", "A project case study from the Juwain Haque creative archive."),
        canonical,
        body_class,
        social_image=project.get("image") or project.get("fallbackImage"),
        social_image_alt=project.get("title", "Project case study"),
    ) + content


def not_found_page() -> str:
    content = f'''{header(False)}
<main id="main" class="not-found"><div class="container"><div class="not-found__portal" aria-hidden="true">✦</div><div class="section-kicker">Error / 404</div><h1>404</h1><p>You've wandered into the wrong timeline.</p><a class="button button--gold" href="{BASE}/">Return to the timeline <span aria-hidden="true">↗</span></a></div></main>{footer()}{scripts()}'''
    return head("Page not found — Juwain Haque", "You've wandered into the wrong timeline.", SITE + "/404.html", "page-404", True) + content


def main() -> None:
    (ROOT / "index.html").write_text(home_page())
    (ROOT / "work.html").write_text(work_page())
    (ROOT / "404.html").write_text(not_found_page())
    (ROOT / "preview.html").write_text(home_page().replace('<body class="page-home">', '<body class="page-home page-preview" data-preview="true">'))
    (ROOT / "work").mkdir(exist_ok=True)
    for project in DATA["projects"]:
        slug = project.get("slug", "")
        if re.fullmatch(r"project-0[1-7]", slug):
            (ROOT / "work" / f"{slug}.html").write_text(project_page(project))
    (ROOT / "work" / "project.html").write_text(project_page())
    defaults_js = "window.PORTFOLIO_DEFAULTS = " + json.dumps(DATA, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (ROOT / "scripts" / "site-defaults.js").write_text(defaults_js)
    print("Generated static pages and scripts/site-defaults.js")


if __name__ == "__main__":
    main()
