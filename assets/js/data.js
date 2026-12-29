/* ==========================================================================
   data.js — content model, defaults and loading
   --------------------------------------------------------------------------
   The site is static on GitHub Pages, so content comes from three places,
   in this order:
     1. a preview payload written by the admin (only with ?preview=1)
     2. the published config row in Supabase (public, read-only key)
     3. the defaults below (a snapshot, so the site still renders offline)

   The Supabase key below is a *publishable* key. It is designed to be public;
   every write is gated by row level security policies on the database.
   ========================================================================== */
(function () {
  "use strict";

  var SUPABASE_URL = "https://pqzjbvtkubgvaytofjop.supabase.co";
  var SUPABASE_KEY = "sb_publishable_G3GxhiMtpaAPBKfdXb55pQ_204QXN2B";
  var CACHE_KEY = "site-config-v2";
  var PREVIEW_KEY = "site-config-preview";

  var NOW_YEAR = new Date().getFullYear();
  var SINCE = 2022;
  var SPAN = "Selected Work " + SINCE + " — " + NOW_YEAR;
  var SINCE_LABEL = "Projects / " + SINCE + " — " + NOW_YEAR;

  var DEFAULTS = {
    name: "Juwain Haque",
    role: "Graphic Designer / Business Consultant",
    tagline: "Graphic Designer / Business Consultant",
    location: "Based in Dhaka · Working Worldwide",
    established: "Est. " + SINCE,
    favicon: "",
    heroStatusText: "Available for Projects",
    heroButtonText: "Explore My Work",
    heroButtonTarget: { href: "#work", kind: "section", label: "Work" },
    heroTopRight: ["Independent Practice", "Est. " + SINCE],
    heroBottomLeft: [SPAN, "Based in Dhaka · Working Worldwide"],
    aboutHeading: "I make brands impossible to ignore.",
    aboutBody:
      "I design identities that carry a point of view — marks, type systems and the print and digital pieces that hold them together. Every project starts with a conversation about what the brand is actually for, then moves through references, iterations and long nights until the answer feels inevitable.",
    aboutStatusText: "Available for select projects",
    workHeading: "Selected Work",
    workFooterNote: SINCE_LABEL,
    highlightsHeading: "Selected Highlights",
    servicesHeading: "Services",
    howIWorkHeading: "How I Work",
    contactHeading: "Get in Touch",
    contactTitleLine1: "Let's Work",
    contactTitleLine2: "Together.",
    contactSubmitText: "Send Message",
    contactSuccessMessage: "Message sent. I'll be in touch soon.",
    contactFormRecipient: "juwain.me@gmail.com",
    footerTagline: "Graphic Designer · Business Consultant",
    footerCopyright: "© " + NOW_YEAR + " All Rights Reserved",
    footerBusinessName: "Juwain Haque",
    footerBusinessLink: "https://juwainhaque.com",

    navLinks: [
      { label: "About", kind: "section", href: "#about", showInNav: true },
      { label: "Journey", kind: "section", href: "#rj-journey", showInNav: true },
      { label: "Work", kind: "section", href: "#work", showInNav: true },
      { label: "Services", kind: "section", href: "#services", showInNav: true },
      { label: "Archive", kind: "page", href: "work.html", showInNav: true },
      { label: "Contact", kind: "section", href: "#contact", showInNav: true }
    ],

    socials: [
      { platform: "instagram", label: "@ju.wa1nn", href: "https://instagram.com/ju.wa1nn" },
      { platform: "My Business", label: "Vindeshi", href: "https://vindeshimart.shop" },
      { platform: "email", label: "juwain.me@gmail.com", href: "mailto:juwain.me@gmail.com" }
    ],

    sections: [
      { id: "hero", label: "Hero", visible: true },
      { id: "about", label: "About", visible: true },
      { id: "rj-stats", label: "Stats", visible: true },
      { id: "rj-journey", label: "Creative Timeline", visible: true },
      { id: "work", label: "Featured Projects", visible: true },
      { id: "highlights", label: "Highlights", visible: false },
      { id: "services", label: "Skills & Services", visible: true },
      { id: "how-i-work", label: "Creative Process", visible: true },
      { id: "rj-extras", label: "Archive", visible: true },
      { id: "instagram", label: "Instagram", visible: true },
      { id: "rj-beyond", label: "Beyond", visible: true },
      { id: "rj-availability", label: "Availability", visible: true },
      { id: "contact", label: "Contact", visible: true }
    ],

    categories: [
      { id: "Visual Identity", label: "Visual Identity" },
      { id: "Creative Direction", label: "Creative Direction" },
      { id: "Editorial", label: "Editorial" },
      { id: "Photography", label: "Photography" }
    ],

    services: [
      { number: "01", title: "Graphic Design", description: "Brand identity, visual systems, marketing materials and creative direction." },
      { number: "02", title: "Brand Strategy", description: "Positioning, messaging, visual direction and brand development." },
      { number: "03", title: "Business Consulting", description: "Business strategy, customer experience, growth ideas and practical solutions." },
      { number: "04", title: "Creative Direction", description: "Building cohesive visual concepts and creative campaigns." }
    ],

    howIWorkSteps: [
      { number: "01", title: "Understand", description: "Understand the business, audience and problem." },
      { number: "02", title: "Define", description: "Turn the problem into a clear strategy and visual direction." },
      { number: "03", title: "Create", description: "Build a visual solution that looks strong and works for the business." }
    ],

    projects: [
      {
        number: "01", slug: "project-01", title: "Pixelated Kisses", category: "Visual Identity",
        year: "2025", client: "Me", layout: "featured", featured: true, highlight: true,
        description: "The Blur Between Heart and Havoc.",
        image: "https://pqzjbvtkubgvaytofjop.supabase.co/storage/v1/object/public/project-images/projects/1788444945752-pixeleted-finalt-dizifi.jpg",
        gallery: ["images/work-4.webp"], services: ["Photography Direction", "Visual Design"],
        problem: "", idea: "", process: "", result: "", lessons: "", tools: [], hidden: false
      },
      {
        number: "02", slug: "project-02", title: "Nocturne & Presence", category: "Creative Direction",
        year: "2024", client: "Myself", layout: "portrait", featured: true, highlight: true,
        description: "Atmosphere and mood captured through dynamic lighting and composition.",
        image: "https://pqzjbvtkubgvaytofjop.supabase.co/storage/v1/object/public/project-images/projects/1788444949595-juwain_bg_1731059053_3496699239710156990_61989713321-ggfu55.jpg",
        gallery: [], services: ["Creative Direction", "Visual Design"],
        problem: "", idea: "", process: "", result: "", lessons: "", tools: [], hidden: false
      },
      {
        number: "03", slug: "project-03", title: "Chest Pain", category: "Visual Identity",
        year: "2025", client: "And", layout: "portrait", featured: false,
        description: "An architectural manifestation of the song.",
        image: "https://pqzjbvtkubgvaytofjop.supabase.co/storage/v1/object/public/project-images/projects/1788444954045-img_2036-5i7f27.jpg",
        gallery: [], services: ["Brand Identity", "Visual Design"],
        problem: "", idea: "", process: "", result: "", lessons: "", tools: [], hidden: false
      },
      {
        number: "04", slug: "project-04", title: "neo-Grunge Experiment", category: "Creative Direction",
        year: "2024", client: "I", layout: "wide", featured: true,
        description: "High-energy poster layouts blending Y2K aesthetics with raw digital collage.",
        image: "https://pqzjbvtkubgvaytofjop.supabase.co/storage/v1/object/public/project-images/projects/1788444957741-juwain_bg_1737530318_3550984139833118298_61989713321-gofzq2.jpg",
        gallery: [], services: ["Editorial Design", "Visual Identity"],
        problem: "", idea: "", process: "", result: "", lessons: "", tools: [], hidden: false
      },
      {
        number: "05", slug: "project-05", title: "Visual Noise", category: "Creative Direction",
        year: "2026", client: "Juwain", layout: "portrait", featured: false,
        description: "Pushing digital artifacts, halftone patterns, and light manipulation.",
        image: "https://pqzjbvtkubgvaytofjop.supabase.co/storage/v1/object/public/project-images/projects/1788444961498-blue-blye-lzexji.jpg",
        gallery: [], services: ["Visual Design"],
        problem: "", idea: "", process: "", result: "", lessons: "", tools: [], hidden: false
      },
      {
        number: "06", slug: "project-06", title: "Frame that stores love and memories", category: "Visual Identity",
        year: "2023", client: "Juwain Haque", layout: "square", featured: false,
        description: "Had to add at least one actual project I guess.",
        image: "https://pqzjbvtkubgvaytofjop.supabase.co/storage/v1/object/public/project-images/projects/1788444965838-510594858_730240006174339_2068163545511316397_n-pkppup.jpg",
        gallery: [], services: ["Visual Design"],
        problem: "", idea: "", process: "", result: "", lessons: "", tools: [], hidden: false
      },
      {
        number: "07", slug: "project-07", title: "Poster Vault", category: "Visual Identity",
        year: "2021", client: "Juwain BG", layout: "gallery", featured: false,
        description: "A personal repository of unconstrained graphic explorations and artwork.",
        image: "https://pqzjbvtkubgvaytofjop.supabase.co/storage/v1/object/public/project-images/projects/1788448189948-juwain_bg_1729166239_3480821162798172907_61989713321-4vntt3.webp",
        gallery: [], services: ["Visual Design", "Art Direction"],
        problem: "", idea: "", process: "", result: "", lessons: "", tools: [], hidden: false
      }
    ],

    rj: {
      theme: "archive",
      videos: [],
      about: {
        portrait: "images/gallery/portrait.webp",
        portraitAlt: "Portrait of Juwain Haque",
        caption: "Juwain Haque — Dhaka, Bangladesh",
        facts: [
          ["Based in", "Dhaka, Bangladesh"],
          ["Practice", "Independent since 2022"],
          ["Working with", "Founders & teams worldwide"],
          ["Focus", "Identity, print & digital design"],
          ["Also", "Brand strategy & consulting"],
          ["Status", "Open for select projects", true]
        ]
      },
      journey: [
        { year: "2021", title: "Poster Vault begins", text: "A personal archive of unconstrained poster explorations — the visual voice starts here." },
        { year: "2022", title: "Independent practice", text: "The studio goes solo out of Dhaka. First brands, first clients — worldwide from day one." },
        { year: "2023", title: "Into the real world", text: "Identity work graduates from screen to street: print, packaging, places." },
        { year: "2024", title: "Creative direction", text: "Mood, lighting, high-energy poster systems — campaigns with a pulse." },
        { year: "2025", title: "Selected work", text: "Pixelated Kisses, Chest Pain, Visual Noise — identity, editorial and photography, side by side." }
      ],
      beyond: [
        { title: "Film Lab", text: "Night streets, grain, long exposures — the film photography practice behind the studio's eye.", link: "https://juwainhq.github.io/film-lab/", linkLabel: "Visit Film Lab" },
        { title: "Photography Direction", text: "Covers, campaigns and personal series — light chased on Dhaka's streets after dark." },
        { title: "Business First", text: "Every frame gets pressure-tested against the business it has to serve. Taste, plus math." }
      ],
      availability: { line: "Available for select projects", cta: "Start a Project" },
      stats: {
        items: [
          { value: "auto", auto: "projects", label: "Selected Projects" },
          { value: "auto", auto: "services", label: "Creative Services" },
          { value: "auto", auto: "photos", label: "Photographs" },
          { value: "auto", auto: "years", label: "Years Independent" }
        ]
      },
      marquee: {
        items: ["Juwain Haque", "Graphic Design", "Brand Strategy", "Business Consulting", "Creative Direction", "Dhaka · Working Worldwide"]
      },
      repos: {
        heading: "Code, committed.",
        sub: "Apps, tools and experiments — the repositories behind the live work.",
        items: [
          { name: "watchlist", url: "https://github.com/juwainhq/watchlist", home: "https://juwainhq.github.io/watchlist/", lang: "JavaScript", updated: "Dec 2026", desc: "The collection behind the Off Course rail — shows, films and anime sorted by feel, with a live admin." },
          { name: "nova", url: "https://github.com/juwainhq/nova", home: "https://juwainhq.github.io/nova/", lang: "JavaScript", updated: "Oct 2026", desc: "Voice-first personal assistant — browser speech recognition and in-browser neural speech." },
          { name: "LumaGrain", url: "https://github.com/juwainhq/LumaGrain", lang: "JavaScript", updated: "Sep 2026", desc: "Cinematic film grain, bloom and halation for Adobe Premiere Pro — a native-effects CEP panel." },
          { name: "film-lab", url: "https://github.com/juwainhq/film-lab", home: "https://juwainhq.github.io/film-lab", lang: "HTML", updated: "Oct 2026", desc: "Night streets, grain, long exposures — the film photography journal behind the studio's eye." },
          { name: "portfolio", url: "https://github.com/juwainhq/portfolio", home: "https://juwainhq.github.io/portfolio/", lang: "HTML", updated: "Dec 2026", desc: "This site — a hand-authored archive with a Supabase-backed editor." },
          { name: "mammi-biology-project", url: "https://github.com/juwainhq/mammi-biology-project", lang: "TypeScript", updated: "Oct 2026", desc: "HSC Biology Question Builder — exam papers from images to editable .docx, no backend required." },
          { name: "surviver", url: "https://github.com/juwainhq/surviver", lang: "HTML", updated: "Nov 2026", desc: "" },
          { name: "film", url: "https://github.com/juwainhq/film", lang: "JavaScript", updated: "Sep 2026", desc: "Built with Freebuff Cloud." }
        ]
      },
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
          { t: "Tsuki ga Kirei", y: "2017", g: "Drama · Romance", k: "Anime", img: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx98202-H6RtsIMZPALF.png" }
        ]
      },
      gallery: [
        { src: "images/gallery/g-1.webp", alt: "Always The Best poster featuring silver sports cars", caption: "Always The Best — Poster Series", w: 900, h: 1125 },
        { src: "images/gallery/g-2.webp", alt: "3607 night runners poster with white sports car", caption: "3607 — Night Runners", w: 900, h: 1125 },
        { src: "images/gallery/g-3.webp", alt: "Teal Nissan artwork titled This Is It", caption: "This Is It — Nissan", w: 900, h: 900 },
        { src: "images/gallery/g-4.webp", alt: "Chest Pain album cover artwork", caption: "Chest Pain — Cover Art", w: 900, h: 1260 },
        { src: "images/gallery/g-5.webp", alt: "Pixelated Kisses poster in red and black", caption: "Pixelated Kisses", w: 900, h: 1066 },
        { src: "images/gallery/g-6.webp", alt: "Black Nissan GT-R garage poster", caption: "Nissan GT-R — Poster Art", w: 900, h: 1125 }
      ],
      instagram: {
        handle: "@ju.wa1nn",
        url: "https://www.instagram.com/ju.wa1nn/",
        posts: [
          { src: "images/gallery/ig-1.webp", alt: "Always The Best — poster artwork", href: "" },
          { src: "images/gallery/ig-2.webp", alt: "3607 — night runners poster", href: "" },
          { src: "images/gallery/ig-3.webp", alt: "This Is It — teal Nissan artwork", href: "" },
          { src: "images/gallery/ig-4.webp", alt: "Chest Pain — cover artwork", href: "" },
          { src: "images/gallery/ig-5.webp", alt: "Pixelated Kisses — a million miles away", href: "" },
          { src: "images/gallery/ig-6.webp", alt: "Black Nissan GT-R garage poster", href: "" }
        ]
      }
    }
  };

  /* ---------------- helpers ---------------- */
  var IN_WORK_DIR = /\/work\/[^/]*$/.test(location.pathname);
  var ROOT = IN_WORK_DIR ? "../" : "";

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function assetUrl(p) {
    var s = String(p || "").trim();
    if (!s) return "";
    if (/^(https?:|data:|mailto:|#)/i.test(s)) return s;
    s = s.replace(/^\.?\//, "");
    return ROOT + s;
  }

  function paragraphs(text) {
    if (!text) return "";
    return String(text)
      .split(/\n{2,}/)
      .map(function (p) { return "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>"; })
      .join("");
  }

  function plain(text) {
    return String(text == null ? "" : text).replace(/\s+/g, " ").trim();
  }

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function isObj(v) { return v && typeof v === "object" && !Array.isArray(v); }

  function deepMerge(base, override) {
    if (Array.isArray(override)) return override.slice();
    if (!isObj(override)) return override === undefined ? base : override;
    var out = isObj(base) ? Object.assign({}, base) : {};
    Object.keys(override).forEach(function (k) {
      out[k] = isObj(override[k]) && isObj(base && base[k])
        ? deepMerge(base[k], override[k])
        : Array.isArray(override[k]) ? override[k].slice() : override[k];
    });
    return out;
  }

  function normalize(raw) {
    var cfg = deepMerge(DEFAULTS, isObj(raw) ? raw : {});
    // Never render a config the editor has half-written.
    if (!Array.isArray(cfg.projects)) cfg.projects = [];
    cfg.projects = cfg.projects.filter(function (p) { return isObj(p) && p.title; }).map(function (p, i) {
      p.number = p.number || ("0" + (i + 1)).slice(-2);
      p.slug = p.slug || ("project-" + ("0" + (i + 1)).slice(-2));
      p.category = p.category || "Uncategorised";
      if (!Array.isArray(p.gallery)) p.gallery = p.gallery ? [p.gallery] : [];
      if (!Array.isArray(p.services)) p.services = p.services ? [p.services] : [];
      if (!Array.isArray(p.tools)) p.tools = p.tools ? [p.tools] : [];
      p.hidden = p.hidden === true || p.published === false;
      return p;
    });
    if (!Array.isArray(cfg.sections) || !cfg.sections.length) cfg.sections = clone(DEFAULTS.sections);
    if (!Array.isArray(cfg.categories) || !cfg.categories.length) cfg.categories = clone(DEFAULTS.categories);
    if (!Array.isArray(cfg.navLinks)) cfg.navLinks = clone(DEFAULTS.navLinks);
    if (!Array.isArray(cfg.socials)) cfg.socials = clone(DEFAULTS.socials);
    if (!Array.isArray(cfg.services)) cfg.services = [];
    if (!Array.isArray(cfg.howIWorkSteps)) cfg.howIWorkSteps = [];
    if (!isObj(cfg.rj)) cfg.rj = clone(DEFAULTS.rj);
    if (!Array.isArray(cfg.rj.gallery)) cfg.rj.gallery = [];
    if (!isObj(cfg.rj.about)) cfg.rj.about = clone(DEFAULTS.rj.about);
    if (!Array.isArray(cfg.rj.journey)) cfg.rj.journey = [];
    return cfg;
  }

  function visibleProjects(cfg, includeHidden) {
    return cfg.projects.filter(function (p) { return includeHidden || !p.hidden; });
  }

  function featuredProjects(cfg) {
    var list = visibleProjects(cfg);
    var featured = list.filter(function (p) { return p.featured; });
    var rest = list.filter(function (p) { return !p.featured; });
    return featured.concat(rest).slice(0, 6);
  }

  function categoriesOf(cfg) {
    var seen = {};
    var out = [];
    (cfg.categories || []).forEach(function (c) {
      var name = typeof c === "string" ? c : c && (c.label || c.name || c.id);
      if (name && !seen[name]) { seen[name] = 1; out.push(name); }
    });
    visibleProjects(cfg).forEach(function (p) {
      if (p.category && !seen[p.category]) { seen[p.category] = 1; out.push(p.category); }
    });
    return out;
  }

  function caseUrl(slug) {
    var match = /^project-0(\d)$/.exec(slug || "");
    if (match) return ROOT + "work/" + slug + ".html";
    return ROOT + "work/case.html?p=" + encodeURIComponent(slug || "");
  }

  function projectBySlug(cfg, slug) {
    return cfg.projects.filter(function (p) { return p.slug === slug; })[0] || null;
  }

  function sortedJourney(cfg) {
    return (cfg.rj.journey || []).slice().sort(function (a, b) {
      return String(a.year || "").localeCompare(String(b.year || ""));
    });
  }

  function statsValues(cfg) {
    var projects = visibleProjects(cfg).length;
    var services = (cfg.services || []).length;
    var photos = (cfg.rj.gallery || []).length + (cfg.rj.instagram && cfg.rj.instagram.posts ? cfg.rj.instagram.posts.length : 0);
    var firstYear = null;
    cfg.projects.concat(cfg.rj.journey || []).forEach(function (p) {
      var y = parseInt(p.year, 10);
      if (y && (!firstYear || y < firstYear)) firstYear = y;
    });
    var years = firstYear ? Math.max(1, new Date().getFullYear() - firstYear) : 3;
    return { projects: projects, services: services, photos: photos, years: years };
  }

  /* ---------------- storage ---------------- */
  function readJSON(store, key) {
    try {
      var raw = store.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) { return null; }
  }

  function readPreview() {
    var payload = readJSON(window.localStorage, PREVIEW_KEY);
    if (!payload || !isObj(payload.config)) return null;
    if (payload.ts && Date.now() - payload.ts > 1000 * 60 * 60 * 6) return null;
    return payload.config;
  }

  /* ---------------- loading ---------------- */
  var cachedPublished = readJSON(window.localStorage, CACHE_KEY);

  function loadPublished() {
    var url = SUPABASE_URL + "/rest/v1/site_config?id=eq.1&select=config";
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 7000);
    return fetch(url, {
      headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY, Accept: "application/json" },
      signal: ctrl ? ctrl.signal : undefined,
      cache: "no-store"
    })
      .then(function (r) {
        if (!r.ok) throw new Error("config " + r.status);
        return r.json();
      })
      .then(function (rows) {
        var cfg = rows && rows[0] && rows[0].config;
        if (!cfg) throw new Error("empty config");
        try {
          window.localStorage.setItem(CACHE_KEY, JSON.stringify({ config: cfg, ts: Date.now() }));
        } catch (e) { /* private mode */ }
        return cfg;
      })
      .finally(function () { clearTimeout(timer); });
  }

  function bootstrap() {
    var params = new URLSearchParams(location.search);
    var wantsPreview = params.get("preview") === "1";
    var first = null;
    if (wantsPreview) {
      first = readPreview();
      if (first) return Promise.resolve(normalize(first));
    }
    if (cachedPublished && isObj(cachedPublished.config)) {
      first = normalize(cachedPublished.config);
    }
    return Promise.resolve(first || normalize(null));
  }

  window.Archive = {
    SUPABASE_URL: SUPABASE_URL,
    SUPABASE_KEY: SUPABASE_KEY,
    CACHE_KEY: CACHE_KEY,
    PREVIEW_KEY: PREVIEW_KEY,
    DEFAULTS: DEFAULTS,
    ROOT: ROOT,
    esc: esc,
    plain: plain,
    assetUrl: assetUrl,
    paragraphs: paragraphs,
    normalize: normalize,
    visibleProjects: visibleProjects,
    featuredProjects: featuredProjects,
    categoriesOf: categoriesOf,
    caseUrl: caseUrl,
    projectBySlug: projectBySlug,
    sortedJourney: sortedJourney,
    statsValues: statsValues,
    readPreview: readPreview,
    loadPublished: loadPublished,
    bootstrap: bootstrap
  };
})();
