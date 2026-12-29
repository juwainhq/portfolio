/* ==========================================================================
   Portfolio redesign — injected sections & interactions
   --------------------------------------------------------------------------
   This script runs AFTER React hydration (the site is a Next.js static
   export) so the added markup never conflicts with hydration. Everything is
   idempotent and self-healing: if React re-renders (site config arriving
   from Supabase, or client-side navigation), init() re-runs and restores
   what's missing.

   >>> EDIT CONFIG BELOW to swap copy, photos and Instagram posts. <<<
   ========================================================================== */

(function () {
  "use strict";

  /* ======================= CONFIG ========================================= */

  var CONFIG = {
    instagram: {
      handle: "@ju.wa1nn",
      url: "https://www.instagram.com/ju.wa1nn/",
      // One entry per post. `href` optional — falls back to the profile.
      posts: [
        { src: "images/gallery/ig-1.webp", alt: "Always The Best — poster artwork", href: "" },
        { src: "images/gallery/ig-2.webp", alt: "3607 — night runners poster", href: "" },
        { src: "images/gallery/ig-3.webp", alt: "This Is It — teal Nissan artwork", href: "" },
        { src: "images/gallery/ig-4.webp", alt: "Chest Pain — cover artwork", href: "" },
        { src: "images/gallery/ig-5.webp", alt: "Pixelated Kisses — a million miles away", href: "" },
        { src: "images/gallery/ig-6.webp", alt: "Black Nissan GT-R garage poster", href: "" },
      ],
    },

    videos: [],
    gallery: [
      { src: "images/gallery/g-1.webp", alt: "Always The Best poster featuring silver sports cars", caption: "Always The Best — Poster Series", w: 900, h: 1125 },
      { src: "images/gallery/g-2.webp", alt: "3607 night runners poster with white sports car", caption: "3607 — Night Runners", w: 900, h: 1125 },
      { src: "images/gallery/g-3.webp", alt: "Teal Nissan artwork titled This Is It", caption: "This Is It — Nissan", w: 900, h: 900 },
      { src: "images/gallery/g-4.webp", alt: "Chest Pain album cover artwork", caption: "Chest Pain — Cover Art", w: 900, h: 1260 },
      { src: "images/gallery/g-5.webp", alt: "Pixelated Kisses poster in red and black", caption: "Pixelated Kisses", w: 900, h: 1066 },
      { src: "images/gallery/g-6.webp", alt: "Black Nissan GT-R garage poster", caption: "Nissan GT-R — Poster Art", w: 900, h: 1125 },
    ],

    about: {
      portrait: "images/gallery/portrait.webp",
      portraitAlt: "Portrait of Juwain Haque",
      caption: "Juwain Haque — Dhaka, Bangladesh",
      // Body copy lives in the page's About statement (static + site config);
      // this block contributes the portrait and the quick facts.
      paragraphs: [],
      facts: [
        ["Based in", "Dhaka, Bangladesh"],
        ["Practice", "Independent since 2022"],
        ["Working with", "Founders & teams worldwide"],
        ["Focus", "Identity, print & digital design"],
        ["Also", "Brand strategy & consulting"],
        ["Status", "Open for select projects", true],
      ],
    },

    // Scroll story — milestones drawn from the project archive (config years).
    journey: [
      {
        year: "2021",
        title: "Poster Vault begins",
        text: "A personal archive of unconstrained poster explorations — the visual voice starts here.",
      },
      {
        year: "2022",
        title: "Independent practice",
        text: "The studio goes solo out of Dhaka. First brands, first clients — worldwide from day one.",
      },
      {
        year: "2023",
        title: "Into the real world",
        text: "Identity work graduates from screen to street: print, packaging, places.",
      },
      {
        year: "2024",
        title: "Creative direction",
        text: "Mood, lighting, high-energy poster systems — campaigns with a pulse.",
      },
      {
        year: "2025",
        title: "Selected work",
        text: "Pixelated Kisses, Chest Pain, Visual Noise — identity, editorial and photography, side by side.",
      },
    ],

    beyond: [
      {
        title: "Film Lab",
        text: "Night streets, grain, long exposures — the film photography practice behind the studio's eye.",
        link: "https://juwainhq.github.io/film-lab/",
        linkLabel: "Visit Film Lab",
      },
      {
        title: "Photography Direction",
        text: "Covers, campaigns and personal series — light chased on Dhaka's streets after dark.",
      },
      {
        title: "Business First",
        text: "Every frame gets pressure-tested against the business it has to serve. Taste, plus math.",
      },
    ],

    availability: {
      line: "Available for select projects",
      cta: "Start a Project",
    },

    // Snapshot of the collection at juwainhq.github.io/watchlist —
    // re-sync the items array when the watchlist grows.
    watchlist: {
      url: "https://juwainhq.github.io/watchlist/",
      count: "43",
      items: [
        { t: "Psych", y: "2006", g: "Comedy · Crime", k: "TV", img: "https://image.tmdb.org/t/p/w500/dD7Wy1RKutzATogW4OV4ttcnxbU.jpg" },
        { t: "Chuck", y: "2007", g: "Action · Comedy", k: "TV", img: "https://image.tmdb.org/t/p/w500/t6rElWJ9EJAt5D5SMOw4ixHM38L.jpg" },
        { t: "Modern Family", y: "2009", g: "Comedy · Family", k: "TV", img: "https://image.tmdb.org/t/p/w500/klL4yhwiU8aF4AuF5dCfJA9sRnS.jpg" },
        { t: "The Mentalist", y: "2008", g: "Crime · Drama", k: "TV", img: "https://image.tmdb.org/t/p/w500/k0kMdO52LpC5JWgd0uWEH7gqcCe.jpg", note: "A most beloved show" },
        { t: "The Dark Knight", y: "2008", g: "Action · Thriller", k: "Film", img: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg" },
        { t: "Spider-Man: Into the Spider-Verse", y: "2018", g: "Animation · Action", k: "Film", img: "https://image.tmdb.org/t/p/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg" },
        { t: "Project Hail Mary", y: "2026", g: "Sci-Fi · Adventure", k: "Film", img: "https://image.tmdb.org/t/p/w500/iOb2fjXLbpJgyQXe46n1WtGCnaa.jpg" },
        { t: "Loki", y: "2021", g: "Drama · Sci-Fi", k: "TV", img: "https://image.tmdb.org/t/p/w500/kEl2t3OhXc3Zb9FBh1AuYzRTgZp.jpg" },
        { t: "Moon Knight", y: "2022", g: "Mystery · Action", k: "TV", img: "https://image.tmdb.org/t/p/w500/9K3lbMf8TKvL9xGEbzi7TggWCNQ.jpg" },
        { t: "Sono Bisque Doll wa Koi wo Suru", y: "2022", g: "Comedy · Romance", k: "Anime", img: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx132405-qP7FQYGmNI3d.jpg" },
        { t: "Yofukashi no Uta", y: "2022", g: "Comedy · Supernatural", k: "Anime", img: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx141391-M3ZgUKTPENUk.jpg" },
        { t: "Tsuki ga Kirei", y: "2017", g: "Drama · Romance", k: "Anime", img: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx98202-H6RtsIMZPALF.png" },
      ],
    },

    // Static-export titles for the project pager (project-01 … project-07).
    pager: ["Portrait Series", "Character Study", "Identity", "Editorial", "Portrait", "Portrait Study", "Visual Archive"],

    marquee: {
      items: [
        "Juwain Haque",
        "Graphic Design",
        "Brand Strategy",
        "Business Consulting",
        "Creative Direction",
        "Dhaka · Working Worldwide",
      ],
    },

    // value: number, or "auto" (resolved from the live page at render time).
    stats: {
      items: [
        { value: "auto", auto: "projects", label: "Selected Projects" },
        { value: "auto", auto: "services", label: "Creative Services" },
        { value: "auto", auto: "photos", label: "Photographs" },
        { value: "auto", auto: "years", label: "Years Independent" },
      ],
    },

    // github.com/juwainhq — curated snapshot; admin can override via config.rj.
    repos: {
      heading: "Code, committed.",
      sub: "Apps, tools and experiments \u2014 the repositories behind the live work.",
      items: [
        { name: "watchlist", url: "https://github.com/juwainhq/watchlist", home: "https://juwainhq.github.io/watchlist/", lang: "JavaScript", updated: "Dec 2026", desc: "The collection behind the Off Course rail \u2014 shows, films and anime sorted by feel, with a live admin." },
        { name: "nova", url: "https://github.com/juwainhq/nova", home: "https://juwainhq.github.io/nova/", lang: "JavaScript", updated: "Oct 2026", desc: "Voice-first personal assistant \u2014 browser speech recognition and in-browser neural speech." },
        { name: "LumaGrain", url: "https://github.com/juwainhq/LumaGrain", lang: "JavaScript", updated: "Sep 2026", desc: "Cinematic film grain, bloom and halation for Adobe Premiere Pro \u2014 a native-effects CEP panel." },
        { name: "film-lab", url: "https://github.com/juwainhq/film-lab", home: "https://juwainhq.github.io/film-lab", lang: "HTML", updated: "Oct 2026", desc: "Night streets, grain, long exposures \u2014 the film photography journal behind the studio's eye." },
        { name: "portfolio", url: "https://github.com/juwainhq/portfolio", home: "https://juwainhq.github.io/portfolio/", lang: "TypeScript", updated: "Sep 2026", desc: "This site \u2014 a static export wearing its redesign layer." },
        { name: "mammi-biology-project", url: "https://github.com/juwainhq/mammi-biology-project", lang: "TypeScript", updated: "Oct 2026", desc: "HSC Biology Question Builder \u2014 exam papers from images to editable .docx, no backend required." },
        { name: "surviver", url: "https://github.com/juwainhq/surviver", lang: "HTML", updated: "Nov 2026", desc: "" },
        { name: "film", url: "https://github.com/juwainhq/film", lang: "JavaScript", updated: "Sep 2026", desc: "Built with Freebuff Cloud." },
      ],
    },
  };

  /* Admin panel overrides — config.rj written by /portfolio/admin.html. */
  function applyRjTheme(v) {
    // Admin → Theme picks an accent family; "original" (or empty) clears it.
    var root = document.documentElement;
    var t = v || "original";
    if (t === "original") root.removeAttribute("data-rj-theme");
    else root.setAttribute("data-rj-theme", t);
  }

  function applyRjConfig() {
    try {
      var raw = window.localStorage.getItem("site-config-v2");
      if (!raw) return;
      var parsed = JSON.parse(raw);
      var cfg = parsed && parsed.config ? parsed.config : parsed;
      var rj = cfg && cfg.rj;
      if (!rj) return;
      if (rj.instagram) {
        if (rj.instagram.posts && rj.instagram.posts.length) CONFIG.instagram.posts = rj.instagram.posts;
        if (rj.instagram.handle) CONFIG.instagram.handle = rj.instagram.handle;
        if (rj.instagram.url) CONFIG.instagram.url = rj.instagram.url;
      }
      if (Array.isArray(rj.gallery) && rj.gallery.length) CONFIG.gallery = rj.gallery;
      if (rj.about) {
        if (rj.about.facts) CONFIG.about.facts = rj.about.facts;
        if (rj.about.portrait) CONFIG.about.portrait = rj.about.portrait;
        if (rj.about.portraitAlt) CONFIG.about.portraitAlt = rj.about.portraitAlt;
        if (rj.about.caption) CONFIG.about.caption = rj.about.caption;
      }
      if (Array.isArray(rj.journey) && rj.journey.length) CONFIG.journey = rj.journey;
      if (Array.isArray(rj.beyond) && rj.beyond.length) CONFIG.beyond = rj.beyond;
      if (rj.availability) {
        if (rj.availability.line) CONFIG.availability.line = rj.availability.line;
        if (rj.availability.cta) CONFIG.availability.cta = rj.availability.cta;
      }
      if (rj.watchlist) {
        if (rj.watchlist.url) CONFIG.watchlist.url = rj.watchlist.url;
        if (rj.watchlist.count) CONFIG.watchlist.count = rj.watchlist.count;
        if (Array.isArray(rj.watchlist.items) && rj.watchlist.items.length) {
          CONFIG.watchlist.items = rj.watchlist.items;
        }
      }
      if (rj.stats && Array.isArray(rj.stats.items) && rj.stats.items.length) {
        CONFIG.stats = rj.stats;
      }
      if (rj.marquee && Array.isArray(rj.marquee.items) && rj.marquee.items.length) {
        CONFIG.marquee = rj.marquee;
      }
      if (rj.repos) {
        if (rj.repos.heading) CONFIG.repos.heading = rj.repos.heading;
        if (rj.repos.sub) CONFIG.repos.sub = rj.repos.sub;
        if (Array.isArray(rj.repos.items) && rj.repos.items.length) {
          CONFIG.repos.items = rj.repos.items;
        }
      }
      if (Array.isArray(rj.videos)) CONFIG.videos = rj.videos;
      applyRjTheme(rj.theme);
    } catch (e) {
      /* bad cache — keep built-in defaults */
    }
  }

  /* ======================= SMALL HELPERS ================================== */

  var IG_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" width="24" height="24" aria-hidden="true">' +
    '<rect x="2.5" y="2.5" width="19" height="19" rx="5"></rect>' +
    '<circle cx="12" cy="12" r="4.2"></circle>' +
    '<circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none"></circle>' +
    "</svg>";

  var ARROW_ICON =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>';

  var CHEV_LEFT =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>';
  var CHEV_RIGHT =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>';
  var CLOSE_ICON =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  /* ======================= REVEAL ON SCROLL =============================== */

  var revealObserver = null;
  var observedReveals = typeof WeakSet !== "undefined" ? new WeakSet() : null;

  function observeReveals() {
    var nodes = document.querySelectorAll(".rj-reveal");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < nodes.length; i++) nodes[i].classList.add("is-visible");
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
      );
    }
    for (var j = 0; j < nodes.length; j++) {
      if (observedReveals && observedReveals.has(nodes[j])) continue;
      if (nodes[j].classList.contains("is-visible")) continue;
      revealObserver.observe(nodes[j]);
      if (observedReveals) observedReveals.add(nodes[j]);
    }
  }

  /* ======================= EXPANDED ABOUT ================================= */

  function ensureAbout() {
    if (document.getElementById("rj-about")) return;
    var about = document.getElementById("about");
    if (!about) return;
    var container = about.firstElementChild;
    if (!container) return;

    var a = CONFIG.about;
    var factsHtml = a.facts
      .map(function (f) {
        var dot = f[2] ? '<span class="rj-dot"></span>' : "";
        return "<div><dt>" + f[0] + "</dt><dd>" + dot + f[1] + "</dd></div>";
      })
      .join("");

    var paras = a.paragraphs
      .map(function (p) {
        return "<p>" + p + "</p>";
      })
      .join("");

    var el = document.createElement("div");
    el.id = "rj-about";
    el.setAttribute("data-rj", "1");
    el.className = "rj-about";
    el.innerHTML =
      '<figure class="rj-about__figure rj-about__portrait rj-reveal">' +
      '<div class="rj-about__img-wrap">' +
      '<img src="' + a.portrait + '" alt="' + a.portraitAlt + '" width="900" height="900" loading="lazy" decoding="async">' +
      "</div>" +
      '<figcaption class="rj-about__caption">' + a.caption + "</figcaption>" +
      "</figure>" +
      '<div class="rj-about__body rj-reveal" style="--rj-delay:100ms">' +
      paras +
      '<dl class="rj-facts">' + factsHtml + "</dl>" +
      "</div>";

    container.appendChild(el);
  }

  /* ======================= PHOTOS + INSTAGRAM ============================= */

  function galleryHtml() {
    return CONFIG.gallery
      .map(function (item, i) {
        return (
          '<button type="button" class="rj-gallery__item rj-reveal" data-rj-gallery="' + i + '"' +
          ' style="--rj-delay:' + i * 60 + 'ms" aria-label="Open photo: ' + item.caption + '">' +
          '<img src="' + item.src + '" alt="' + item.alt + '" width="' + item.w + '" height="' + item.h + '" loading="lazy" decoding="async">' +
          '<span class="rj-gallery__meta">' +
          '<span class="rj-gallery__idx">' + pad2(i + 1) + "</span>" +
          '<span class="rj-gallery__cap">' + item.caption + "</span>" +
          "</span></button>"
        );
      })
      .join("");
  }

  function instagramHtml() {
    var ig = CONFIG.instagram;
    var tiles = ig.posts
      .map(function (post, i) {
        var href = post.href || ig.url;
        return (
          '<a class="rj-ig__tile" href="' + href + '" target="_blank" rel="noopener noreferrer"' +
          ' style="--rj-delay:' + i * 50 + 'ms" aria-label="View Instagram post (opens in a new tab)">' +
          '<img src="' + post.src + '" alt="' + post.alt + '" width="720" height="720" loading="lazy" decoding="async">' +
          '<span class="rj-ig__glyph">' + IG_ICON + "</span></a>"
        );
      })
      .join("");

    return (

      '<section id="instagram" class="rj-section" data-rj="1">' +
      '<div class="rj-container">' +
      '<div class="rj-ig__header rj-reveal">' +
      '<div class="rj-ig__intro">' +
      '<span class="rj-eyebrow">Instagram</span>' +
      '<h2 class="rj-ig__handle font-display">' + ig.handle + "</h2>" +
      "</div>" +
      '<div class="rj-ig__side">' +
      '<p class="rj-ig__sub">Process shots, new work, and whatever catches my eye — follow along for the latest.</p>' +
      '<a class="rj-follow" href="' + ig.url + '" target="_blank" rel="noopener noreferrer"><span>Follow on Instagram</span><span class="rj-cta-arrow" aria-hidden="true">→</span></a>' +
      "</div></div>" +
      '<div class="rj-ig__grid rj-reveal" style="--rj-delay:80ms">' + tiles + "</div>" +
      '<div class="rj-ig__foot rj-reveal" style="--rj-delay:140ms">' +
      "<span>Latest from Instagram</span>" +
      '<a href="' + ig.url + '" target="_blank" rel="noopener noreferrer">View profile ' + ARROW_ICON + "</a>" +
      "</div></div></section>"
    );
  }

  function ensureFeed() {
    if (document.getElementById("instagram")) return;
    // Home page only — both anchors exist there.
    if (!document.getElementById("about")) return;
    var contact = document.getElementById("contact");
    var main = document.querySelector("main");
    if (!contact && !main) return;

    var host = document.createElement("div");
    host.innerHTML = instagramHtml();
    var instagram = host.querySelector("#instagram");
    if (!instagram) return;

    if (contact) main.insertBefore(instagram, contact);
    else main.appendChild(instagram);
  }

  /* ======================= NAV ============================================ */

  function findMobileMenu() {
    var divs = document.body.querySelectorAll("div");
    for (var i = 0; i < divs.length; i++) {
      var d = divs[i];
      if (d.classList.contains("fixed") && d.classList.contains("z-40") && d.querySelector("nav")) {
        return d;
      }
    }
    return null;
  }

  function removeNavLink(a) {
    var p = a.parentNode;
    if (!p) return;
    p.removeChild(a);
    // Mobile links live in a div.overflow-hidden wrapper — drop it when empty.
    if (p.tagName === "DIV" && p.classList.contains("overflow-hidden") && !p.querySelector("a") && p.parentNode) {
      p.parentNode.removeChild(p);
    }
  }

  function syncExtrasNav(nav, isMobile) {
    if (!nav) return;
    // Legacy links superseded by the merged Extras section (stale config caches).
    var legacy = nav.querySelectorAll('a[href="#photos"], a[href="#rj-repos"]');
    for (var l = 0; l < legacy.length; l++) removeNavLink(legacy[l]);

    var extras = nav.querySelectorAll('a[href="#rj-extras"]');
    var mine = null, native = null;
    for (var e = 0; e < extras.length; e++) {
      if (extras[e].hasAttribute("data-rj-nav")) mine = extras[e];
      else native = extras[e];
    }
    if (native) {
      // Config rendered the link — ours is redundant.
      if (mine) removeNavLink(mine);
      return;
    }
    if (mine) return;
    var contact = nav.querySelector('a[href="#contact"]');
    if (!contact) return;

    if (!isMobile) {
      // Desktop — clone the Contact link so styling always matches.
      var clone = contact.cloneNode(false);
      clone.textContent = "Extras";
      clone.setAttribute("href", "#rj-extras");
      clone.setAttribute("data-rj-nav", "");
      contact.parentNode.insertBefore(clone, contact);
      return;
    }
    // Mobile overlay — clone the wrapped link and strip the closed-state
    // entrance classes (React only toggles those on links it owns) so the
    // item is visible as soon as the menu opens.
    var wrapper = contact.parentNode; // div.overflow-hidden
    var wrapClone = wrapper.cloneNode(true);
    var link = wrapClone.querySelector("a");
    if (!link) return;
    link.textContent = "Extras";
    link.setAttribute("href", "#rj-extras");
    link.setAttribute("data-rj-nav", "");
    link.className = link.className
      .split(/\s+/)
      .filter(function (c) {
        return !/^(opacity-\d+|translate-y-|-translate-y-|translate-x-|-translate-x-)/.test(c);
      })
      .join(" ");
    link.style.transitionDelay = "0ms";
    wrapClone.setAttribute("data-rj-wrap", "");
    wrapper.parentNode.insertBefore(wrapClone, wrapper);
  }

  function ensureNav() {
    syncExtrasNav(document.querySelector("header nav"), false);
    var menu = findMobileMenu();
    if (menu) {
      menu.setAttribute("data-rj-menu", "");
      syncExtrasNav(menu.querySelector("nav"), true);
    }
  }

  /* ======================= SOCIAL LINKS =================================== */

  var PLACEHOLDER_IG = /^https?:\/\/(www\.)?instagram\.com\/?$/i;

  function ensureSocials() {
    var links = document.querySelectorAll('a[href*="instagram.com"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute("href") || "";
      if (PLACEHOLDER_IG.test(href)) {
        a.setAttribute("href", CONFIG.instagram.url);
      }
      /* CTA links (display text + gradient arrow) keep their label white on
         hover — only plain social text links get the gradient-text flourish. */
      if (!a.querySelector(".rj-cta-arrow") && !a.hasAttribute("data-rj-grad")) {
        a.setAttribute("data-rj-grad", "");
      }
      if (a.textContent.trim() === "@juwainhaque") {
        a.textContent = CONFIG.instagram.handle;
      }
    }
    // Gradient hover for contact e-mail links too
    var mails = document.querySelectorAll('a[href^="mailto"]');
    for (var j = 0; j < mails.length; j++) {
      if (!mails[j].hasAttribute("data-rj-grad")) {
        mails[j].setAttribute("data-rj-grad", "");
      }
    }
  }

  /* ======================= LIGHTBOX ======================================= */

  var lb = null;
  var lbImg = null;
  var lbCount = null;
  var lbCaption = null;
  var lbIndex = 0;
  var lastFocused = null;

  function buildLightbox() {
    lb = document.createElement("div");
    lb.className = "rj-lb";
    lb.id = "rj-lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Photo viewer");
    lb.setAttribute("aria-hidden", "true");
    lb.innerHTML =
      '<div class="rj-lb__stage"><img class="rj-lb__img" alt=""></div>' +
      '<button type="button" class="rj-lb__btn rj-lb__close" aria-label="Close viewer">' + CLOSE_ICON + "</button>" +
      '<button type="button" class="rj-lb__btn rj-lb__prev" aria-label="Previous photo">' + CHEV_LEFT + "</button>" +
      '<button type="button" class="rj-lb__btn rj-lb__next" aria-label="Next photo">' + CHEV_RIGHT + "</button>" +
      '<div class="rj-lb__bar"><span class="rj-lb__count"></span><span class="rj-lb__caption"></span></div>';
    document.body.appendChild(lb);

    lbImg = lb.querySelector(".rj-lb__img");
    lbCount = lb.querySelector(".rj-lb__count");
    lbCaption = lb.querySelector(".rj-lb__caption");

    lb.addEventListener("click", function (e) {
      var t = e.target;
      if (t === lb || (t.closest && t.closest(".rj-lb__stage") === lb.querySelector(".rj-lb__stage") && t.tagName !== "IMG")) {
        closeLightbox();
      } else if (t.closest && t.closest(".rj-lb__close")) {
        closeLightbox();
      } else if (t.closest && t.closest(".rj-lb__prev")) {
        stepLightbox(-1);
      } else if (t.closest && t.closest(".rj-lb__next")) {
        stepLightbox(1);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (!lb || !lb.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      else if (e.key === "ArrowRight") stepLightbox(1);
      else if (e.key === "Tab") {
        var focusables = lb.querySelectorAll("button");
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!lb.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // swipe on touch
    var touchX = null;
    lb.addEventListener(
      "touchstart",
      function (e) {
        touchX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    lb.addEventListener(
      "touchend",
      function (e) {
        if (touchX === null) return;
        var dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 48) stepLightbox(dx < 0 ? 1 : -1);
        touchX = null;
      },
      { passive: true }
    );
  }

  function renderLightbox() {
    var item = CONFIG.gallery[lbIndex];
    lbImg.style.animation = "none";
    /* force reflow so the entrance animation replays */
    void lbImg.offsetWidth;
    lbImg.style.animation = "";
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCount.textContent = pad2(lbIndex + 1) + " / " + pad2(CONFIG.gallery.length);
    lbCaption.textContent = item.caption;
    // preload neighbours
    [-1, 1].forEach(function (d) {
      var n = CONFIG.gallery[(lbIndex + d + CONFIG.gallery.length) % CONFIG.gallery.length];
      if (n) new Image().src = n.src;
    });
  }

  function openLightbox(i) {
    if (!lb) buildLightbox();
    lbIndex = i;
    lastFocused = document.activeElement;
    renderLightbox();
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lb.querySelector(".rj-lb__close").focus();
  }

  function closeLightbox() {
    if (!lb || !lb.classList.contains("is-open")) return;
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function stepLightbox(d) {
    lbIndex = (lbIndex + d + CONFIG.gallery.length) % CONFIG.gallery.length;
    renderLightbox();
  }

  function wireGallery() {
    var items = document.querySelectorAll("[data-rj-gallery]");
    for (var i = 0; i < items.length; i++) {
      if (items[i].getAttribute("data-rj-wired")) continue;
      items[i].setAttribute("data-rj-wired", "");
      (function (btn) {
        btn.addEventListener("click", function () {
          openLightbox(parseInt(btn.getAttribute("data-rj-gallery"), 10) || 0);
        });
      })(items[i]);
    }
  }

  /* ======================= POLISH ======================================= */

  var clockTimer = null;
  var spyArmed = false;
  var spyCurrentId = null;
  var bttWired = false;
  var bttState = { btn: null };
  var themeMetaWired = false;

  function ensureMarquee() {
    // Home/preview only — the strip sits between hero and About.
    var about = document.getElementById("about");
    if (!about || document.querySelector(".rj-marquee")) return;
    var items = (CONFIG.marquee && CONFIG.marquee.items) || [];
    var group = document.createElement("div");
    group.className = "rj-marquee__group";
    for (var i = 0; i < items.length; i++) {
      if (i > 0) {
        var dot = document.createElement("span");
        dot.className = "rj-marquee__dot";
        dot.setAttribute("aria-hidden", "true");
        group.appendChild(dot);
      }
      var s = document.createElement("span");
      s.className = "rj-marquee__item";
      s.textContent = items[i];
      group.appendChild(s);
    }
    var track = document.createElement("div");
    track.className = "rj-marquee__track";
    track.appendChild(group);
    track.appendChild(group.cloneNode(true));
    var wrap = document.createElement("div");
    wrap.className = "rj-marquee";
    wrap.setAttribute("aria-hidden", "true");
    wrap.appendChild(track);
    about.parentNode.insertBefore(wrap, about);
  }

  function tickClock() {
    var el = document.getElementById("rj-clock");
    if (!el) return;
    try {
      var time = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Dhaka",
      }).format(new Date());
      el.textContent = "Dhaka · " + time;
    } catch (e) {
      el.textContent = "";
    }
  }

  function ensureClock() {
    if (document.getElementById("rj-clock")) return;
    var spans = document.querySelectorAll("span");
    var anchor = null;
    for (var i = 0; i < spans.length; i++) {
      if (/^Est\.\s*\d{4}$/.test((spans[i].textContent || "").trim())) {
        anchor = spans[i];
        break;
      }
    }
    if (!anchor || !anchor.parentNode) return;
    var c = document.createElement("span");
    c.id = "rj-clock";
    c.className = anchor.className;
    c.setAttribute("aria-hidden", "true");
    anchor.parentNode.insertBefore(c, anchor.nextSibling);
    tickClock();
    if (!clockTimer) clockTimer = setInterval(tickClock, 20000);
  }

  function ensureFooterYear() {
    var f = document.querySelector("footer");
    if (!f) return;
    var year = String(new Date().getFullYear());
    var walker = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = walker.nextNode())) {
      if (/©\s*20\d{2}/.test(n.nodeValue)) {
        n.nodeValue = n.nodeValue.replace(/©\s*20\d{2}/, "© " + year);
      }
    }
  }

  function ensureThemeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    var sync = function () {
      meta.setAttribute(
        "content",
        document.documentElement.classList.contains("light") ? "#f4f2fe" : "#141436"
      );
    };
    sync();
    if (!themeMetaWired) {
      themeMetaWired = true;
      if ("MutationObserver" in window) {
        new MutationObserver(sync).observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["class"],
        });
      }
    }
  }

  function ensureBackToTop() {
    var btn = document.querySelector(".rj-btt");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rj-btt";
      btn.setAttribute("aria-label", "Back to top");
      btn.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>';
      document.body.appendChild(btn);
    }
    bttState.btn = btn;
    if (!bttWired) {
      bttWired = true;
      window.addEventListener(
        "scroll",
        function () {
          if (bttState.btn) {
            bttState.btn.classList.toggle("is-visible", window.scrollY > 800);
          }
        },
        { passive: true }
      );
      document.addEventListener("click", function (e) {
        var t = e.target;
        if (t && t.closest && t.closest(".rj-btt")) {
          var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        }
      });
    }
  }

  function applySpyActive(id) {
    var links = document.querySelectorAll(
      'header nav a[href^="#"], [data-rj-menu] nav a[href^="#"]'
    );
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle("rj-active", !!id && links[i].getAttribute("href") === id);
    }
  }

  // Sections with no nav entry of their own: which (if any) nav item should
  // read as active while they're in view.
  var SPY_ALIAS = { instagram: "#rj-extras" };

  function initScrollSpy() {
    if (!("IntersectionObserver" in window)) return;
    if (!spyArmed) {
      var sections = [];
      var seen = {};
      var nodes = document.querySelectorAll("main section[id]");
      for (var i = 0; i < nodes.length; i++) {
        if (!seen[nodes[i].id]) {
          seen[nodes[i].id] = true;
          sections.push(nodes[i]);
        }
      }
      if (!sections.length) return;
      spyArmed = true;
      // Section reordering (admin ↑/↓) changes document order — keep the
      // spy's "earliest in document order" comparisons truthful.
      window.__rjSpyResort = function () {
        sections.sort(function (a, b) {
          return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
        });
      };
      var visible = [];
      var apply = function () {
        if (!visible.length) {
          // Inside a section that has no nav link (stats, journey, beyond,
          // watchlist, availability) — clear the underline instead of keeping
          // a stale one from a section far above.
          spyCurrentId = null;
          applySpyActive(null);
          return;
        }
        // The section containing the observation band's center wins (stable at
        // boundaries); otherwise the earliest in document order.
        var y = window.innerHeight * 0.425;
        var current = null;
        for (var v = 0; v < visible.length; v++) {
          var r = visible[v].getBoundingClientRect();
          if (r.top <= y && r.bottom >= y) {
            if (!current || sections.indexOf(visible[v]) < sections.indexOf(current)) {
              current = visible[v];
            }
          }
        }
        if (!current) {
          current = visible[0];
          for (var w = 1; w < visible.length; w++) {
            if (sections.indexOf(visible[w]) < sections.indexOf(current)) current = visible[w];
          }
        }
        var id = "#" + current.id;
        if (SPY_ALIAS[current.id]) id = SPY_ALIAS[current.id];
        var navHrefs = {};
        var navLinks = document.querySelectorAll('header nav a[href^="#"]');
        for (var n = 0; n < navLinks.length; n++) navHrefs[navLinks[n].getAttribute("href")] = 1;
        spyCurrentId = navHrefs[id] ? id : null;
        applySpyActive(spyCurrentId);
      };
      var obs = new IntersectionObserver(
        function (entries) {
          for (var j = 0; j < entries.length; j++) {
            var idx = visible.indexOf(entries[j].target);
            if (entries[j].isIntersecting && idx === -1) visible.push(entries[j].target);
            if (!entries[j].isIntersecting && idx !== -1) visible.splice(idx, 1);
          }
          apply();
        },
        { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
      );
      for (var k = 0; k < sections.length; k++) obs.observe(sections[k]);
    }
    // Nav links can be re-created by config re-renders — re-apply state.
    if (spyCurrentId) applySpyActive(spyCurrentId);
  }

  // The nav shipped with two "Work" links (section + page). Show the section
  // link where a #work section exists, the page link everywhere else —
  // five items, never a duplicate.
  function syncNavWorkLinks() {
    var hasSection = !!document.getElementById("work");
    var showSel = hasSection ? 'a[href="#work"]' : 'a[href="/portfolio/work"]';
    // On subpages the dead #work anchor may already be rewritten to a
    // home-relative URL — hide by suffix so both forms match.
    var hideSel = hasSection ? 'a[href="/portfolio/work"]' : 'a[href$="#work"]';
    var links = document.querySelectorAll("header nav a, [data-rj-menu] nav a");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.matches(showSel)) a.style.display = "";
      else if (a.matches(hideSel)) a.style.display = "none";
    }
  }

  /* ======================= ENGAGEMENT =================================== */

  var countObserver = null;

  function armCountUp(root) {
    var nums = root.querySelectorAll("[data-rj-count]");
    if (!nums.length) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var run = function (el) {
      var target = parseInt(el.getAttribute("data-rj-count"), 10) || 0;
      if (reduce) {
        el.textContent = String(target);
        return;
      }
      var start = null;
      var dur = 1300;
      var step = function (ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < nums.length; i++) run(nums[i]);
      return;
    }
    if (!countObserver) {
      countObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              run(en.target);
              countObserver.unobserve(en.target);
            }
          });
        },
        { threshold: 0.4 }
      );
    }
    for (var j = 0; j < nums.length; j++) countObserver.observe(nums[j]);
  }

  function heroStartYear() {
    var spans = document.querySelectorAll("span");
    for (var i = 0; i < spans.length; i++) {
      var t = (spans[i].textContent || "").trim();
      var m = t.match(/^Est\.\s*(20\d{2})$/) || t.match(/^Selected Work\s*(20\d{2})/);
      if (m) return parseInt(m[1], 10);
    }
    return null;
  }

  function ensureStats() {
    if (document.getElementById("rj-stats")) return;
    var about = document.getElementById("about");
    if (!about || !about.parentNode) return;

    var hrefs = {};
    var workLinks = document.querySelectorAll('#work a[href*="project-"]');
    for (var i = 0; i < workLinks.length; i++) {
      hrefs[workLinks[i].getAttribute("href")] = 1;
    }
    // The home grid shows a subset — the archive (and config) holds all of them.
    var projects = (CONFIG.pager || []).length || Object.keys(hrefs).length || 7;
    var services = document.querySelectorAll("#services h3").length || 4;
    var photos = (CONFIG.gallery || []).length || 6;
    var start = heroStartYear();
    var years = start ? Math.max(1, new Date().getFullYear() - start) : null;

    var autos = {
      projects: projects,
      services: services,
      photos: photos,
      years: years,
    };
    var defs = (CONFIG.stats && CONFIG.stats.items) || [];
    var stats = [];
    for (var d = 0; d < defs.length; d++) {
      var def = defs[d] || {};
      var val = def.value === "auto" || def.value == null ? autos[def.auto || "projects"] : Number(def.value);
      if (val == null || isNaN(val)) continue;
      stats.push([val, def.label || ""]);
    }

    var cells = stats
      .map(function (s, idx) {
        return (
          '<div class="rj-stat rj-reveal" style="--rj-delay:' +
          idx * 80 +
          'ms">' +
          '<span class="rj-stat__num font-display" data-rj-count="' +
          s[0] +
          '">0</span>' +
          '<span class="rj-stat__label">' +
          s[1] +
          "</span>" +
          "</div>"
        );
      })
      .join("");

    var sec = document.createElement("section");
    sec.id = "rj-stats";
    sec.className = "rj-section rj-stats";
    sec.setAttribute("data-rj", "1");
    sec.setAttribute("aria-label", "At a glance");
    sec.innerHTML = '<div class="rj-container"><div class="rj-stats__grid">' + cells + "</div></div>";
    about.parentNode.insertBefore(sec, about.nextSibling);
    armCountUp(sec);
  }

  function ensureJourney() {
    if (document.getElementById("rj-journey")) return;
    var about = document.getElementById("about");
    if (!about || !about.parentNode) return;
    var anchor = document.getElementById("rj-stats") || about;

    var items = (CONFIG.journey || [])
      .map(function (item) {
        return (
          '<li class="rj-timeline__item rj-reveal">' +
          '<span class="rj-timeline__year">' +
          item.year +
          "</span>" +
          '<div class="rj-timeline__body">' +
          '<h3 class="rj-timeline__title font-display"><span class="rj-timeline__dot" aria-hidden="true"></span>' +
          item.title +
          "</h3>" +
          "<p>" +
          item.text +
          "</p>" +
          "</div>" +
          "</li>"
        );
      })
      .join("");

    var sec = document.createElement("section");
    sec.id = "rj-journey";
    sec.className = "rj-section rj-journey";
    sec.setAttribute("data-rj", "1");
    sec.innerHTML =
      '<div class="rj-container">' +
      '<div class="rj-head rj-reveal">' +
      '<span class="rj-eyebrow">Journey</span>' +
      '<h2 class="rj-h2 font-display">The work, in order.</h2>' +
      "</div>" +
      '<ol class="rj-timeline">' +
      items +
      "</ol>" +
      "</div>";
    anchor.parentNode.insertBefore(sec, anchor.nextSibling);
  }

  function ensureBeyond() {
    if (document.getElementById("rj-beyond")) return;
    var contact = document.getElementById("contact");
    if (!contact || !contact.parentNode) return;

    var cards = (CONFIG.beyond || [])
      .map(function (c, idx) {
        var link = c.link
          ? '<a class="rj-beyond__link" href="' +
            c.link +
            '" target="_blank" rel="noopener noreferrer">' +
            c.linkLabel +
            ' <span aria-hidden="true">↗</span></a>'
          : "";
        return (
          '<article class="rj-beyond__card rj-reveal" style="--rj-delay:' +
          idx * 90 +
          'ms">' +
          "<h3>" +
          c.title +
          "</h3>" +
          "<p>" +
          c.text +
          "</p>" +
          link +
          "</article>"
        );
      })
      .join("");

    var sec = document.createElement("section");
    sec.id = "rj-beyond";
    sec.className = "rj-section rj-beyond";
    sec.setAttribute("data-rj", "1");
    sec.innerHTML =
      '<div class="rj-container">' +
      '<div class="rj-head rj-reveal">' +
      '<span class="rj-eyebrow">Beyond the Work</span>' +
      '<h2 class="rj-h2 font-display">Off the clock. Still making.</h2>' +
      "</div>" +
      '<div class="rj-beyond__grid">' +
      cards +
      "</div>" +
      "</div>";
    contact.parentNode.insertBefore(sec, contact);
  }

  function reposRowsHtml(items) {
    return items
      .map(function (it, idx) {
        var desc = it.desc
          ? '<p class="rj-repos__desc">' + it.desc + "</p>"
          : "";
        var live = it.home
          ? '<a class="rj-repos__live" href="' + it.home + '" target="_blank" rel="noopener noreferrer">Live \u2197</a>'
          : "";
        var meta =
          '<div class="rj-repos__side">' +
          (it.lang ? '<span class="rj-repos__lang">' + it.lang + "</span>" : "") +
          (it.updated ? "<span>" + it.updated + "</span>" : "") +
          live +
          "</div>";
        return (
          '<div class="rj-repos__row rj-reveal" style="--rj-delay:' +
          (idx % 6) * 60 +
          'ms">' +
          '<a class="rj-repos__main" href="' +
          it.url +
          '" target="_blank" rel="noopener noreferrer">' +
          '<span class="rj-repos__titlerow">' +
          '<span class="rj-repos__name font-display">' +
          it.name +
          '</span><span class="rj-cta-arrow" aria-hidden="true">\u2192</span></span>' +
          desc +
          "</a>" +
          meta +
          "</div>"
        );
      })
      .join("");
  }

  function watchlistCardsHtml(wl, items) {
    return items
      .map(function (it, idx) {
        var note = it.note ? '<span class="rj-wl__note">&ldquo;' + it.note + "&rdquo;</span>" : "";
        return (
          '<a class="rj-wl__card rj-reveal" style="--rj-delay:' +
          (idx % 6) * 70 +
          'ms" href="' +
          wl.url +
          '" target="_blank" rel="noopener noreferrer">' +
          '<span class="rj-wl__frame">' +
          '<img src="' +
          it.img +
          '" alt="' +
          it.t +
          ' poster" loading="lazy" decoding="async" onerror="this.closest(\'.rj-wl__frame\').classList.add(\'is-fallback\');this.remove();">' +
          '<span class="rj-wl__ph" aria-hidden="true">' +
          it.t +
          "</span>" +
          '<span class="rj-wl__kind">' +
          it.k +
          "</span>" +
          "</span>" +
          '<span class="rj-wl__meta">' +
          '<span class="rj-wl__title">' +
          it.t +
          "</span>" +
          '<span class="rj-wl__sub">' +
          it.y +
          " \u00b7 " +
          it.g +
          "</span>" +
          note +
          "</span>" +
          "</a>"
        );
      })
      .join("");
  }

  /* ======================= EXTRAS (one section, four tabs) =============== */
  /* Photos, videos, repositories and the Off Course watchlist share a single
     section. One block is on screen at a time; the tab bar, the arrow buttons
     and Left/Right/Home/End move between them. Each block keeps a deep link:
     #rj-x-photos, #rj-x-videos, #rj-x-github, #rj-x-shows. */

  function videosPanelHtml() {
    var vids = CONFIG.videos || [];
    if (!vids.length) return "";
    var cards = vids
      .map(function (v, i) {
        var note = v.note ? '<span class="rj-vid__note">' + v.note + "</span>" : "";
        return (
          '<div class="rj-vid rj-reveal" style="--rj-delay:' +
          (i % 6) * 70 +
          'ms">' +
          '<div class="rj-vid__frame">' +
          '<video src="' +
          v.src +
          '" muted playsinline loop preload="metadata" aria-label="' +
          (v.title || "Vertical video") +
          '"></video>' +
          '<span class="rj-vid__badge" aria-hidden="true">\u25b6</span>' +
          "</div>" +
          '<div class="rj-vid__meta">' +
          '<span class="rj-vid__title">' +
          (v.title || "Untitled clip") +
          "</span>" +
          note +
          "</div></div>"
        );
      })
      .join("");
    return (
      '<p class="rj-panel__sub">Vertical clips \u2014 reels, shorts and one-take moments, best watched full-screen.</p>' +
      '<div class="rj-vids">' +
      cards +
      "</div>"
    );
  }

  function wireVideoCards(root) {
    var cards = (root || document).querySelectorAll(".rj-vid");
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        if (card.getAttribute("data-rj-vid-wired")) return;
        card.setAttribute("data-rj-vid-wired", "");
        var vid = card.querySelector("video");
        if (!vid) return;
        var badge = card.querySelector(".rj-vid__badge");
        var play = function () {
          var p = vid.play();
          if (p && p.catch) p.catch(function () {});
          if (badge) badge.classList.add("is-hidden");
        };
        var stop = function () {
          vid.pause();
          if (badge) badge.classList.remove("is-hidden");
        };
        card.addEventListener("mouseenter", play);
        card.addEventListener("mouseleave", stop);
        card.addEventListener("click", function () {
          if (vid.paused) play();
          else stop();
        });
      })(cards[i]);
    }
  }

  /* Every block that has content becomes a tab. Order is fixed: photos,
     videos, repositories, watchlist. */
  function extrasPanels() {
    var list = [];
    var gallery = galleryHtml();
    if (gallery) {
      list.push({
        key: "photos",
        id: "rj-x-photos",
        label: "Photos",
        count: (CONFIG.gallery || []).length,
        html:
          '<p class="rj-panel__sub">Photography and personal pieces \u2014 a growing archive of frames from behind the scenes and everyday life.</p>' +
          '<div class="rj-gallery">' + gallery + "</div>"
      });
    }

    var videos = videosPanelHtml();
    if (videos) {
      list.push({ key: "videos", id: "rj-x-videos", label: "Videos", count: (CONFIG.videos || []).length, html: videos });
    }

    var rp = CONFIG.repos || {};
    var repoItems = rp.items || [];
    if (repoItems.length) {
      list.push({
        key: "github",
        id: "rj-x-github",
        label: "GitHub",
        count: repoItems.length,
        html:
          '<p class="rj-panel__sub">' + (rp.sub || "") + "</p>" +
          '<div class="rj-repos__list">' + reposRowsHtml(repoItems) + "</div>"
      });
    }

    var wl = CONFIG.watchlist || {};
    var wlItems = wl.items || [];
    if (wlItems.length) {
      list.push({
        key: "shows",
        id: "rj-x-shows",
        label: "Off Course",
        count: wl.count || wlItems.length,
        html:
          '<div class="rj-panel__top">' +
            '<p class="rj-panel__sub">One watchlist, many feelings \u2014 shows, films and anime, ranked by vibe, not by rule.</p>' +
            '<a class="rj-watchlist__cta" href="' + (wl.url || "https://juwainhq.github.io/watchlist/") +
              '" target="_blank" rel="noopener noreferrer"><span>Open full watchlist</span>' +
              '<span class="rj-cta-arrow" aria-hidden="true">\u2197</span></a>' +
          "</div>" +
          '<div class="rj-watchlist__strip" aria-hidden="true"></div>' +
          '<div class="rj-watchlist__rail">' + watchlistCardsHtml(wl, wlItems) + "</div>" +
          '<div class="rj-watchlist__strip" aria-hidden="true"></div>' +
          '<div class="rj-watchlist__foot">' +
            '<span class="rj-watchlist__count">' + (wl.count || wlItems.length) + " titles</span>" +
            '<span class="rj-dot" aria-hidden="true"></span><span>TV</span>' +
            '<span class="rj-dot" aria-hidden="true"></span><span>Films</span>' +
            '<span class="rj-dot" aria-hidden="true"></span><span>Anime</span>' +
          "</div>"
      });
    }

    return list;
  }

  function buildExtras() {
    var panels = extrasPanels();
    if (!panels.length) return null;

    var sec = document.createElement("section");
    sec.id = "rj-extras";
    sec.className = "rj-section";
    sec.setAttribute("data-rj", "1");
    sec.setAttribute("aria-labelledby", "rj-extras-title");

    var tabs = panels
      .map(function (p, i) {
        return (
          '<button type="button" class="rj-tab" role="tab" id="rj-tab-' + p.key +
          '" aria-controls="' + p.id + '" aria-selected="' + (i === 0 ? "true" : "false") +
          '" tabindex="' + (i === 0 ? "0" : "-1") + '">' + p.label +
          '<span class="rj-tab__count">' + p.count + "</span></button>"
        );
      })
      .join("");

    var bodies = panels
      .map(function (p, i) {
        return (
          '<div class="rj-panel" id="' + p.id + '" role="tabpanel" aria-labelledby="rj-tab-' + p.key +
          '"' + (i === 0 ? "" : " hidden") + ' tabindex="0">' + p.html + "</div>"
        );
      })
      .join("");

    sec.innerHTML =
      '<div class="rj-container">' +
        '<div class="rj-head rj-reveal">' +
          '<span class="rj-eyebrow">Extras</span>' +
          '<div class="rj-head__row">' +
            '<h2 class="rj-h2 font-display" id="rj-extras-title">The fun stuff.</h2>' +
            '<p class="rj-head__sub">Photography, videos, code and the watchlist \u2014 everything that lives outside the work.</p>' +
          "</div>" +
        "</div>" +
        '<div class="rj-tabsbar rj-reveal">' +
          '<div class="rj-tabs" role="tablist" aria-label="Extras blocks">' + tabs + "</div>" +
          '<div class="rj-tabs__arrows">' +
            '<button type="button" class="rj-tabnav" data-rj-tabstep="-1" aria-label="Previous extras block">\u2190</button>' +
            '<button type="button" class="rj-tabnav" data-rj-tabstep="1" aria-label="Next extras block">\u2192</button>' +
          "</div>" +
        "</div>" +
        '<div class="rj-panels">' + bodies + "</div>" +
      "</div>";

    sec.__rjPanels = panels;
    return sec;
  }

  function ensureExtras(preferredKey) {
    if (!document.getElementById("about")) return; // home page only
    var anchor = document.getElementById("instagram") || document.getElementById("contact");
    if (!anchor || !anchor.parentNode) return;

    var existing = document.getElementById("rj-extras");
    var activeKey =
      preferredKey ||
      (existing && existing.getAttribute("data-rj-active")) ||
      "";

    var next = buildExtras();
    if (!next) return;

    // Nothing new arrived — keep the section that is already on the page.
    if (existing && existing.__rjPanels && existing.__rjPanels.length === next.__rjPanels.length) {
      return;
    }
    if (existing) existing.parentNode.removeChild(existing);
    anchor.parentNode.insertBefore(next, anchor);
    wireExtras(next, activeKey);
  }

  function wireExtras(sec, activeKey) {
    wireVideoCards(sec);
    wireWatchlistRail(sec);
    wireExtrasTabs(sec, activeKey);
    observeReveals();
  }

  function wireExtrasTabs(sec, activeKey) {
    var bar = sec.querySelector(".rj-tabs");
    if (!bar) return;
    var tabs = Array.prototype.slice.call(bar.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    var panels = tabs.map(function (t) {
      return document.getElementById(t.getAttribute("aria-controls"));
    });
    var current = 0;

    var show = function (index, opts) {
      opts = opts || {};
      if (!tabs.length) return;
      index = ((index % tabs.length) + tabs.length) % tabs.length;
      current = index;
      for (var i = 0; i < tabs.length; i++) {
        var on = i === index;
        tabs[i].setAttribute("aria-selected", on ? "true" : "false");
        tabs[i].setAttribute("tabindex", on ? "0" : "-1");
        if (!panels[i]) continue;
        if (on) panels[i].removeAttribute("hidden");
        else panels[i].setAttribute("hidden", "");
      }
      sec.setAttribute("data-rj-active", tabs[index].id.replace("rj-tab-", ""));
      if (opts.focus) tabs[index].focus();
      if (opts.hash) {
        try {
          history.replaceState(null, "", "#" + panels[index].id);
        } catch (e) {
          /* file:// or blocked history — the tab still works */
        }
      }
      // Blocks inside a hidden panel never intersected, so reveal them now.
      var panel = panels[index];
      if (!panel) return;
      setTimeout(function () {
        var rev = panel.querySelectorAll(".rj-reveal");
        for (var r = 0; r < rev.length; r++) {
          var el = rev[r];
          if (el.classList.contains("is-visible")) continue;
          var box = el.getBoundingClientRect();
          if (box.bottom > 0 && box.top < window.innerHeight) el.classList.add("is-visible");
        }
      }, 420);
    };

    var indexOfKey = function (key) {
      if (!key) return -1;
      for (var i = 0; i < tabs.length; i++) {
        if (tabs[i].id === "rj-tab-" + key || (panels[i] && panels[i].id === key)) return i;
      }
      return -1;
    };

    var hashKey = (location.hash || "").replace(/^#/, "");
    var start = indexOfKey(hashKey);
    if (start < 0) start = indexOfKey(activeKey);
    if (start < 0) start = 0;

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        show(i, { hash: true });
      });
      tab.addEventListener("keydown", function (e) {
        var key = e.key;
        if (key === "ArrowRight" || key === "ArrowLeft") {
          e.preventDefault();
          show(current + (key === "ArrowRight" ? 1 : -1), { focus: true, hash: true });
        } else if (key === "Home" || key === "End") {
          e.preventDefault();
          show(key === "Home" ? 0 : tabs.length - 1, { focus: true, hash: true });
        }
      });
    });

    var arrows = sec.querySelectorAll("[data-rj-tabstep]");
    for (var a = 0; a < arrows.length; a++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var step = parseInt(btn.getAttribute("data-rj-tabstep"), 10) || 1;
          show(current + step, { hash: true });
        });
      })(arrows[a]);
    }

    window.addEventListener("hashchange", function () {
      var key = (location.hash || "").replace(/^#/, "");
      var i = indexOfKey(key);
      if (i >= 0) show(i, {});
    });

    show(start, {});

    // A deep link to a hidden panel could not be scrolled to by the browser.
    if (start > 0) {
      setTimeout(function () {
        var box = sec.getBoundingClientRect();
        if (box.top > window.innerHeight || box.bottom < 0) {
          sec.scrollIntoView({ block: "start" });
        }
      }, 60);
    }
  }

  /* Drag-to-scroll a poster rail (touch scrolls natively). */
  function wireWatchlistRail(scope) {
    var rail = (scope || document).querySelector(".rj-watchlist__rail");
    if (!rail || rail.getAttribute("data-rj-wired") === "1") return;
    rail.setAttribute("data-rj-wired", "1");
    var down = false,
      startX = 0,
      startScroll = 0,
      moved = false;
    rail.addEventListener("pointerdown", function (e) {
      down = true;
      moved = false;
      startX = e.clientX;
      startScroll = rail.scrollLeft;
      rail.classList.add("is-dragging");
    });
    rail.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      rail.scrollLeft = startScroll - dx;
    });
    var release = function () {
      down = false;
      rail.classList.remove("is-dragging");
    };
    rail.addEventListener("pointerup", release);
    rail.addEventListener("pointerleave", release);
    // A drag shouldn't fire as a click.
    rail.addEventListener(
      "click",
      function (e) {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );
  }

  // Config can land after init (React caches Supabase late) — rebuild the
  // section so a late Videos / watchlist block gets its tab.
  function syncVideosBlock() {
    if (!CONFIG.videos || !CONFIG.videos.length) return;
    var sec = document.getElementById("rj-extras");
    if (sec && sec.querySelector("#rj-x-videos")) return;
    ensureExtras();
  }

  function ensureAvailability() {
    if (document.getElementById("rj-availability")) return;
    var contact = document.getElementById("contact");
    if (!contact || !contact.parentNode) return;
    var a = CONFIG.availability || {};

    var sec = document.createElement("section");
    sec.id = "rj-availability";
    sec.className = "rj-section rj-avail";
    sec.setAttribute("data-rj", "1");
    sec.innerHTML =
      '<div class="rj-container">' +
      '<div class="rj-avail__box rj-reveal">' +
      '<div class="rj-avail__meta">' +
      '<span class="rj-avail__dot" aria-hidden="true"></span>' +
      '<p class="rj-avail__line font-display">' +
      (a.line || "Available for select projects") +
      "</p></div>" +
      '<a class="rj-avail__cta" href="#contact"><span>' +
      (a.cta || "Start a Project") +
      '</span><span class="rj-cta-arrow" aria-hidden="true">→</span></a>' +
      "</div>" +
      "</div>";
    contact.parentNode.insertBefore(sec, contact);
  }

  function ensureProjectPager() {
    if (document.getElementById("rj-pager")) return;
    if (!/\/work\/project-\d+/.test(location.pathname)) return;
    var main = document.querySelector("main");
    if (!main) return;
    var m = location.pathname.match(/project-(\d+)/);
    var idx = m ? parseInt(m[1], 10) : 0;
    if (!idx || idx < 1 || idx > (CONFIG.pager || []).length) return;
    var titles = CONFIG.pager;
    var prevIdx = idx === 1 ? titles.length : idx - 1;
    var nextIdx = idx === titles.length ? 1 : idx + 1;
    var pad = function (n) {
      return n < 10 ? "0" + n : String(n);
    };

    var nav = document.createElement("nav");
    nav.id = "rj-pager";
    nav.className = "rj-pager";
    nav.setAttribute("data-rj", "1");
    nav.setAttribute("aria-label", "More projects");
    nav.innerHTML =
      '<a class="rj-pager__side rj-reveal" href="/portfolio/work/project-' +
      pad(prevIdx) +
      '">' +
      '<span class="rj-pager__label">Previous</span>' +
      '<span class="rj-pager__title font-display">' +
      titles[prevIdx - 1] +
      "</span>" +
      "</a>" +
      '<a class="rj-pager__all rj-reveal" href="/portfolio/work">All Projects</a>' +
      '<a class="rj-pager__side rj-pager__side--next rj-reveal" style="--rj-delay:90ms" href="/portfolio/work/project-' +
      pad(nextIdx) +
      '">' +
      '<span class="rj-pager__label">Next <span aria-hidden="true">→</span></span>' +
      '<span class="rj-pager__title font-display">' +
      titles[nextIdx - 1] +
      "</span>" +
      "</a>";
    main.appendChild(nav);
  }

  /* Safety net: React's entrance reveal for the hero CTA row (inline opacity:0)
     intermittently never flips, leaving the primary buttons invisible. If an
     element that starts hidden is still hidden inside the viewport after load,
     force it visible — in-viewport stuck nodes only, never scroll-below ones. */
  function ensureReveals() {
    var tries = 0;
    var force = function () {
      var nodes = document.querySelectorAll('[style]');
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        var inline = el.getAttribute('style') || '';
        if (!/opacity:\s*0(\s*;|\s*$)/.test(inline)) continue;
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight || r.width === 0) continue;
        if (parseFloat(getComputedStyle(el).opacity) < 0.99) {
          /* animation origin outranks !important author styles — neutralize it */
          el.style.setProperty('animation', 'none', 'important');
          el.style.setProperty('transition-delay', '0s', 'important');
          el.style.setProperty('opacity', '1', 'important');
        }
      }
    };
    /* React re-renders the hero subtree for a few seconds after hydration and
       clobbers one-shot inline fixes — retry until the writes survive. */
    var iv = setInterval(function () {
      force();
      if (++tries >= 16) clearInterval(iv);
    }, 500);
    window.addEventListener('scroll', function once() {
      window.removeEventListener('scroll', once);
      setTimeout(force, 400);
    }, { passive: true, once: true });
  }

  function syncSectionVisibility() {
    // Respect config: sections turned off (e.g. Highlights) stay out of the page.
    // Only ever hides — never unhides, so a server-side hide is never overridden.
    try {
      var raw = window.localStorage.getItem("site-config-v2");
      if (!raw) return;
      var parsed = JSON.parse(raw);
      var cfg = parsed && parsed.config ? parsed.config : parsed;
      var sections = (cfg && cfg.sections) || [];
      var hidden = false;
      for (var i = 0; i < sections.length; i++) {
        var s = sections[i];
        if (!s || s.visible !== false) continue;
        var el =
          document.getElementById(s.id) ||
          document.getElementById("rj-" + s.id);
        if (el) {
          el.style.display = "none";
          hidden = true;
        } else if (s.id === "highlights") {
          // legacy fallback: match by heading text
          var heading = (cfg && cfg.highlightsHeading) || "Selected Highlights";
          var h2s = document.querySelectorAll("h2");
          for (var j = 0; j < h2s.length; j++) {
            if ((h2s[j].textContent || "").indexOf(heading) !== -1) {
              var sec = h2s[j].closest("section");
              if (sec) { sec.style.display = "none"; hidden = true; }
              break;
            }
          }
        }
      }
      if (!hidden) return;
    } catch (e) {
      /* no config — leave the page as rendered */
    }
  }

  /* ======================= ORDER / HEADINGS / HEADER ======================= */

  /* Default page narrative: hook -> story -> proof -> path -> work block
     (Selected Work + Highlights) -> offer block (Services + How I Work) ->
     visuals (Photos + Instagram) -> side projects (Beyond, Repositories,
     Intermission) -> the ask -> contact. config.sections overrides this. */
  var SECTION_ORDER_DEFAULT = [
    "hero", "about", "rj-stats", "rj-journey", "work", "highlights",
    "services", "how-i-work", "rj-extras", "instagram", "rj-beyond",
    "rj-availability", "contact"
  ];

  function ensureSectionIds() {
    // Hero, Highlights and How I Work ship without ids (React never sets
    // them) — ids make them targetable by config order/visibility and the
    // scroll spy.
    var main = document.querySelector("main");
    if (!main) return;
    var kids = main.children;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].tagName === "SECTION") {
        if (!kids[i].id) kids[i].id = "hero";
        break;
      }
    }
    var marks = [
      { id: "highlights", text: "Highlights" },
      { id: "how-i-work", text: "How I Work" }
    ];
    for (var m = 0; m < marks.length; m++) {
      if (document.getElementById(marks[m].id)) continue;
      var h2s = document.querySelectorAll("main section h2");
      for (var j = 0; j < h2s.length; j++) {
        if ((h2s[j].textContent || "").indexOf(marks[m].text) !== -1) {
          var sec = h2s[j].closest("section");
          if (sec && !sec.id && sec.parentElement === main) { sec.id = marks[m].id; break; }
        }
      }
    }
  }

  function readSectionOrderConfig() {
    try {
      var raw = window.localStorage.getItem("site-config-v2");
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      var cfg = parsed && parsed.config ? parsed.config : parsed;
      if (cfg && Array.isArray(cfg.sections) && cfg.sections.length) {
        var ids = [];
        for (var i = 0; i < cfg.sections.length; i++) {
          var st = cfg.sections[i];
          if (st && st.id) ids.push(st.id);
        }
        return ids.length ? ids : null;
      }
    } catch (e) { /* corrupt config — fall back to default */ }
    return null;
  }

  function applySectionOrder() {
    var main = document.querySelector("main");
    if (!main) return;
    var orderIds = readSectionOrderConfig() || SECTION_ORDER_DEFAULT;
    var orig = [];
    var kids = main.children;
    for (var i = 0; i < kids.length; i++) if (kids[i].tagName === "SECTION") orig.push(kids[i]);
    if (orig.length < 2) return;
    var byId = {};
    for (var j = 0; j < orig.length; j++) if (orig[j].id) byId[orig[j].id] = orig[j];
    var listed = [];
    for (var k = 0; k < orderIds.length; k++) {
      var el = byId[orderIds[k]] || byId["rj-" + orderIds[k]];
      if (el && listed.indexOf(el) === -1) listed.push(el);
    }
    if (listed.length < 2) return;
    // Sections not named in config keep their original position relative to
    // the nearest section that IS named — partial/legacy lists can never fling
    // sections to the end of the page.
    var leading = [];
    var groups = [];
    var last = null;
    for (var m = 0; m < orig.length; m++) {
      var s = orig[m];
      if (listed.indexOf(s) !== -1) {
        last = { anchor: s, follow: [] };
        groups.push(last);
      } else if (last) {
        last.follow.push(s);
      } else {
        leading.push(s);
      }
    }
    var desired = leading.slice();
    for (var c = 0; c < listed.length; c++) {
      desired.push(listed[c]);
      for (var g = 0; g < groups.length; g++) {
        if (groups[g].anchor === listed[c]) {
          for (var f = 0; f < groups[g].follow.length; f++) desired.push(groups[g].follow[f]);
          break;
        }
      }
    }
    var changed = orig.length !== desired.length;
    for (var q = 0; !changed && q < desired.length; q++) if (orig[q] !== desired[q]) changed = true;
    if (!changed) return;
    // Rebuild: move sections to the end in order, then re-seat non-section
    // children (the marquee strip rides in front of About).
    var nonSections = [];
    for (var n = 0; n < kids.length; n++) {
      if (kids[n].tagName === "SECTION") continue;
      var nx = kids[n].nextElementSibling;
      while (nx && nx.tagName !== "SECTION") nx = nx.nextElementSibling;
      nonSections.push({ el: kids[n], next: nx });
    }
    for (var d = 0; d < desired.length; d++) main.appendChild(desired[d]);
    for (var ns = 0; ns < nonSections.length; ns++) {
      var it = nonSections[ns];
      if (it.next && it.next.parentElement === main) main.insertBefore(it.el, it.next);
      else main.appendChild(it.el);
    }
    if (window.__rjSpyResort) window.__rjSpyResort();
  }

  function armSectionOrder() {
    // Config can land late (React caches Supabase into localStorage after
    // fetch) — apply now, re-apply on a short schedule, first scroll, and
    // cross-tab saves. applySectionOrder is idempotent (skips when in order).
    applySectionOrder();
    [700, 1800, 3500, 6000].forEach(function (t) { setTimeout(applySectionOrder, t); });
    window.addEventListener("scroll", function once() {
      window.removeEventListener("scroll", once);
      setTimeout(applySectionOrder, 300);
    }, { passive: true, once: true });
    window.addEventListener("storage", function (e) {
      if (e.key === "site-config-v2" || e.key === "site-config-v1") {
        applySectionOrder();
        ensureNav();
        applyRjConfig();
        syncVideosBlock();
      }
    });
  }

  function ensureSectionHeadings() {
    // Services shipped with a tracked label only — promote it to the same
    // display heading every other section has. React owns the label, so it is
    // hidden (never removed) and re-hidden after re-renders.
    var services = document.getElementById("services");
    if (services) {
      var hasH2 = services.querySelector("h2");
      if (!hasH2) {
        var label = null;
        var spans = services.querySelectorAll("span");
        for (var i = 0; i < spans.length; i++) {
          if ((spans[i].textContent || "").trim() === "Services") { label = spans[i]; break; }
        }
        if (label && label.parentNode) {
          var h2 = document.createElement("h2");
          h2.className = "rj-h2 font-display rj-reveal";
          h2.textContent = "Services";
          label.parentNode.appendChild(h2);
          label.style.display = "none";
        }
      } else {
        var lbl = null;
        var sp = services.querySelectorAll("span");
        for (var k = 0; k < sp.length; k++) {
          if ((sp[k].textContent || "").trim() === "Services" && sp[k].parentElement && sp[k].parentElement.querySelector("h2")) {
            lbl = sp[k];
            break;
          }
        }
        if (lbl) lbl.style.display = "none";
      }
    }
    // Work's heading is already an h2 — the stylesheet promotes it to the
    // shared display scale (#work h2 rule).
  }

  function tagHeroCtas() {
    // Hero CTA links are React-owned; tag them structurally so the unified
    // display-CTA styles apply (and re-apply after config re-renders).
    var about = document.getElementById("about");
    if (!about) return;
    var el = about.previousElementSibling;
    while (el && el.tagName !== "SECTION") el = el.previousElementSibling;
    if (!el) return;
    var links = el.querySelectorAll("a.group");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.querySelector("span.h-px") || a.querySelector("svg")) {
        a.classList.add("rj-hero-cta");
      }
    }
  }

  function initHeaderState() {
    var hdr = document.querySelector("header");
    if (!hdr || hdr.getAttribute("data-rj-hdr")) return;
    hdr.setAttribute("data-rj-hdr", "1");
    var update = function () {
      hdr.classList.toggle("rj-scrolled", window.scrollY > 16);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* ============ FINISHING TOUCHES + ENGAGEMENT ========================== */

  function fixSubpageAnchors() {
    // Project pages ship the home-page anchor nav (#about, #services, …) but
    // those sections only exist on index — rewrite dead anchors to the
    // relative home URL (syncNavWorkLinks runs after this and keeps the
    // redundant #work entry hidden on subpages).
    if (!/\/work\/project-\d+(\.html)?$/.test(location.pathname)) return;
    var links = document.querySelectorAll('a[href^="#"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute("href") || "";
      if (href.length < 2) continue;
      var id = href.slice(1);
      var target = null;
      try { target = document.getElementById(id); } catch (e) {}
      if (target) continue;
      a.setAttribute("href", "../index.html#" + id);
    }
  }

  function ensurePageH1() {
    // Work index page tops out at an eyebrow <h2> — promote it to the page's
    // single <h1> (same look). React's node is hidden, never removed; the
    // heading we add is ours.
    var pageH1 = document.querySelector("h1");
    var workH1 = document.querySelector("#work h1");
    var workH2 = document.querySelector("#work h2");
    if (!pageH1) {
      if (!workH2 || workH1) return;
      var h1 = document.createElement("h1");
      h1.className = workH2.className.replace(/\breveal\b/g, "").trim();
      h1.textContent = workH2.textContent;
      workH2.style.display = "none";
      workH2.parentNode.insertBefore(h1, workH2);
    } else if (workH1 && workH2) {
      workH2.style.display = "none";
    }
  }

  function fixHeroHeadings() {
    // Hero name ships as two <h1> lines ("Juwain" / "Haque") — one heading
    // semantically: label the first with the full name, hide the second from
    // the accessibility tree. Attributes only, so hydration stays clean.
    var h1s = document.querySelectorAll("h1");
    if (h1s.length < 2) return;
    if (h1s[0].getAttribute("aria-label")) return;
    var full = (h1s[0].textContent + " " + h1s[1].textContent).replace(/\s+/g, " ").trim();
    h1s[0].setAttribute("aria-label", full);
    for (var i = 1; i < h1s.length; i++) h1s[i].setAttribute("aria-hidden", "true");
  }

  function fixPageTitle() {
    if (!/404\.html$/.test(location.pathname)) return;
    var t = "Page not found — Juwain Haque";
    if (document.title !== t) document.title = t;
    var og = document.querySelector('meta[property="og:title"]');
    if (og && og.getAttribute("content") !== t) og.setAttribute("content", t);
  }

  function rjToast(msg) {
    var t = document.querySelector(".rj-toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "rj-toast";
      t.setAttribute("role", "status");
      t.setAttribute("aria-live", "polite");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(t.__rjTimer);
    t.__rjTimer = setTimeout(function () { t.classList.remove("is-on"); }, 2800);
  }

  function copyText(txt, onOk) {
    var fallback = function () {
      var ta = document.createElement("textarea");
      ta.value = txt;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) onOk();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(onOk, fallback);
    } else {
      fallback();
    }
  }

  function ensureCopyEmail() {
    var link = document.querySelector('#contact a[href^="mailto:"]');
    if (!link) return;
    var sib = link.nextElementSibling;
    if (sib && sib.classList && sib.classList.contains("rj-copy")) return;
    var addr = (link.getAttribute("href") || "").replace(/^mailto:/, "");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rj-copy";
    btn.textContent = "Copy";
    btn.setAttribute("data-rj-email", addr);
    btn.setAttribute("aria-label", "Copy email address " + addr);
    link.parentNode.insertBefore(btn, link.nextSibling);
    if (window.__rjCopyWired) return;
    window.__rjCopyWired = true;
    document.addEventListener("click", function (e) {
      var el = e.target;
      if (!el || !el.closest) return;
      var b = el.closest(".rj-copy");
      if (!b) return;
      var email = b.getAttribute("data-rj-email");
      if (!email) return;
      copyText(email, function () {
        rjToast("Email copied — " + email);
        b.textContent = "Copied";
        setTimeout(function () { b.textContent = "Copy"; }, 2000);
      });
    });
  }

  function ensureProgress() {
    var bar = document.querySelector(".rj-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "rj-progress";
      bar.setAttribute("aria-hidden", "true");
      bar.innerHTML = "<i></i>";
      document.body.appendChild(bar);
    }
    if (window.__rjProgWired) return;
    window.__rjProgWired = true;
    var fill = bar.querySelector("i");
    var queued = false;
    var update = function () {
      queued = false;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 8 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      fill.style.transform = "scaleX(" + p + ")";
    };
    var schedule = function () {
      if (queued) return;
      queued = true;
      (window.requestAnimationFrame || setTimeout)(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    update();
  }

  function ensureSurprise() {
    // Work index only: a "Surprise me" jump into a random project.
    if (!/\/work(\.html)?$/.test(location.pathname)) return;
    if (document.querySelector(".rj-surprise")) return;
    var head = document.querySelector("#work h1, #work h2");
    if (!head || !head.parentNode) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rj-surprise";
    btn.setAttribute("aria-label", "Open a random project");
    btn.innerHTML = 'Surprise me <span class="rj-cta-arrow" aria-hidden="true">&rarr;</span>';
    btn.addEventListener("click", function () {
      var n = 1 + Math.floor(Math.random() * 7);
      location.href = "work/project-0" + n + ".html";
    });
    head.parentNode.appendChild(btn);
  }

  function wireKonami() {
    if (window.__rjKonami) return;
    window.__rjKonami = true;
    var seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    var idx = 0;
    document.addEventListener("keydown", function (e) {
      var tag = e.target && e.target.tagName;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag || "")) return;
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === seq[idx]) {
        idx++;
        if (idx === seq.length) {
          idx = 0;
          rjEgg();
        }
      } else {
        idx = k === seq[0] ? 1 : 0;
      }
    });
  }

  function rjEgg() {
    rjToast("You found the secret — thanks for playing \u2728");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var colors = ["#8fa0ff", "#a78bfa", "#f472b6"];
    for (var i = 0; i < 16; i++) {
      (function (i) {
        var d = document.createElement("span");
        d.className = "rj-spark";
        d.style.background = colors[i % colors.length];
        d.style.left = 50 + (Math.random() * 36 - 18) + "vw";
        d.style.top = 46 + (Math.random() * 16 - 8) + "vh";
        d.style.setProperty("--dx", Math.round(Math.random() * 180 - 90) + "px");
        d.style.setProperty("--dy", Math.round(-90 - Math.random() * 170) + "px");
        document.body.appendChild(d);
        setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1200);
      })(i);
    }
  }

  /* ======================= INIT =========================================== */

  var initTimer = null;

  function init() {
    if (!document.body) return;
    applyRjConfig();
    ensureSectionIds();
    ensureSectionHeadings();
    tagHeroCtas();
    initHeaderState();
    ensureAbout();
    ensureFeed();
    ensureNav();
    // Config can land late (React caches Supabase into localStorage) —
    // re-sync the header link so a stale cached navLinks never wins.
    [700, 1800, 3500].forEach(function (t) {
      setTimeout(function () {
        ensureNav(); applyRjConfig(); syncVideosBlock();
        fixSubpageAnchors(); syncNavWorkLinks();
        ensurePageH1(); fixHeroHeadings(); fixPageTitle();
        ensureCopyEmail(); ensureSurprise();
      }, t);
    });
    ensureSocials();
    ensureMarquee();
    ensureStats();
    ensureJourney();
    ensureBeyond();
    ensureExtras();
    ensureAvailability();
    ensureReveals();
    ensureProjectPager();
    armSectionOrder();
    syncSectionVisibility();
    ensureClock();
    ensureFooterYear();
    ensureThemeColor();
    ensureBackToTop();
    fixSubpageAnchors();
    syncNavWorkLinks();
    ensurePageH1();
    fixHeroHeadings();
    fixPageTitle();
    ensureCopyEmail();
    ensureProgress();
    ensureSurprise();
    wireKonami();
    wireGallery();
    observeReveals();
    initScrollSpy();
    // Navigated away from home? close any open viewer.
    if (lb && lb.classList.contains("is-open") && !document.getElementById("rj-extras")) {
      closeLightbox();
    }
  }

  function scheduleInit() {
    clearTimeout(initTimer);
    initTimer = setTimeout(init, 120);
  }

  function armObserver() {
    if (!("MutationObserver" in window)) return;
    var mo = new MutationObserver(scheduleInit);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("popstate", function () {
      setTimeout(init, 180);
    });
  }

  function start() {
    // Wait for React hydration to finish: all async chunks run before `load`,
    // plus a small margin.
    setTimeout(function () {
      init();
      armObserver();
    }, 250);
  }

  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
