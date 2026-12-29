/* Shared configuration, URL and media helpers for the static site and admin. */
(function () {
  "use strict";

  var DEFAULTS = window.PORTFOLIO_DEFAULTS || {};
  var BASE = "/portfolio";
  var SUPABASE_URL = "https://pqzjbvtkubgvaytofjop.supabase.co";
  // Publishable browser key only. Never put a secret/service-role key here.
  var SUPABASE_PUBLISHABLE_KEY = "sb_publishable_G3GxhiMtpaAPBKfdXb55pQ_204QXN2B";
  var THEMES = ["mischief", "timeline", "void", "monochrome"];
  var DIMENSIONS = {
    "images/work-1.jpg": [1440, 1800], "images/work-3.jpg": [1440, 1800],
    "images/work-4.jpg": [1350, 1687], "images/work-8.jpg": [1080, 1080],
    "images/work-8.webp": [1152, 1440], "images/work-8-square.webp": [1080, 1080],
    "images/work-9.webp": [1152, 1440], "images/work-10.webp": [1200, 1426],
    "images/work-11.webp": [1200, 1680], "images/work-12.webp": [1200, 1200],
    "images/gallery/portrait.webp": [900, 900]
  };
  var VARIANTS = {
    "images/work-1.jpg": ["images/work-1.avif", "images/work-1.webp"],
    "images/work-3.jpg": ["images/work-3.avif", "images/work-3.webp"],
    "images/work-4.jpg": ["images/work-4.avif", "images/work-4.webp"],
    "images/work-8.jpg": ["images/work-8-square.avif", "images/work-8-square.webp"],
    "images/work-8.webp": ["images/work-8.avif", "images/work-8.webp"],
    "images/work-9.webp": ["images/work-9.avif", "images/work-9.webp"],
    "images/work-10.webp": ["images/work-10.avif", "images/work-10.webp"],
    "images/work-11.webp": ["images/work-11.avif", "images/work-11.webp"],
    "images/work-12.webp": ["images/work-12.avif", "images/work-12.webp"],
    "images/gallery/portrait.webp": ["images/gallery/portrait.avif", "images/gallery/portrait.webp"]
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function isObject(value) {
    return value && typeof value === "object" && !Array.isArray(value);
  }

  function clone(value) {
    if (Array.isArray(value)) return value.map(clone);
    if (!isObject(value)) return value;
    var output = {};
    Object.keys(value).forEach(function (key) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") return;
      output[key] = clone(value[key]);
    });
    return output;
  }

  function merge(base, incoming) {
    if (!isObject(incoming)) return isObject(base) ? clone(base) : {};
    var output = isObject(base) ? clone(base) : {};
    Object.keys(incoming).forEach(function (key) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") return;
      var value = incoming[key];
      if (isObject(value) && isObject(output[key])) output[key] = merge(output[key], value);
      else output[key] = clone(value);
    });
    return output;
  }

  function normalizeTheme(value) {
    var theme = String(value || "mischief").toLowerCase();
    if (THEMES.indexOf(theme) !== -1) return theme;
    // Migrate the previous admin's names without losing a visitor's choice.
    if (["emerald", "ocean", "original"].indexOf(theme) !== -1) return "mischief";
    if (["sunset", "rose"].indexOf(theme) !== -1) return "timeline";
    if (theme === "black") return "monochrome";
    return "mischief";
  }

  function normalizeConfig(raw) {
    if (raw && raw.config && isObject(raw.config)) raw = raw.config;
    var config = merge(DEFAULTS, isObject(raw) ? raw : {});
    config.rj = merge(DEFAULTS.rj || {}, isObject(raw && raw.rj) ? raw.rj : {});
    config.rj.theme = normalizeTheme(config.rj.theme);
    ["projects", "services", "howIWorkSteps", "socials", "navLinks", "sections"].forEach(function (key) {
      if (!Array.isArray(config[key])) config[key] = Array.isArray(DEFAULTS[key]) ? DEFAULTS[key].slice() : [];
    });
    ["gallery", "journey", "beyond", "videos"].forEach(function (key) {
      if (!Array.isArray(config.rj[key])) config.rj[key] = Array.isArray(DEFAULTS.rj[key]) ? DEFAULTS.rj[key].slice() : [];
    });
    var defaultsBySlug = {};
    (DEFAULTS.projects || []).forEach(function (project) { defaultsBySlug[project.slug] = project; });
    config.projects = config.projects.filter(isObject).map(function (project) {
      var fallback = defaultsBySlug[project.slug] || {};
      var normalized = merge(fallback, project);
      if (!normalized.fallbackImage && fallback.fallbackImage) normalized.fallbackImage = fallback.fallbackImage;
      if (!Array.isArray(normalized.services)) normalized.services = [];
      if (normalized.gallery != null && !Array.isArray(normalized.gallery)) normalized.gallery = [];
      return normalized;
    });
    return config;
  }

  function readJson(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) { return null; }
  }

  function cachedConfig(preview) {
    if (preview) {
      var draft = readJson("rj-admin-draft");
      if (draft && draft.config) return normalizeConfig(draft.config);
    }
    var cached = readJson("site-config-v2") || readJson("site-config-v1");
    return cached ? normalizeConfig(cached) : normalizeConfig(null);
  }

  function load(preview) {
    var initial = cachedConfig(preview);
    var draft = preview ? readJson("rj-admin-draft") : null;
    if (draft && draft.config) return Promise.resolve(normalizeConfig(draft.config));
    return fetch(SUPABASE_URL + "/rest/v1/site_config?id=eq.1&select=config", {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
      cache: "no-store"
    }).then(function (response) {
      if (!response.ok) throw new Error("Configuration unavailable");
      return response.json();
    }).then(function (rows) {
      var remote = rows && rows[0] ? rows[0].config : null;
      var config = normalizeConfig(remote);
      try { window.localStorage.setItem("site-config-v2", JSON.stringify(remote || config)); } catch (error) {}
      return config;
    }).catch(function () {
      // Static defaults and the last published cache keep the site usable offline.
      return initial;
    });
  }

  function normalizedImage(value) {
    var source = String(value || "").replace(/\\/g, "/");
    if (/^https?:\/\//i.test(source) || source.indexOf("data:") === 0) return source;
    if (source.indexOf(BASE + "/") === 0) source = source.slice(BASE.length + 1);
    source = source.replace(/^\/+/, "");
    if (source.indexOf("work-") === 0) source = "images/" + source;
    return source;
  }

  function asset(value) {
    var source = String(value || "").replace(/\\/g, "/");
    if (/^https?:\/\//i.test(source) || source.indexOf("data:") === 0) return source;
    if (source.indexOf(BASE + "/") === 0) return source;
    source = source.replace(/^\/+/, "");
    if (source.indexOf("work-") === 0) source = "images/" + source;
    return BASE + "/" + source;
  }

  function safeUrl(value) {
    var url = String(value || "").trim();
    if (!url || url.indexOf("//") === 0) return "#";
    if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
    if (url.charAt(0) === "/" || url.charAt(0) === "#" || url.indexOf("./") === 0 || url.indexOf("../") === 0) return url;
    if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return "#";
    return url;
  }

  function projectHref(project) {
    if (project && project.href) return safeUrl(project.href);
    var slug = String(project && project.slug || "");
    if (/^project-0[1-7]$/.test(slug)) return BASE + "/work/" + slug + ".html";
    return BASE + "/work/project.html?slug=" + encodeURIComponent(slug);
  }

  function imageHtml(value, alt, className, eager, fallback) {
    var key = normalizedImage(value);
    var fallbackKey = fallback ? normalizedImage(fallback) : "";
    var source = asset(value);
    var loading = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
    var dimensions = DIMENSIONS[fallbackKey || key];
    var size = dimensions ? ' width="' + dimensions[0] + '" height="' + dimensions[1] + '"' : "";
    var fallbackAttrs = fallback && fallbackKey !== key ? ' data-fallback-src="' + escapeHtml(asset(fallback)) + '"' : "";
    var image = '<img src="' + escapeHtml(source) + '" alt="' + escapeHtml(alt) + '"' + size + fallbackAttrs + ' ' + loading + ' decoding="async">';
    if (VARIANTS[key] && !fallbackAttrs) {
      var variants = VARIANTS[key];
      return '<picture class="' + escapeHtml(className || "") + '"><source type="image/avif" srcset="' + escapeHtml(asset(variants[0])) + '"><source type="image/webp" srcset="' + escapeHtml(asset(variants[1])) + '">' + image + '</picture>';
    }
    return '<span class="image-frame ' + escapeHtml(className || "") + '">' + image + '</span>';
  }

  function projectCardHtml(project, index, eager) {
    var title = project.title || "Untitled project";
    var category = project.category || "Creative work";
    var gallery = Array.isArray(project.gallery) ? project.gallery : [];
    var hover = gallery.length ? gallery[0] : project.image;
    var href = safeUrl(projectHref(project));
    return '<article class="project-card reveal" data-project-card data-slug="' + escapeHtml(project.slug || "") + '" data-category="' + escapeHtml(category) + '">' +
      '<a class="project-card__link" href="' + escapeHtml(href) + '" aria-label="Open ' + escapeHtml(title) + ' case study">' +
      '<div class="project-card__media">' + imageHtml(project.image, title, "project-card__image", eager, project.fallbackImage) + imageHtml(hover, title + " — alternate view", "project-card__hover", false, hover === project.image ? project.fallbackImage : null) +
      '<span class="project-card__number">' + escapeHtml(project.number || String(index + 1).padStart(2, "0")) + '</span><span class="project-card__arrow" aria-hidden="true">↗</span></div>' +
      '<div class="project-card__meta"><div class="project-card__meta-top"><span>' + escapeHtml(category) + '</span><span>' + escapeHtml(project.year || "") + '</span></div><h3>' + escapeHtml(title) + '</h3><p>' + escapeHtml(project.description || "") + '</p></div></a></article>';
  }

  function visibleProjects(config, featuredOnly) {
    return (config.projects || []).filter(function (project) {
      return project && !project.hidden && (!featuredOnly || project.featured);
    });
  }

  window.PortfolioConfig = {
    defaults: DEFAULTS,
    themes: THEMES,
    supabaseUrl: SUPABASE_URL,
    supabasePublishableKey: SUPABASE_PUBLISHABLE_KEY,
    escapeHtml: escapeHtml,
    merge: merge,
    normalizeConfig: normalizeConfig,
    normalizeTheme: normalizeTheme,
    cachedConfig: cachedConfig,
    load: load,
    normalizedImage: normalizedImage,
    asset: asset,
    safeUrl: safeUrl,
    projectHref: projectHref,
    imageHtml: imageHtml,
    projectCardHtml: projectCardHtml,
    visibleProjects: visibleProjects
  };
})();
