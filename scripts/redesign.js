/* Juwain Haque — dependency-free visual behaviors.
   All content is escaped before it enters HTML. Existing static markup remains
   useful when JavaScript, Supabase, or IntersectionObserver is unavailable. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var BASE = "/portfolio";
  var api = window.PortfolioConfig;
  var defaults = window.PORTFOLIO_DEFAULTS || {};
  var current = api ? api.defaults : defaults;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  var revealObserver = null;
  var observed = new WeakSet();
  var menuOpen = false;
  var menuReturnFocus = null;
  var lightboxIndex = 0;
  var cursorCleanup = null;
  var cursorEnabled = false;
  var particleFrame = null;

  function $(selector, context) { return (context || doc).querySelector(selector); }
  function $$(selector, context) { return Array.prototype.slice.call((context || doc).querySelectorAll(selector)); }
  function esc(value) { return api ? api.escapeHtml(value) : String(value == null ? "" : value).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function asset(value) { return api ? api.asset(value) : String(value || ""); }
  function imageMime(value) {
    var path = String(value || "").split("?")[0].toLowerCase();
    if (/\.png$/.test(path)) return "image/png";
    if (/\.webp$/.test(path)) return "image/webp";
    if (/\.avif$/.test(path)) return "image/avif";
    if (/\.svg$/.test(path)) return "image/svg+xml";
    return "image/jpeg";
  }
  function safeUrl(value) { return api ? api.safeUrl(value) : String(value || "#"); }
  function projectHref(project) { return api ? api.projectHref(project) : "#"; }
  function normalizeConfig(raw) { return api ? api.normalizeConfig(raw) : defaults; }
  function imageHtml(value, alt, className, eager, fallback) { return api ? api.imageHtml(value, alt, className, eager, fallback) : '<span class="image-frame ' + esc(className || "") + '"><img src="' + esc(asset(value)) + '" alt="' + esc(alt) + '" loading="' + (eager ? "eager" : "lazy") + '" decoding="async"></span>'; }
  function setText(selector, value, context) { $$(selector, context).forEach(function (element) { element.textContent = value == null ? "" : String(value); }); }
  function storageGet(key) { try { return window.localStorage.getItem(key); } catch (error) { return null; } }
  function storageSet(key, value) { try { window.localStorage.setItem(key, value); } catch (error) {} }
  function externalAttrs(url) { return /^https?:/i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : ""; }
  function visibleProjects(featuredOnly) {
    var projects = Array.isArray(current.projects) ? current.projects : [];
    return projects.filter(function (project) { return project && !project.hidden && (!featuredOnly || project.featured); });
  }

  /* ------------------------------- themes ------------------------------- */
  function applyTheme(theme, persist) {
    theme = api ? api.normalizeTheme(theme) : "mischief";
    root.setAttribute("data-theme", theme);
    $$("[data-theme-select]").forEach(function (select) { select.value = theme; });
    var colors = { mischief: "#F5F5F0", timeline: "#160E08", void: "#08050F", monochrome: "#080808" };
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.content = colors[theme] || colors.mischief;
    if (persist) {
      storageSet("portfolio-theme", theme);
      storageSet("rj-theme", theme);
    }
    doc.dispatchEvent(new CustomEvent("portfolio:theme"));
  }

  function initializeTheme() {
    var stored = storageGet("portfolio-theme") || storageGet("rj-theme");
    if (!stored) {
      try {
        var preferences = JSON.parse(storageGet("rj-preferences") || "null");
        stored = preferences && preferences.theme;
      } catch (error) {}
    }
    applyTheme(stored || current.rj && current.rj.theme || "mischief", false);
    $$("[data-theme-select]").forEach(function (select) {
      select.addEventListener("change", function () { applyTheme(this.value, true); });
    });
  }

  function updateVariantButtons() {
    var enabled = root.getAttribute("data-variant") === "true";
    $$("[data-variant-toggle]").forEach(function (button) { button.textContent = enabled ? "Exit Variant Mode" : "Enter Variant Mode"; button.setAttribute("aria-pressed", String(enabled)); });
  }

  function initializeVariant() {
    var enabled = storageGet("portfolio-variant") === "true" || storageGet("rj-variant") === "true";
    root.setAttribute("data-variant", String(enabled));
    updateVariantButtons();
  }

  function toggleVariant() {
    var enabled = root.getAttribute("data-variant") !== "true";
    root.setAttribute("data-variant", String(enabled));
    storageSet("portfolio-variant", String(enabled));
    storageSet("rj-variant", String(enabled));
    updateVariantButtons();
    toast(enabled ? "Variant Mode: activated" : "Variant Mode: off");
  }

  /* ----------------------------- navigation ----------------------------- */
  function navigationUrl(value, home) {
    var url = String(value || "#").trim();
    var aliases = { "rj-stats": "about", "rj-journey": "timeline", "how-i-work": "process", "rj-extras": "archive", instagram: "archive", "rj-beyond": "archive", "rj-availability": "contact" };
    if (url.charAt(0) === "#") {
      var target = aliases[url.slice(1)] || url.slice(1);
      return home ? "#" + target : BASE + "/index.html#" + target;
    }
    if (["/work", "/work/", "work", "work/"].indexOf(url) !== -1) return BASE + "/work.html";
    if (url.indexOf(BASE + "/") === 0) return url;
    if (url.charAt(0) === "/") return BASE + url;
    return safeUrl(url);
  }

  function renderNavigation() {
    var home = doc.body.classList.contains("page-home") || doc.body.classList.contains("page-preview");
    var items = (current.navLinks || []).filter(function (item) { return item && item.showInNav !== false; });
    if (!items.length) items = [
      { label: "About", href: "#about", kind: "section" },
      { label: "Work", href: "#work", kind: "section" },
      { label: "Services", href: "#services", kind: "section" },
      { label: "Contact", href: "#contact", kind: "section" }
    ];
    var hasArchive = false;
    var html = items.map(function (item) {
      var url = navigationUrl(item.href, home);
      var archive = item.kind === "page" && url === BASE + "/work.html";
      hasArchive = hasArchive || archive;
      return '<a' + (archive ? ' class="archive-link"' : "") + ' href="' + esc(safeUrl(url)) + '">' + esc(item.label || "Link") + (archive ? ' <span aria-hidden="true">↗</span>' : "") + "</a>";
    }).join("");
    if (!hasArchive) html += '<a class="archive-link" href="' + BASE + '/work.html">Archive <span aria-hidden="true">↗</span></a>';
    $$(".desktop-nav, .mobile-nav").forEach(function (nav) { nav.innerHTML = html; });
  }

  function initializeNavigation() {
    var header = $("[data-header]");
    var progress = $("[data-scroll-progress]");
    function onScroll() {
      var max = Math.max(1, doc.documentElement.scrollHeight - window.innerHeight);
      if (progress) progress.style.transform = "scaleX(" + Math.min(1, Math.max(0, window.scrollY / max)) + ")";
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 16);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();

    var toggle = $("[data-menu-toggle]");
    var menu = $("[data-mobile-menu]");
    if (toggle && menu) {
      function setMenu(open) {
        menuOpen = open;
        menu.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
        doc.body.style.overflow = open ? "hidden" : "";
        if (open) {
          menuReturnFocus = doc.activeElement;
          var first = $("a", menu);
          if (first) first.focus();
        } else if (menuReturnFocus && menuReturnFocus.focus) menuReturnFocus.focus();
      }
      toggle.addEventListener("click", function () { setMenu(!menuOpen); });
      menu.addEventListener("click", function (event) { if (event.target.closest("a")) setMenu(false); });
      doc.addEventListener("keydown", function (event) { if (event.key === "Escape" && menuOpen) { setMenu(false); toggle.focus(); } });
      var desktop = window.matchMedia("(min-width: 901px)");
      if (desktop.addEventListener) desktop.addEventListener("change", function (event) { if (event.matches && menuOpen) setMenu(false); });
    }
    updateClock();
    window.setInterval(updateClock, 60000);
  }

  function updateClock() {
    var value = "Dhaka · Local time";
    try {
      value = "Dhaka · " + new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
    } catch (error) {}
    setText("[data-clock]", value);
  }

  /* ------------------------------- reveals ------------------------------ */
  function initializeReveals() {
    var elements = $$(".reveal, .timeline");
    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      elements.forEach(function (element) { element.classList.add("is-visible"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
            observed.delete(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    elements.forEach(function (element) {
      if (observed.has(element)) return;
      observed.add(element);
      revealObserver.observe(element);
    });
  }

  /* ------------------------------- projects ----------------------------- */
  function renderFilters(grid, projects) {
    var container = grid.parentElement && grid.parentElement.querySelector("[data-project-filters]");
    if (!container) return;
    var categories = [];
    projects.forEach(function (project) {
      var category = project.category || "Other";
      if (categories.indexOf(category) === -1) categories.push(category);
    });
    var buttons = ['<button type="button" class="filter-button is-active" data-filter="all" aria-pressed="true">All <span>' + String(projects.length).padStart(2, "0") + '</span></button>'];
    categories.forEach(function (category) {
      var count = projects.filter(function (project) { return (project.category || "Other") === category; }).length;
      buttons.push('<button type="button" class="filter-button" data-filter="' + esc(category) + '" aria-pressed="false">' + esc(category) + ' <span>' + String(count).padStart(2, "0") + '</span></button>');
    });
    container.innerHTML = buttons.join("");
    $$(".filter-button", container).forEach(function (button) {
      button.addEventListener("click", function () {
        var filter = button.getAttribute("data-filter");
        $$(".filter-button", container).forEach(function (item) {
          item.classList.toggle("is-active", item === button);
          item.setAttribute("aria-pressed", String(item === button));
        });
        var visible = 0;
        $$("[data-project-card]", grid).forEach(function (card) {
          var show = filter === "all" || card.getAttribute("data-category") === filter;
          card.hidden = !show;
          if (show) { visible++; card.classList.add("is-visible"); }
        });
        var empty = grid.parentElement.querySelector("[data-filter-empty]");
        if (empty) empty.hidden = visible > 0;
      });
    });
  }

  function refreshProjects() {
    $$("[data-project-grid]").forEach(function (grid) {
      var featuredOnly = grid.id === "home-grid";
      var projects = visibleProjects(featuredOnly);
      grid.innerHTML = projects.map(function (project, index) {
        return api ? api.projectCardHtml(project, index, index === 0) : '<article class="project-card"><a href="' + esc(projectHref(project)) + '"><h3>' + esc(project.title) + '</h3></a></article>';
      }).join("");
      renderFilters(grid, projects);
      var count = grid.parentElement && grid.parentElement.querySelector("[data-project-count]");
      if (count) count.textContent = String(projects.length).padStart(2, "0") + (featuredOnly ? " selected" : " projects");
      var empty = grid.parentElement && grid.parentElement.querySelector("[data-filter-empty]");
      if (empty) { empty.hidden = projects.length > 0; empty.textContent = projects.length ? "No projects in this branch of the archive." : "No published projects in this branch yet."; }
    });
    var highlights = $("[data-highlights]");
    if (highlights) {
      var items = visibleProjects(false).filter(function (project) { return project.highlight; }).slice(0, 3);
      var list = $(".highlights__list", highlights);
      if (list) list.innerHTML = items.map(function (project) {
        return '<a href="' + esc(safeUrl(projectHref(project))) + '"><span>' + esc(project.number || "") + '</span><b>' + esc(project.title) + '</b><i aria-hidden="true">↗</i></a>';
      }).join("");
      highlights.hidden = items.length === 0;
    }
    initializeReveals();
  }

  function initializeSurprise() {
    var button = $("[data-surprise]");
    if (!button) return;
    button.addEventListener("click", function () {
      var projects = visibleProjects(false);
      if (!projects.length) { toast("No published projects are available yet."); return; }
      var project = projects[Math.floor(Math.random() * projects.length)];
      window.location.href = projectHref(project);
    });
  }

  /* ------------------------------- case study --------------------------- */
  function setCaseField(key, value) {
    var field = $('[data-case-field="' + key + '"] p');
    if (!field) return;
    if (value) field.textContent = value;
    else field.innerHTML = '<span class="case-note">Not yet documented — this field can be completed through the admin dashboard.</span>';
  }

  function refreshProjectPage() {
    var page = $("[data-project-page]");
    if (!page) return;
    var slug = page.getAttribute("data-project-slug") || new URLSearchParams(window.location.search).get("slug") || "";
    var projects = visibleProjects(false);
    var project = projects.find(function (item) { return item.slug === slug; });
    var generic = $("[data-generic-project]", page);
    var caseSections = $$(".case-hero, .case-image, [data-case-content], [data-project-gallery], .related, .next-project", page);
    if (!project) {
      if (generic) { generic.hidden = false; var message = $("[data-generic-message]", generic); if (message) message.textContent = "Select a valid project slug to open its case study."; }
      caseSections.forEach(function (element) { element.hidden = true; });
      return;
    }
    if (generic) generic.hidden = true;
    caseSections.forEach(function (element) { element.hidden = false; });
    var index = projects.indexOf(project);
    doc.title = project.title + " — Juwain Haque";
    var description = project.description || project.title;
    var metaDescription = $('meta[name="description"]');
    if (metaDescription) metaDescription.content = description;
    setText("[data-project-title]", project.title, page);
    setText("[data-project-description]", description, page);
    setText("[data-project-kicker]", (project.category || "Creative work") + (project.year ? " / " + project.year : ""), page);
    setText("[data-project-category]", project.category, page);
    setText("[data-project-year]", project.year, page);
    setText("[data-project-services]", (project.services || []).join(", "), page);
    setText("[data-project-client]", project.client, page);
    setText("[data-project-overview]", project.overview || description, page);
    setCaseField("challenge", project.challenge || project.problem);
    setCaseField("approach", project.approach || project.idea);
    setCaseField("process", project.process);
    setCaseField("result", project.result);
    setCaseField("lessons", project.lessons);

    var mainImage = $("[data-project-image]", page);
    if (mainImage) {
      mainImage.hidden = !project.image;
      mainImage.innerHTML = project.image ? imageHtml(project.image, project.title, "", true, project.fallbackImage) : "";
    }
    var gallery = Array.isArray(project.gallery) ? project.gallery.filter(Boolean) : [];
    var galleryWrap = $("[data-project-gallery]", page);
    if (galleryWrap) {
      galleryWrap.hidden = gallery.length === 0;
      var galleryGrid = $("[data-case-gallery-grid]", galleryWrap);
      if (galleryGrid) galleryGrid.innerHTML = gallery.map(function (source, galleryIndex) {
        var title = project.title + " — view " + (galleryIndex + 2);
        return '<a href="' + esc(asset(source)) + '" data-lightbox-image="' + esc(asset(source)) + '" data-lightbox-title="' + esc(title) + '">' + imageHtml(source, title) + '</a>';
      }).join("");
    }
    var related = projects.filter(function (item) { return item.slug !== project.slug; }).slice(0, 2);
    var relatedList = $("[data-related-projects]", page);
    if (relatedList) relatedList.innerHTML = related.map(function (item) {
      return '<a href="' + esc(safeUrl(projectHref(item))) + '"><span>' + esc(item.number || item.category || "") + '</span><b>' + esc(item.title) + '</b><i aria-hidden="true">↗</i></a>';
    }).join("");
    var next = projects[(index + 1) % Math.max(projects.length, 1)];
    var nextLink = $("[data-next-project]", page);
    if (nextLink && next && next.slug !== project.slug) {
      nextLink.href = projectHref(next);
      setText("[data-next-project-title]", next.title, nextLink);
    }
    var canonical = $('link[rel="canonical"]');
    if (canonical && !page.getAttribute("data-project-slug")) canonical.href = "https://juwainhq.github.io/portfolio/work/project.html?slug=" + encodeURIComponent(slug);
  }

  /* -------------------------------- archive ----------------------------- */
  function galleryItem(item, index) {
    var source = typeof item === "string" ? item : item.src || item.image;
    var title = typeof item === "string" ? "Archive frame " + (index + 1) : item.caption || item.title || item.alt || "Archive frame";
    var alt = typeof item === "string" ? title : item.alt || title;
    return '<button type="button" class="gallery-item reveal" data-gallery-index="' + index + '" data-lightbox-image="' + esc(asset(source)) + '" data-lightbox-title="' + esc(title) + '" aria-label="Open photo: ' + esc(title) + '">' + imageHtml(source, alt) + '<span><b>' + String(index + 1).padStart(2, "0") + '</b>' + esc(title) + '</span></button>';
  }

  function ensureVideoPanel(count) {
    var tabs = $("[data-archive-tabs]");
    if (!tabs) return;
    var existingTab = $('[data-archive-tab="videos"]', tabs);
    var existingPanel = $("[data-archive-panel='videos']");
    if (count && !existingTab) {
      var button = doc.createElement("button");
      button.type = "button"; button.setAttribute("role", "tab"); button.setAttribute("data-archive-tab", "videos"); button.setAttribute("aria-controls", "archive-videos"); button.id = "tab-videos"; button.textContent = "Videos";
      var codeTab = $('[data-archive-tab="code"]', tabs);
      if (codeTab && codeTab.nextSibling) tabs.insertBefore(button, codeTab.nextSibling); else tabs.appendChild(button);
    }
    if (!count && existingTab) existingTab.remove();
    if (count && !existingPanel) {
      var codePanel = $("[data-archive-panel='code']");
      var panel = doc.createElement("div");
      panel.className = "archive-panel"; panel.id = "archive-videos"; panel.setAttribute("role", "tabpanel"); panel.setAttribute("data-archive-panel", "videos"); panel.setAttribute("aria-labelledby", "tab-videos"); panel.hidden = true;
      panel.innerHTML = '<div class="video-grid" data-video-grid></div>';
      if (codePanel && codePanel.nextSibling) codePanel.parentNode.insertBefore(panel, codePanel.nextSibling); else doc.querySelector("[data-archive]").appendChild(panel);
    }
    if (!count && existingPanel) existingPanel.remove();
  }

  function renderArchiveContent() {
    var rj = current.rj || {};
    var repoConfig = rj.repos || {};
    var instagramConfig = rj.instagram || {};
    var watchConfig = rj.watchlist || {};
    setText("[data-repo-heading]", repoConfig.heading || "Code, committed.");
    setText("[data-repo-sub]", repoConfig.sub || "");
    setText("[data-instagram-handle]", instagramConfig.handle || "");
    var instagramFollow = $("[data-instagram-follow]");
    if (instagramFollow) instagramFollow.href = safeUrl(instagramConfig.url || "#");
    setText("[data-watchlist-count]", watchConfig.count || "");
    var watchlistLink = $("[data-watchlist-link]");
    if (watchlistLink) watchlistLink.href = safeUrl(watchConfig.url || "#");
    setText("[data-availability-cta]", rj.availability && rj.availability.cta || "Start a Project");
    var availabilityLink = $("[data-availability-link]");
    if (availabilityLink) availabilityLink.href = "#contact";
    setText("[data-marquee-track]", ((rj.marquee && rj.marquee.items) || []).join(" · "));
    ensureVideoPanel(Array.isArray(rj.videos) ? rj.videos.length : 0);
    var gallery = $("[data-gallery-grid]");
    if (gallery) gallery.innerHTML = (rj.gallery || []).map(galleryItem).join("");
    var instagram = $("[data-instagram-grid]");
    if (instagram) {
      var profile = rj.instagram && rj.instagram.url || "#";
      instagram.innerHTML = (((rj.instagram || {}).posts) || []).map(function (post) {
        var href = safeUrl(post.href || profile);
        return '<a class="instagram-tile reveal" href="' + esc(href) + '"' + externalAttrs(href) + ' aria-label="View Instagram post">' + imageHtml(post.src || post.image, post.alt || post.title || "Instagram post") + '<span aria-hidden="true">↗</span></a>';
      }).join("");
    }
    var repos = $("[data-repo-list]");
    if (repos) {
      var repoData = rj.repos || {};
      var items = Array.isArray(repoData) ? repoData : repoData.items || [];
      repos.innerHTML = items.map(function (repo) {
        var href = safeUrl(repo.url || repo.home || "#");
        return '<a class="repo-row reveal" href="' + esc(href) + '"' + externalAttrs(href) + '><span><b>' + esc(repo.name || "Repository") + '</b><small>' + esc(repo.desc || repo.description || "") + '</small></span><span>' + esc(repo.lang || repo.language || "Code") + (repo.updated ? ' · ' + esc(repo.updated) : "") + '<i aria-hidden="true">↗</i></span></a>';
      }).join("");
    }
    var watch = $("[data-watch-rail]");
    if (watch) {
      var watchData = rj.watchlist || {};
      watch.innerHTML = (watchData.items || []).map(function (item) {
        var title = item.t || item.title || item.name || "Watchlist";
        var href = safeUrl(item.url || watchData.url || "#");
        var image = item.img || item.image || item.poster;
        return '<a class="watch-card reveal" href="' + esc(href) + '"' + externalAttrs(href) + '><span class="watch-card__image">' + imageHtml(image, title + " poster") + '<b>' + esc(item.k || item.type || item.genre || "Watch") + '</b></span><span><strong>' + esc(title) + '</strong><small>' + esc((item.y || item.year || "") + (item.g || item.genre ? " · " + (item.g || item.genre) : "")) + '</small></span></a>';
      }).join("");
    }
    var videos = $("[data-video-grid]");
    if (videos) videos.innerHTML = (rj.videos || []).map(function (video) {
      var source = asset(video.src || video.url || video.video || "");
      var poster = video.poster ? ' poster="' + esc(asset(video.poster)) + '"' : "";
      return '<article class="video-card reveal"><video controls playsinline preload="metadata"' + poster + ' aria-label="' + esc(video.title || "Portfolio video") + '"><source src="' + esc(source) + '">Your browser does not support embedded video.</video><h3>' + esc(video.title || "Portfolio film") + '</h3></article>';
    }).join("");
    var beyond = $("[data-beyond-grid]");
    if (beyond) beyond.innerHTML = (rj.beyond || []).map(function (item) {
      var href = item.link || item.url;
      return '<article class="beyond-card reveal"><h3>' + esc(item.title || item.name) + '</h3><p>' + esc(item.text || item.description || "") + '</p>' + (href ? '<a href="' + esc(safeUrl(href)) + '"' + externalAttrs(href) + '>' + esc(item.linkLabel || "Visit") + ' ↗</a>' : "") + '</article>';
    }).join("");
    initializeReveals();
  }

  function activateArchive(name) {
    var tabs = $("[data-archive-tabs]");
    if (!tabs) return;
    var buttons = $$("[data-archive-tab]", tabs);
    if (!buttons.some(function (button) { return button.getAttribute("data-archive-tab") === name; })) name = buttons[0] && buttons[0].getAttribute("data-archive-tab");
    buttons.forEach(function (button) {
      var active = button.getAttribute("data-archive-tab") === name;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });
    $$("[data-archive-panel]").forEach(function (panel) { panel.hidden = panel.getAttribute("data-archive-panel") !== name; });
    initializeReveals();
  }

  function initializeArchive() {
    var tabs = $("[data-archive-tabs]");
    if (!tabs || tabs.getAttribute("data-bound")) return;
    tabs.setAttribute("data-bound", "true");
    tabs.addEventListener("click", function (event) {
      var button = event.target.closest("[data-archive-tab]");
      if (button) activateArchive(button.getAttribute("data-archive-tab"));
    });
    tabs.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      var buttons = $$("[data-archive-tab]", tabs);
      var index = buttons.indexOf(doc.activeElement);
      if (index < 0) return;
      event.preventDefault();
      var next = (index + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next].focus(); activateArchive(buttons[next].getAttribute("data-archive-tab"));
    });
    var selected = $("[data-archive-tab][aria-selected='true']", tabs);
    activateArchive(selected ? selected.getAttribute("data-archive-tab") : "photos");
  }

  /* ------------------------------- content ------------------------------ */
  function renderFacts() {
    var facts = current.rj && current.rj.about && current.rj.about.facts || [];
    var list = $("[data-about-facts]");
    if (list) list.innerHTML = facts.map(function (fact) { return '<div><dt>' + esc(fact[0]) + '</dt><dd>' + esc(fact[1]) + '</dd></div>'; }).join("");
    var about = current.rj && current.rj.about;
    if (about && about.portrait) {
      var figure = $(".about__portrait");
      if (figure) figure.innerHTML = imageHtml(about.portrait, about.portraitAlt || "Portrait of Juwain Haque") + '<figcaption>' + esc(about.caption || "") + '</figcaption>';
    }
  }

  function renderTimeline() {
    var list = $("[data-timeline]");
    if (!list) return;
    list.innerHTML = (current.rj.journey || []).map(function (item) {
      return '<li class="timeline-item reveal"><span class="timeline-item__year">' + esc(item.year || "") + '</span><span class="timeline-item__node" aria-hidden="true"></span><div><h3>' + esc(item.title || item.role || "") + '</h3><p>' + esc(item.text || item.description || item.company || "") + '</p></div></li>';
    }).join("");
    initializeReveals();
  }

  function renderServicesAndProcess() {
    var services = $("[data-services]");
    if (services) services.innerHTML = (current.services || []).map(function (item) {
      return '<article class="service-card reveal"><span class="service-card__number">' + esc(item.number || "") + '</span><h3>' + esc(item.title || "") + '</h3><p>' + esc(item.description || "") + '</p></article>';
    }).join("");
    var process = $("[data-process]");
    if (process) process.innerHTML = (current.howIWorkSteps || []).map(function (item) {
      return '<li class="process-step reveal"><span>' + esc(item.number || "") + '</span><div><h3>' + esc(item.title || "") + '</h3><p>' + esc(item.description || "") + '</p></div></li>';
    }).join("");
    initializeReveals();
  }

  function renderStats() {
    var container = $("[data-stats]");
    if (!container) return;
    var rj = current.rj || {};
    var established = String(current.established || "").match(/20\d{2}/);
    var years = established ? new Date().getFullYear() - Number(established[0]) : null;
    var automatic = {
      projects: visibleProjects(false).length,
      services: (current.services || []).length,
      photos: (rj.gallery || []).length,
      years: years
    };
    var items = rj.stats && Array.isArray(rj.stats.items) ? rj.stats.items : [];
    container.innerHTML = items.map(function (item) {
      item = item || {};
      var raw = item.value;
      var value = raw == null || raw === "" || raw === "auto" ? automatic[item.auto] : raw;
      if (value == null || value === "") return "";
      if (typeof value === "number") value = String(Math.round(value)).padStart(2, "0");
      return '<div class="stat reveal"><strong>' + esc(value) + '</strong><span>' + esc(item.label || "") + '</span></div>';
    }).join("");
    initializeReveals();
  }

  function renderSocials() {
    var list = $("[data-social-list]");
    if (list) list.innerHTML = (current.socials || []).map(function (item) {
      var href = safeUrl(item.href);
      return '<a href="' + esc(href) + '"' + externalAttrs(href) + '><span>' + esc(item.platform || "Link") + '</span><b>' + esc(item.label || "") + '</b><i aria-hidden="true">↗</i></a>';
    }).join("");
    var recipient = current.contactFormRecipient || "";
    setText("[data-contact-email]", recipient);
    var email = $("[data-contact-email]"); if (email) email.href = "mailto:" + recipient;
    $$("[data-copy-email]").forEach(function (button) { button.setAttribute("data-copy-email", recipient); });
    var form = $("[data-portfolio-contact]"); if (form) form.action = "mailto:" + recipient;
  }

  function applySections() {
    var main = $("main#main");
    if (!main) return;
    var sections = Array.isArray(current.sections) ? current.sections : [];
    var aliases = { "rj-stats": "about", "rj-journey": "timeline", journey: "timeline", "how-i-work": "process", "rj-extras": "process", instagram: "process", "rj-beyond": "process", "rj-availability": "contact", highlights: "work" };
    var canonical = ["hero", "about", "timeline", "work", "services", "process", "contact"];
    var marked = $$("[data-section]", doc);

    // This attribute is separate from `hidden`: inactive archive panels must
    // remain inactive when a config refresh re-applies section visibility.
    marked.forEach(function (element) { element.removeAttribute("data-section-off"); });
    function matches(element, id) {
      if (element.getAttribute("data-section") === id) return true;
      return (element.getAttribute("data-section-aliases") || "").split(/\s+/).indexOf(id) !== -1;
    }
    sections.forEach(function (section) {
      if (!section || !section.id || section.visible !== false) return;
      var targets = marked.filter(function (element) { return matches(element, section.id); });
      // Legacy markup may only have the canonical ID. Prefer an exact marker;
      // never hide a whole parent merely because a nested section was renamed.
      if (!targets.length && aliases[section.id]) {
        targets = marked.filter(function (element) { return matches(element, aliases[section.id]); });
      }
      targets.forEach(function (element) { element.setAttribute("data-section-off", "true"); });
    });

    var order = [];
    sections.forEach(function (section) {
      if (!section || !section.id) return;
      var id = aliases[section.id] || section.id;
      if (canonical.indexOf(id) !== -1 && order.indexOf(id) === -1) order.push(id);
    });
    canonical.forEach(function (id) { if (order.indexOf(id) === -1) order.push(id); });
    var topLevel = Array.prototype.slice.call(main.children).filter(function (element) {
      return element.tagName === "SECTION" && element.hasAttribute("data-section");
    });
    var used = [];
    order.forEach(function (id) {
      var section = topLevel.find(function (element) { return element.getAttribute("data-section") === id; });
      if (section && used.indexOf(section) === -1) { main.appendChild(section); used.push(section); }
    });
    topLevel.forEach(function (section) { if (used.indexOf(section) === -1) main.appendChild(section); });
  }

  function renderMetadata() {
    var home = doc.body.classList.contains("page-home") || doc.body.classList.contains("page-preview");
    var name = String(current.name || "Juwain Haque").trim();
    var nameParts = name.split(/\s+/);
    setText("[data-site-name]", name);
    setText("[data-hero-name-first]", nameParts[0] || "Juwain");
    setText("[data-hero-name-last]", nameParts.slice(1).join(" ") || "Haque");
    setText("[data-hero-role]", current.tagline || current.role || "");
    setText("[data-hero-status]", current.heroStatusText || "");
    setText("[data-hero-button]", current.heroButtonText || "");
    setText("[data-hero-location]", current.location || "");
    setText("[data-established]", current.established || "");
    setText("[data-about-status]", current.aboutStatusText || "");
    setText("[data-work-footer-note]", current.workFooterNote || "");
    setText("[data-contact-heading]", current.contactHeading || "");
    setText("[data-footer-tagline]", current.footerTagline || "");
    setText("[data-footer-copyright]", current.footerCopyright || "");
    setText("[data-footer-year]", current.footerCopyright || "");
    setText("[data-footer-business-name]", current.footerBusinessName || current.name || "Juwain Haque");
    var topRight = Array.isArray(current.heroTopRight) ? current.heroTopRight : [];
    var bottomLeft = Array.isArray(current.heroBottomLeft) ? current.heroBottomLeft : [];
    [0, 1].forEach(function (index) {
      setText('[data-hero-top-right="' + index + '"]', topRight[index] || "");
      setText('[data-hero-bottom-left="' + index + '"]', bottomLeft[index] || "");
    });
    var target = current.heroButtonTarget;
    var targetHref = typeof target === "string" ? target : target && target.href;
    var heroLink = $("[data-hero-link]");
    if (heroLink) heroLink.href = navigationUrl(targetHref || "#work", home);
    var footerLink = $("[data-footer-business-link]");
    if (footerLink) footerLink.href = current.footerBusinessLink ? safeUrl(current.footerBusinessLink) : BASE + "/";
    var footerEmail = $("[data-footer-email]");
    if (footerEmail) footerEmail.href = "mailto:" + (current.contactFormRecipient || "");
    var favicon = $('link[rel~="icon"]');
    var faviconUrl = current.favicon ? safeUrl(current.favicon) : "";
    if (favicon && faviconUrl && faviconUrl !== "#") {
      favicon.href = asset(faviconUrl);
      favicon.type = imageMime(faviconUrl);
    }
    if (home) doc.title = name + " — Creative Designer & Business Consultant";
  }

  function renderConfig(config) {
    current = normalizeConfig(config);
    var rj = current.rj || {};
    if (!storageGet("portfolio-theme") && !storageGet("rj-theme")) applyTheme(rj.theme || "mischief", false);
    renderMetadata();
    setText("[data-about-heading]", current.aboutHeading || "");
    setText("[data-about-body]", current.aboutBody || "");
    setText("[data-work-heading]", current.workHeading || "");
    setText("[data-services-heading]", current.servicesHeading || "");
    setText("[data-process-heading]", current.howIWorkHeading || "");
    setText("[data-contact-title-line1]", current.contactTitleLine1 || "");
    setText("[data-contact-title-line2]", current.contactTitleLine2 || "");
    setText("[data-contact-intro]", (rj.availability && rj.availability.line || "Available for select projects") + ". Tell me what you are making, and I’ll take it from there.");
    setText("[data-contact-button]", current.contactSubmitText || "");
    renderNavigation(); renderFacts(); renderTimeline(); renderServicesAndProcess(); renderStats(); renderSocials(); renderArchiveContent(); applySections();
    refreshProjectPage(); refreshProjects(); initializeArchive();
  }

  /* ------------------------------- contact ------------------------------ */
  function fallbackCopy(value, done) {
    var input = doc.createElement("textarea");
    input.value = value; input.setAttribute("readonly", ""); input.style.position = "fixed"; input.style.opacity = "0";
    doc.body.appendChild(input); input.select();
    try { doc.execCommand("copy"); done(); } catch (error) { toast("Email: " + value); }
    input.remove();
  }

  function initializeContact() {
    doc.addEventListener("click", function (event) {
      var button = event.target.closest("[data-copy-email]");
      if (!button) return;
      var value = button.getAttribute("data-copy-email") || "";
      function done() { toast("Email address copied"); }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(value).then(done).catch(function () { fallbackCopy(value, done); });
      else fallbackCopy(value, done);
    });
    // contact.js owns delivery and its capture-phase submit handler. This
    // fallback is only for a failed/missing helper, never a second submit.
    $$("[data-portfolio-contact]").forEach(function (form) {
      if (window.PortfolioContact) return;
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        toast("Contact delivery is unavailable. Please use the email link.");
      });
    });
  }

  /* ------------------------------- secrets ------------------------------ */
  var toastTimer;
  function toast(message) {
    var element = $("[data-toast]");
    if (!element) return;
    element.textContent = message; element.hidden = false; element.classList.add("is-visible");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { element.classList.remove("is-visible"); setTimeout(function () { element.hidden = true; }, 300); }, 3600);
  }

  function openSecret() {
    var dialog = $("[data-secret-dialog]");
    if (!dialog) { toast("Secret archive unlocked: there are more stories in this timeline."); return; }
    if (typeof dialog.showModal === "function") { if (!dialog.open) dialog.showModal(); }
    else dialog.setAttribute("open", "");
  }

  function initializeSecrets() {
    var logoClicks = 0;
    var logoTimer;
    doc.addEventListener("click", function (event) {
      var logo = event.target.closest("[data-logo]");
      if (logo) {
        event.preventDefault(); logoClicks++; clearTimeout(logoTimer);
        if (logoClicks >= 5) { logoClicks = 0; openSecret(); return; }
        logoTimer = setTimeout(function () {
          if (logoClicks < 5) { logoClicks = 0; window.location.href = logo.href; }
        }, logoClicks === 1 ? 240 : 2200);
        return;
      }
      if (event.target.closest("[data-secret-symbol]")) { event.preventDefault(); openSecret(); return; }
      if (event.target.closest("[data-dialog-close]")) { var dialog = $("[data-secret-dialog]"); if (dialog) dialog.close(); return; }
      if (event.target.closest("[data-variant-toggle]")) { event.preventDefault(); toggleVariant(); return; }
      if (event.target.closest("[data-cursor-toggle]")) { event.preventDefault(); toggleCursor(); }
    });
    var dialog = $("[data-secret-dialog]");
    if (dialog) dialog.addEventListener("click", function (event) { if (event.target === dialog) dialog.close(); });
  }

  /* -------------------------------- cursor ------------------------------ */
  function updateCursorButton() {
    $$("[data-cursor-toggle]").forEach(function (button) { button.textContent = "Cursor: " + (cursorEnabled ? "on" : "off"); button.setAttribute("aria-pressed", String(cursorEnabled)); });
  }

  function toggleCursor() {
    cursorEnabled = !cursorEnabled;
    storageSet("portfolio-cursor", String(cursorEnabled));
    if (cursorEnabled) initializeCursor(); else if (cursorCleanup) cursorCleanup();
    updateCursorButton();
  }

  function initializeCursor() {
    if (cursorCleanup) cursorCleanup();
    cursorEnabled = true;
    if (reducedMotion.matches || !finePointer.matches) { updateCursorButton(); return; }
    var dot = doc.createElement("div"); dot.className = "cursor-dot"; dot.setAttribute("aria-hidden", "true");
    var ring = doc.createElement("div"); ring.className = "cursor-ring"; ring.setAttribute("aria-hidden", "true");
    doc.body.appendChild(dot); doc.body.appendChild(ring);
    var mouseX = -100, mouseY = -100, ringX = -100, ringY = -100, frame;
    function move(event) {
      mouseX = event.clientX; mouseY = event.clientY; dot.style.opacity = "1"; ring.style.opacity = "1";
      dot.style.transform = "translate(" + mouseX + "px," + mouseY + "px) translate(-50%,-50%)";
    }
    function loop() {
      ringX += (mouseX - ringX) * 0.16; ringY += (mouseY - ringY) * 0.16;
      ring.style.transform = "translate(" + ringX + "px," + ringY + "px) translate(-50%,-50%)";
      frame = window.requestAnimationFrame(loop);
    }
    function over(event) { if (event.target.closest("a, button")) { ring.style.width = "48px"; ring.style.height = "48px"; } }
    function out(event) { if (event.target.closest("a, button")) { ring.style.width = "30px"; ring.style.height = "30px"; } }
    window.addEventListener("mousemove", move, { passive: true });
    doc.addEventListener("mouseover", over); doc.addEventListener("mouseout", out);
    loop();
    cursorCleanup = function () {
      window.cancelAnimationFrame(frame); window.removeEventListener("mousemove", move);
      doc.removeEventListener("mouseover", over); doc.removeEventListener("mouseout", out);
      dot.remove(); ring.remove(); cursorCleanup = null;
    };
    updateCursorButton();
  }

  /* ------------------------------- lightbox ----------------------------- */
  function openLightbox(images, index) {
    if (!images.length) return;
    lightboxIndex = index;
    var dialog = doc.createElement("div"); dialog.className = "rj-lightbox"; dialog.setAttribute("role", "dialog"); dialog.setAttribute("aria-modal", "true"); dialog.setAttribute("aria-label", "Archive image viewer");
    dialog.innerHTML = '<button class="rj-lightbox__btn rj-lightbox__close" type="button" aria-label="Close image viewer">×</button><button class="rj-lightbox__btn rj-lightbox__prev" type="button" aria-label="Previous image">←</button><div class="rj-lightbox__stage"><img class="rj-lightbox__img" alt=""></div><button class="rj-lightbox__btn rj-lightbox__next" type="button" aria-label="Next image">→</button><div class="rj-lightbox__bar"><span class="rj-lightbox__title"></span><span class="rj-lightbox__count"></span></div>';
    doc.body.appendChild(dialog);
    var previousFocus = doc.activeElement;
    doc.body.style.overflow = "hidden";
    function show(nextIndex) {
      lightboxIndex = (nextIndex + images.length) % images.length;
      var source = images[lightboxIndex];
      var image = $(".rj-lightbox__img", dialog);
      image.src = source.getAttribute("data-lightbox-image");
      image.alt = source.getAttribute("data-lightbox-title") || $("img", source) && $("img", source).alt || "Archive image";
      $(".rj-lightbox__title", dialog).textContent = image.alt;
      $(".rj-lightbox__count", dialog).textContent = String(lightboxIndex + 1).padStart(2, "0") + " / " + String(images.length).padStart(2, "0");
    }
    function close() { dialog.remove(); doc.body.style.overflow = ""; doc.removeEventListener("keydown", onKey); if (previousFocus && previousFocus.focus) previousFocus.focus(); }
    function onKey(event) {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") show(lightboxIndex + 1);
      if (event.key === "ArrowLeft") show(lightboxIndex - 1);
      if (event.key === "Tab") { event.preventDefault(); $(".rj-lightbox__close", dialog).focus(); }
    }
    $(".rj-lightbox__close", dialog).addEventListener("click", close);
    $(".rj-lightbox__prev", dialog).addEventListener("click", function () { show(lightboxIndex - 1); });
    $(".rj-lightbox__next", dialog).addEventListener("click", function () { show(lightboxIndex + 1); });
    dialog.addEventListener("click", function (event) { if (event.target === dialog) close(); });
    doc.addEventListener("keydown", onKey); show(index); $(".rj-lightbox__close", dialog).focus();
  }

  function initializeLightbox() {
    doc.addEventListener("click", function (event) {
      var source = event.target.closest("[data-lightbox-image]");
      if (!source) return;
      event.preventDefault();
      var images = $$("[data-lightbox-image]").filter(function (element) {
        return !element.hidden && !element.closest("[hidden]") && window.getComputedStyle(element).display !== "none";
      });
      openLightbox(images, Math.max(0, images.indexOf(source)));
    });
  }

  /* ------------------------------- particles ---------------------------- */
  function initializeParticles() {
    var canvas = $("#particles");
    if (!canvas) return;
    var context = canvas.getContext("2d");
    if (!context) return;
    var particles = [], width = 0, height = 0, ratio = 1;
    function resize() {
      ratio = Math.min(window.devicePixelRatio || 1, 2); width = window.innerWidth; height = window.innerHeight;
      canvas.width = width * ratio; canvas.height = height * ratio; canvas.style.width = width + "px"; canvas.style.height = height + "px";
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      var count = Math.min(42, Math.floor(width / 34));
      particles = Array.from({ length: count }, function () { return { x: Math.random() * width, y: Math.random() * height, radius: Math.random() * 1.3 + .3, speed: Math.random() * .16 + .04, drift: Math.random() * .12 - .06, alpha: Math.random() * .4 + .12 }; });
    }
    function draw() {
      particleFrame = null;
      if (reducedMotion.matches || root.getAttribute("data-theme") === "monochrome") { context.clearRect(0, 0, width, height); return; }
      context.clearRect(0, 0, width, height);
      var color = getComputedStyle(root).getPropertyValue("--particle").trim();
      particles.forEach(function (particle) {
        particle.y -= particle.speed; particle.x += particle.drift;
        if (particle.y < -5) particle.y = height + 5; if (particle.x < -5) particle.x = width + 5; if (particle.x > width + 5) particle.x = -5;
        context.beginPath(); context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2); context.fillStyle = color; context.globalAlpha = particle.alpha; context.fill();
      });
      context.globalAlpha = 1;
      particleFrame = window.requestAnimationFrame(draw);
    }
    function restart() { if (particleFrame) window.cancelAnimationFrame(particleFrame); particleFrame = null; draw(); }
    resize(); draw();
    window.addEventListener("resize", function () { resize(); if (reducedMotion.matches || root.getAttribute("data-theme") === "monochrome") draw(); }, { passive: true });
    reducedMotion.addEventListener("change", restart);
    doc.addEventListener("portfolio:theme", restart);
  }

  /* -------------------------------- magnetic ---------------------------- */
  function initializeMagnetic() {
    if (!finePointer.matches || reducedMotion.matches) return;
    $$("[data-magnetic]").forEach(function (element) {
      if (element.getAttribute("data-magnetic-bound")) return;
      element.setAttribute("data-magnetic-bound", "true");
      element.addEventListener("pointermove", function (event) {
        var rect = element.getBoundingClientRect();
        var x = (event.clientX - rect.left - rect.width / 2) * 0.12;
        var y = (event.clientY - rect.top - rect.height / 2) * 0.18;
        element.style.transform = "translate(" + x + "px," + y + "px)";
      });
      element.addEventListener("pointerleave", function () { element.style.transform = ""; });
    });
  }

  /* --------------------------------- boot ------------------------------- */
  function start() {
    root.classList.add("js");
    initializeTheme(); initializeVariant(); initializeNavigation(); initializeSurprise(); initializeContact(); initializeSecrets(); initializeLightbox(); initializeParticles(); initializeMagnetic();
    var preview = doc.body.hasAttribute("data-preview");
    current = api ? api.cachedConfig(preview) : defaults;
    renderConfig(current);
    if (api && !preview) api.load(false).then(function (config) { renderConfig(config); });
    cursorEnabled = storageGet("portfolio-cursor") === "true";
    if (cursorEnabled) initializeCursor(); else updateCursorButton();
    // If a deferred script fails after adding .js, never leave content hidden.
    window.setTimeout(function () { $$(".reveal").forEach(function (element) { if (!element.classList.contains("is-visible") && element.getBoundingClientRect().top < window.innerHeight) element.classList.add("is-visible"); }); }, 1800);
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start); else start();
})();
