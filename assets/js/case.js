/* ==========================================================================
   case.js — project case study pages
   --------------------------------------------------------------------------
   One renderer for every project. The slug comes from data-slug (the seven
   pre-rendered files) or ?p=slug (projects created later in the admin).
   Fields the owner has not written yet are omitted rather than invented.
   ========================================================================== */
(function () {
  "use strict";

  var A = window.Archive;
  if (!A) return;
  var U = window.ArchiveUI;
  var esc = A.esc;

  function slugFromPage() {
    var fromAttr = document.body.getAttribute("data-slug");
    if (fromAttr) return fromAttr;
    return new URLSearchParams(location.search).get("p") || "";
  }

  function block(label, text) {
    if (!text || !String(text).trim()) return "";
    return (
      '<div class="case__body" data-reveal>' +
        '<div><p class="case__label">' + esc(label) + "</p></div>" +
        '<div class="case__text">' + A.paragraphs(text) + "</div>" +
      "</div>"
    );
  }

  function listBlock(label, title, items) {
    if (!items || !items.length) return "";
    return (
      '<div class="case__body" data-reveal>' +
        '<div><p class="case__label">' + esc(label) + "</p></div>" +
        '<div><div class="case__text"><h3>' + esc(title) + '</h3></div><div class="tag-list" style="margin-top:.9rem">' +
        items.map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("") +
        "</div></div>" +
      "</div>"
    );
  }

  function render(cfg) {
    var mount = document.querySelector("[data-mount]");
    if (!mount) return;
    var slug = slugFromPage();
    var project = A.projectBySlug(cfg, slug);
    var list = A.visibleProjects(cfg);
    var page = document.body.getAttribute("data-page");

    if (!project) {
      mount.innerHTML =
        '<header class="page-head"><div class="shell">' +
          '<span class="section__index">File not found</span>' +
          '<h1 class="page-head__title">Wrong<br>timeline.</h1>' +
          '<p class="lede" style="max-width:48ch">This file is not in the archive — the branch may have collapsed. The rest of the work is still filed.</p>' +
          '<div class="row mt-l"><a class="btn btn--gold" href="' + A.ROOT + 'work.html" data-magnetic>Back to the archive ' + U.icons.arrow + "</a>" +
          '<a class="btn btn--ghost" href="' + A.ROOT + '404.html">Visit branch 404</a></div>' +
        "</div></header>";
      if (U) U.toast("That file does not exist");
      return;
    }

    var idx = list.indexOf(project);
    var next = list[(idx + 1) % list.length] || project;
    var prev = list[(idx - 1 + list.length) % list.length] || project;
    var related = list.filter(function (p) {
      return p.slug !== project.slug && p.category === project.category;
    }).concat(list.filter(function (p) { return p.slug !== project.slug; })).slice(0, 3);

    var tools = (project.tools && project.tools.length ? project.tools : project.services) || [];
    var hasStory = project.problem || project.idea || project.process || project.result || project.lessons;
    var hero = A.assetUrl(project.image);
    var gallery = (project.gallery || []).map(function (g) {
      return '<img src="' + esc(A.assetUrl(g)) + '" alt="' + esc(project.title) + ' — artefact" loading="lazy" decoding="async" width="1200" height="1500">';
    }).join("");

    // head metadata
    var title = project.title + " — " + project.category + " · " + cfg.name;
    document.title = title;
    var desc = project.description ? project.description + " " : "";
    desc += project.category + " case study, " + (project.year || "") + " — " + cfg.name + ".";
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", desc);
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title);
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", desc);
    var ogImg = document.querySelector('meta[property="og:image"]');
    if (ogImg && /^https?:/.test(hero)) ogImg.setAttribute("content", hero);
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", location.origin + location.pathname);

    // structured data for search engines (existing fields only)
    var ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: project.title,
      description: project.description,
      dateCreated: String(project.year || ""),
      genre: project.category,
      url: location.origin + location.pathname,
      image: /^https?:/.test(hero) ? hero : location.origin + location.pathname.replace(/work\/[^/]*$/, "") + hero,
      creator: { "@type": "Person", name: cfg.name, url: location.origin + location.pathname.replace(/work\/[^/]*$/, "") }
    });
    document.head.appendChild(ld);

    mount.innerHTML =
      '<header class="page-head"><div class="shell">' +
        '<nav class="page-head__meta" aria-label="Breadcrumb"><a href="' + A.ROOT + 'index.html">Archive</a><span>/</span>' +
          '<a href="' + A.ROOT + 'work.html">Work</a><span>/</span><span>' + esc(project.number) + "</span></nav>" +
        '<h1 class="page-head__title">' + esc(project.title) + "</h1>" +
        '<p class="case__label" style="margin-top:1.6rem">Overview</p>' +
        '<p class="lede" style="max-width:56ch;margin-bottom:0">' + esc(project.description) + "</p>" +
        '<div class="page-head__meta" style="margin-top:1.4rem"><span>' + esc(project.category) + "</span><span>" + esc(project.year) + "</span>" +
        (project.client ? "<span>Client · " + esc(project.client) + "</span>" : "") + "<span>File " + esc(project.number) + "</span></div>" +
      "</div></header>" +
      '<article class="case"><div class="shell">' +
        '<div class="case__hero' + (project.fit === "contain" ? " is-contain" : "") + '" data-reveal="mask"><img src="' + esc(hero) + '" alt="' + esc(project.title) + '" width="1600" height="900" decoding="async"></div>' +
        '<dl class="case__meta" data-reveal>' +
          "<div><dt>Category</dt><dd>" + esc(project.category) + "</dd></div>" +
          "<div><dt>Year</dt><dd>" + esc(project.year) + "</dd></div>" +
          (project.client ? "<div><dt>Client</dt><dd>" + esc(project.client) + "</dd></div>" : "") +
          "<div><dt>File</dt><dd>" + esc(project.number) + " / " + esc(String(list.length).padStart(2, "0")) + "</dd></div>" +
        "</dl>" +
        block("The problem", project.problem) +
        block("The creative idea", project.idea) +
        block("Design & development", project.process) +
        block("The result", project.result) +
        block("Lessons learned", project.lessons) +
        listBlock("Tools", "Made with", tools) +
        (gallery ? '<div class="case__gallery" data-reveal>' + gallery + "</div>" : "") +
        (hasStory ? "" : '<p class="loading-note" style="padding-bottom:2rem">Full process notes for this file are still being written. The artefacts are the argument for now.</p>') +
        '<div class="case__nav">' +
          '<a href="' + esc(A.caseUrl(prev.slug)) + '"><span>Previous file</span><strong>' + esc(prev.title) + "</strong></a>" +
          '<a href="' + esc(A.caseUrl(next.slug)) + '"><span>Next file</span><strong>' + esc(next.title) + "</strong></a>" +
        "</div>" +
        (related.length ? '<div class="section__head mt-l" style="margin-bottom:1.2rem"><div><span class="section__index">Related</span><h2 class="h-md display">More from the archive.</h2></div></div>' +
          '<div class="case__more">' + related.map(function (p) {
            return '<a href="' + esc(A.caseUrl(p.slug)) + '"><img src="' + esc(A.assetUrl(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy" decoding="async" width="800" height="600"><span>' + esc(p.title) + " · " + esc(p.year) + "</span></a>";
          }).join("") + "</div>" : "") +
        '<div class="cta-band" style="margin-bottom:clamp(2rem,5vw,4rem)" data-reveal>' +
          '<div><h2>Next timeline.</h2><p>Tell me what you are building.</p></div>' +
          '<a class="btn btn--gold" href="' + A.ROOT + 'index.html#contact" data-magnetic>Start a project ' + U.icons.arrow + "</a>" +
        "</div>" +
      "</div></article>";

    // re-reveal + locks
    var nodes = mount.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach(function (n) { n.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
      nodes.forEach(function (n) { io.observe(n); });
    }
    document.body.classList.add("is-ready");
    if (page) document.body.setAttribute("data-page", "case");
  }

  if (U && typeof U.onConfig === "function") {
    U.onConfig(function (cfg) { render(cfg); });
  }
})();
