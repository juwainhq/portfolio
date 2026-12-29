/* ==========================================================================
   site.js — rendering and interaction
   --------------------------------------------------------------------------
   Progressive enhancement: the pages ship a <noscript> summary, then this
   script renders the archive from the config and wires the interactions.
   All motion is opt-out via prefers-reduced-motion and disabled on touch.
   ========================================================================== */
(function () {
  "use strict";

  var A = window.Archive;
  var esc = A.esc;
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TOUCH = window.matchMedia("(hover: none)").matches;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function rafThrottle(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; fn(); });
    };
  }

  /* ---------------- toast ---------------- */
  var toastEl = null;
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2800);
  }

  /* ---------------- focus trap ---------------- */
  function trapFocus(container) {
    var sel = 'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';
    function onKey(e) {
      if (e.key !== "Tab") return;
      var items = $$(sel, container).filter(function (el) { return el.offsetParent !== null; });
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    container.addEventListener("keydown", onKey);
    return function () { container.removeEventListener("keydown", onKey); };
  }

  /* ---------------- icons ---------------- */
  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg>',
    arrowUpRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    mask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6c3 1 6 1 9 1s6 0 9-1v6c0 4-4 7-9 7S3 16 3 12Z"/><path d="M8 11h.01M16 11h.01"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.4 9.4 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 11 7-11 7z"/></svg>',
    sigil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.4"/><ellipse cx="12" cy="12" rx="2.9" ry="8.4"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/><path d="M12 1.4v2M12 20.6v2M1.4 12h2M20.6 12h2"/></svg>',
    mark: '<svg class="brand__mark" viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="26" stroke="currentColor" stroke-width="1.2" opacity=".55"/><circle cx="32" cy="32" r="17" stroke="currentColor" stroke-width="1.6" stroke-dasharray="66 24"/><ellipse cx="32" cy="32" rx="6" ry="17" stroke="currentColor" stroke-width="1.1" opacity=".8"/><circle cx="32" cy="32" r="2.2" fill="currentColor"/></svg>'
  };

  /* ---------------- theme ---------------- */
  var THEMES = ["archive", "atrium", "variant"];
  var THEME_LABELS = { archive: "Archive (night)", atrium: "Atrium (day)", variant: "Variant" };
  var variantUnlocked = false;

  function themeFromConfig(cfg) {
    var t = (cfg.rj && cfg.rj.theme) || "archive";
    if (THEMES.indexOf(t) === -1) {
      // legacy values from the previous theme set
      t = /black|ocean|emerald|original/i.test(t) ? "archive" : (/sunset|rose/i.test(t) ? "atrium" : "archive");
    }
    return t;
  }

  function applyTheme(name, persist) {
    if (THEMES.indexOf(name) === -1) name = "archive";
    if (name === "variant" && !variantUnlocked) name = "archive";
    document.documentElement.setAttribute("data-theme", name);
    if (persist) {
      try { localStorage.setItem("archive-theme", name); } catch (e) {}
    }
    $$("[data-theme-btn]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-theme-btn") === name ? "true" : "false");
    });
    var meta = $('meta[name="theme-color"]');
    if (meta) {
      var styles = getComputedStyle(document.documentElement);
      meta.setAttribute("content", (styles.getPropertyValue("--ink") || "#08080b").trim());
    }
  }

  function unlockVariant(silent) {
    if (variantUnlocked) return;
    variantUnlocked = true;
    var btn = $('[data-theme-btn="variant"]');
    if (btn) btn.hidden = false;
    if (!silent) {
      applyTheme("variant", true);
      toast("Variant mode unlocked — a branch that shouldn't exist");
    }
  }

  function wireTheme(cfg) {
    var stored = null;
    try { stored = localStorage.getItem("archive-theme"); } catch (e) {}
    var desired = stored || themeFromConfig(cfg);
    variantUnlocked = desired === "variant" || (function () {
      try { return localStorage.getItem("archive-variant") === "1"; } catch (e) { return false; }
    })();
    if (variantUnlocked) {
      var vb = $('[data-theme-btn="variant"]');
      if (vb) vb.hidden = false;
    }
    applyTheme(desired, false);
    $$("[data-theme-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = btn.getAttribute("data-theme-btn");
        if (next === "variant") {
          variantUnlocked = true;
          try { localStorage.setItem("archive-variant", "1"); } catch (e) {}
        }
        applyTheme(next, true);
      });
    });
  }

  /* ---------------- chrome ---------------- */
  function navItems(cfg) {
    var out = [];
    var seen = {};
    (cfg.navLinks || []).forEach(function (l) {
      if (!l || l.showInNav === false || !l.href) return;
      var href = String(l.href).trim();
      var label = String(l.label || "").trim();
      if (!label) return;
      if (/^\/?work(\.html)?\/?$/.test(href)) href = A.ROOT + "work.html";
      if (href.charAt(0) === "#" && document.body.getAttribute("data-page") !== "home") {
        href = A.ROOT + "index.html" + href;
      }
      var key = label.toLowerCase();
      if (seen[key]) return;
      seen[key] = 1;
      out.push({ label: label, href: href });
    });
    if (!out.some(function (l) { return /work\.html$/.test(l.href); })) {
      out.push({ label: "All work", href: A.ROOT + "work.html" });
    }
    return out;
  }

  var currentCfg = null;
  function buildChrome(cfg, opts) {
    opts = opts || {};
    currentCfg = cfg;
    var nav = navItems(cfg);
    var oldMobile = $(".mobile-nav");
    if (oldMobile) oldMobile.remove();
    var header = $(".site-header");
    if (header) {
      header.innerHTML =
        '<a class="brand" href="' + A.ROOT + 'index.html" aria-label="' + esc(cfg.name) + ' — home" data-brand>' +
          ICON.mark +
          '<span class="brand__dot" aria-hidden="true"></span>' +
          '<span>' + esc(cfg.name) + "</span>" +
        "</a>" +
        '<nav class="nav" aria-label="Primary">' +
          nav.slice(0, 6).map(function (l) {
            return '<a class="nav__link" href="' + esc(l.href) + '">' + esc(l.label) + "</a>";
          }).join("") +
        "</nav>" +
        '<div class="header-tools">' +
          '<div class="theme-switch" role="group" aria-label="Colour theme">' +
            '<button type="button" data-theme-btn="archive" aria-pressed="true" title="Archive (night)" aria-label="Archive night theme">' + ICON.moon + "</button>" +
            '<button type="button" data-theme-btn="atrium" aria-pressed="false" title="Atrium (day)" aria-label="Atrium day theme">' + ICON.sun + "</button>" +
            '<button type="button" data-theme-btn="variant" aria-pressed="false" hidden title="Variant" aria-label="Variant theme">' + ICON.mask + "</button>" +
          "</div>" +
          '<a class="icon-btn" href="' + A.ROOT + 'work.html" aria-label="Open the full archive" title="Full archive">' + ICON.arrowUpRight + "</a>" +
          '<button class="icon-btn menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobileNav" data-menu-toggle>' + ICON.menu + "</button>" +
        "</div>";
    }

    var brandLink = $("[data-brand]");
    if (brandLink) {
      var clicks = 0;
      var clickTimer = null;
      brandLink.addEventListener("click", function (e) {
        clicks++;
        clearTimeout(clickTimer);
        clickTimer = setTimeout(function () { clicks = 0; }, 1400);
        if (clicks === 5) {
          clicks = 0;
          e.preventDefault();
          openModal(secretArchiveHTML(currentCfg || cfg), "Secret archive");
          toast("You found the fifth branch");
        }
      });
    }

    var mobile = document.createElement("div");
    mobile.className = "mobile-nav";
    mobile.id = "mobileNav";
    mobile.setAttribute("aria-hidden", "true");
    mobile.innerHTML =
      '<div></div>' +
      '<nav class="mobile-nav__links" aria-label="Mobile">' +
        nav.map(function (l, i) {
          return '<a href="' + esc(l.href) + '" style="transition-delay:' + (90 + i * 45) + 'ms"><span>' + ("0" + (i + 1)).slice(-2) + "</span>" + esc(l.label) + "</a>";
        }).join("") +
      "</nav>" +
      '<div class="mobile-nav__theme"><span class="mono" style="color:var(--muted)">Theme</span>' +
        '<div class="theme-switch" role="group" aria-label="Colour theme">' +
          '<button type="button" data-theme-btn="archive" aria-pressed="true" aria-label="Archive night theme">' + ICON.moon + "</button>" +
          '<button type="button" data-theme-btn="atrium" aria-pressed="false" aria-label="Atrium day theme">' + ICON.sun + "</button>" +
          '<button type="button" data-theme-btn="variant" aria-pressed="false" hidden aria-label="Variant theme">' + ICON.mask + "</button>" +
        "</div></div>" +
      '<div class="mobile-nav__foot">' +
        '<a href="mailto:' + esc(cfg.contactFormRecipient) + '">' + esc(cfg.contactFormRecipient) + "</a>" +
        '<a href="' + A.ROOT + 'work.html">Archive</a>' +
        '<a href="' + A.ROOT + 'index.html#contact">Start a project</a>' +
        '<span>' + esc(cfg.location) + "</span>" +
      "</div>";
    document.body.appendChild(mobile);

    var toggle = $("[data-menu-toggle]");
    var closeMenu = function () {
      mobile.classList.remove("is-open");
      mobile.setAttribute("aria-hidden", "true");
      document.body.classList.remove("nav-open");
      if (toggle) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.innerHTML = ICON.menu;
        toggle.setAttribute("aria-label", "Open menu");
        toggle.focus();
      }
    };
    if (toggle) {
      var setToggle = function (open) {
        toggle.innerHTML = open ? ICON.close : ICON.menu;
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      };
      toggle.addEventListener("click", function () {
        var open = !mobile.classList.contains("is-open");
        mobile.classList.toggle("is-open", open);
        mobile.setAttribute("aria-hidden", open ? "false" : "true");
        document.body.classList.toggle("nav-open", open);
        setToggle(open);
        if (open) {
          var first = $("a", mobile);
          if (first) first.focus();
        }
      });
      mobile.__setToggle = setToggle;
    }
    mobile.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
      if (e.target === mobile) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobile.classList.contains("is-open")) closeMenu();
    });

    // footer
    var footer = $(".site-footer");
    if (footer) footer.innerHTML = footerHTML(cfg);
    wireFooter(cfg);
    return nav;
  }

  function updateChrome(cfg) {
    buildChrome(cfg);
  }

  function footerHTML(cfg) {
    var journey = A.sortedJourney(cfg);
    var years = journey.length ? journey.map(function (j) { return j.year; }) : ["2021", "2022", "2023", "2024", "2025"];
    var nodes = years.map(function (y, i) {
      return '<i class="' + (i === years.length - 1 ? "is-now" : "") + '" data-year="' + esc(y) + '"></i>';
    }).join("");
    var socials = (cfg.socials || []).filter(function (s) { return s && s.href; }).slice(0, 4);
    return (
      '<div class="shell">' +
        '<div class="footer__timeline" aria-hidden="true"><div class="footer__nodes">' + nodes + "</div></div>" +
        '<div class="footer__grid">' +
          "<div>" +
            '<div class="footer__name">' + esc(cfg.footerBusinessName || cfg.name) + "</div>" +
            '<div class="footer__tag">' + esc(cfg.footerTagline) + "</div>" +
          "</div>" +
          '<div class="footer__links">' +
            '<a href="' + A.ROOT + 'index.html">Home</a>' +
            '<a href="' + A.ROOT + 'work.html">Archive</a>' +
            '<a href="' + A.ROOT + 'index.html#about">About</a>' +
            '<a href="' + A.ROOT + 'index.html#contact">Contact</a>' +
            '<a href="' + A.ROOT + 'archive.html">Variant archive</a>' +
          "</div>" +
          '<div class="footer__legal">' +
            '<a href="mailto:' + esc(cfg.contactFormRecipient) + '">' + esc(cfg.contactFormRecipient) + "</a>" +
            socials.map(function (s) {
              return '<a href="' + esc(s.href) + '" rel="noopener"' + (/^https?:/.test(s.href) ? ' target="_blank"' : "") + ">" + esc(s.label || s.platform) + "</a>";
            }).join("") +
            "<span>" + esc(cfg.footerCopyright) + "</span>" +
          "</div>" +
        "</div>" +
        '<div class="footer__mark">' +
          "<span>" + esc(cfg.location) + "</span>" +
          '<a class="footer__sigil" href="' + A.ROOT + '404.html" data-sigil title="A branch that never happened">' + ICON.sigil + "<span>Branch 404</span></a>" +
          '<a href="' + A.ROOT + 'index.html#hero" class="link-arrow">Back to the portal</a>' +
        "</div>" +
      "</div>"
    );
  }

  function wireFooter(cfg) {
    var sigil = $("[data-sigil]");
    if (!sigil) return;
    sigil.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      document.body.classList.add("found-sigil");
      toast("Sequence detected: branch 404 is unstable");
      unlockVariant(true);
      setTimeout(function () { location.href = A.ROOT + "404.html"; }, 900);
    });
  }

  /* ---------------- hero ---------------- */
  function renderHero(cfg, index) {
    var name = String(cfg.name || "Juwain Haque").trim();
    var parts = name.split(/\s+/);
    var lines = parts.length > 1
      ? ['<span class="line"><span>' + esc(parts.slice(0, Math.ceil(parts.length / 2)).join(" ")) + "</span></span>",
         '<span class="line"><span><em>' + esc(parts.slice(Math.ceil(parts.length / 2)).join(" ")) + "</em></span></span>"]
      : ['<span class="line"><span>' + esc(name) + "</span></span>"];
    var chips = (cfg.services || []).slice(0, 4).map(function (s) {
      return '<span class="chip">' + esc(s.title) + "</span>";
    }).join("");
    var top = (cfg.heroTopRight || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("");
    var bottom = (cfg.heroBottomLeft || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("");
    var target = (cfg.heroButtonTarget && cfg.heroButtonTarget.href) || "#work";
    if (target.charAt(0) === "#" && document.body.getAttribute("data-page") !== "home") target = A.ROOT + "index.html" + target;

    return (
      '<section class="hero section--flush" id="hero" data-section="hero" aria-label="Introduction">' +
        '<div class="hero__field" aria-hidden="true"><canvas data-particles></canvas></div>' +
        '<div class="shell hero__grid">' +
          "<div>" +
            '<div class="hero__meta-top">' +
              '<span class="hero__status"><i></i>' + esc(cfg.heroStatusText) + "</span>" +
              top +
              '<span data-clock>—</span>' +
            "</div>" +
            '<h1 class="hero__name" aria-label="' + esc(name) + '">' + lines.join("") + "</h1>" +
            '<div class="hero__role">' +
              '<span>' + esc(cfg.role) + "</span>" +
              '<span class="sep" aria-hidden="true">/</span>' +
              "<span>" + esc(cfg.location) + "</span>" +
            "</div>" +
            '<p class="hero__intro">' + esc(cfg.aboutBody) + "</p>" +
            '<div class="hero__chips">' + chips + "</div>" +
            '<div class="hero__actions">' +
              '<a class="btn btn--gold" href="' + esc(target) + '" data-magnetic>' + esc(cfg.heroButtonText) + ICON.arrow + "</a>" +
              '<a class="btn btn--ghost" href="' + A.ROOT + 'index.html#contact" data-magnetic>Start a project ' + ICON.arrowUpRight + "</a>" +
            "</div>" +
          "</div>" +
          '<div class="portal-wrap">' +
            '<div class="portal" data-portal>' +
              '<div class="portal__orbit" aria-hidden="true"><i></i></div>' +
              '<div class="portal__ring" aria-hidden="true"></div>' +
              '<div class="portal__ring portal__ring--2" aria-hidden="true"></div>' +
              '<div class="portal__ring portal__ring--3" aria-hidden="true"></div>' +
              '<div class="portal__core" aria-hidden="true"></div>' +
              '<div class="portal__glyph" aria-hidden="true">' + ICON.sigil + "</div>" +
              '<div class="portal__caption">Temporal archive · open</div>' +
            "</div>" +
          "</div>" +
        "</div>" +
        '<div class="shell">' +
          '<div class="hero__bottom">' +
            '<a class="scroll-cue" href="#' + (index && index.nextId ? esc(index.nextId) : "about") + '"><span class="scroll-cue__rail" aria-hidden="true"></span>Scroll to explore</a>' +
            '<div class="hero__meta-bottom">' + bottom + "</div>" +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  /* ---------------- about ---------------- */
  function renderAbout(cfg, num) {
    var about = cfg.rj.about || {};
    var facts = (about.facts || []).map(function (f) {
      var label = f[0] || "";
      var value = f[1] || "";
      var live = f[2] === true;
      return "<div><dt>" + esc(label) + '</dt><dd class="' + (live ? "is-live" : "") + '">' + esc(value) + "</dd></div>";
    }).join("");
    var skillSet = [];
    (cfg.projects || []).forEach(function (p) {
      (p.services || []).forEach(function (s) { if (s && skillSet.indexOf(s) === -1) skillSet.push(s); });
    });
    (cfg.services || []).forEach(function (s) {
      if (s.title && skillSet.indexOf(s.title) === -1) skillSet.push(s.title);
    });
    var skills = skillSet.slice(0, 14).map(function (s) { return '<span class="chip">' + esc(s) + "</span>"; }).join("");
    var categories = A.categoriesOf(cfg).slice(0, 8).map(function (c) { return '<span class="chip">' + esc(c) + "</span>"; }).join("");

    return (
      '<section class="section" id="about" data-section="about" aria-labelledby="about-title">' +
        '<div class="shell">' +
          '<div class="section__head">' +
            '<div data-reveal><span class="section__index">' + num + " / About</span>" +
              '<h2 class="section__title display" id="about-title">' + esc(cfg.aboutHeading) + "</h2></div>" +
            '<div class="section__aside" data-reveal style="--d:120ms">' +
              '<p class="section__note">' + esc(cfg.aboutStatusText) + "</p>" +
              '<a class="link-arrow" href="#contact">Work with me</a>' +
            "</div>" +
          "</div>" +
          '<div class="about">' +
            '<figure class="about__portrait" data-reveal="mask">' +
              '<img src="' + esc(A.assetUrl(about.portrait)) + '" alt="' + esc(about.portraitAlt || "Portrait") + '" width="860" height="860" loading="lazy" decoding="async">' +
              "<figcaption><span>" + esc(about.caption) + "</span><span>Fig. 01</span></figcaption>" +
            "</figure>" +
            '<div class="about__copy">' +
              '<div class="about__body" data-reveal style="--d:80ms">' + A.paragraphs(cfg.aboutBody) + "</div>" +
              '<dl class="about__facts" data-reveal style="--d:140ms">' + facts + "</dl>" +
              '<div class="about__skills" data-reveal style="--d:200ms">' +
                "<h3>Skills in the archive</h3>" +
                '<div class="tag-list">' + skills + "</div>" +
                "<h3 style=\"margin-top:1.4rem\">Fields</h3>" +
                '<div class="tag-list">' + categories + "</div>" +
              "</div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  /* ---------------- stats ---------------- */
  function renderStats(cfg, num) {
    var auto = A.statsValues(cfg);
    var items = ((cfg.rj.stats && cfg.rj.stats.items) || []).map(function (s) {
      var value = s.value;
      if (s.auto === "projects" || value === "auto") value = auto[s.auto] != null ? auto[s.auto] : auto.projects;
      var numOnly = /^\d+$/.test(String(value));
      return '<div class="stat" data-reveal>' +
        '<div class="stat__num"' + (numOnly ? ' data-count="' + esc(value) + '"' : "") + ">" + (numOnly ? "0" : esc(value)) + "</div>" +
        '<span class="stat__label">' + esc(s.label) + "</span>" +
      "</div>";
    }).join("");
    return (
      '<section class="section" id="rj-stats" data-section="rj-stats" aria-label="Archive numbers" style="padding-block:clamp(2.4rem,6vw,4rem)">' +
        '<div class="shell"><div class="stats">' + items + "</div></div>" +
      "</section>"
    );
  }

  /* ---------------- timeline ---------------- */
  function renderTimeline(cfg, num) {
    var items = A.sortedJourney(cfg);
    if (!items.length) return "";
    var list = items.map(function (item, i) {
      return '<li class="timeline__item" data-reveal style="--d:' + (i * 70) + 'ms">' +
        '<span class="timeline__node" aria-hidden="true"></span>' +
        '<span class="timeline__branch" aria-hidden="true"></span>' +
        '<span class="timeline__year">' + esc(item.year) + "</span>" +
        '<div class="timeline__body"><h3>' + esc(item.title) + "</h3><p>" + esc(item.text) + "</p></div>" +
      "</li>";
    }).join("");
    var nav = items.map(function (item, i) {
      return '<button type="button" data-year-jump="' + i + '" aria-current="' + (i === items.length - 1 ? "true" : "false") + '">' + esc(item.year) + "</button>";
    }).join("");
    return (
      '<section class="section" id="rj-journey" data-section="rj-journey" aria-labelledby="journey-title">' +
        '<div class="shell">' +
          '<div class="section__head">' +
            '<div data-reveal><span class="section__index">' + num + " / Creative Timeline</span>" +
              '<h2 class="section__title display" id="journey-title">The work, in order.</h2></div>' +
            '<div class="section__aside" data-reveal style="--d:100ms"><p class="section__note">Every branch of the practice, from the first poster to the current roster. Pick a year to jump.</p>' +
            '<div class="timeline__nav" data-timeline-nav style="margin:0;padding:0">' + nav + "</div></div>" +
          "</div>" +
          '<div class="timeline" data-timeline>' +
            '<div class="timeline__rail" aria-hidden="true"><i></i></div>' +
            '<ol>' + list + "</ol>" +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  /* ---------------- work ---------------- */
  function workCard(p, i) {
    var layout = "work-card--" + (p.layout === "wide" ? "wide" : p.layout === "featured" ? "wide" : "tall");
    var img = A.assetUrl(p.image);
    return '<a class="work-card ' + layout + '" href="' + esc(A.caseUrl(p.slug)) + '" data-reveal data-project="' + esc(p.slug) + '" data-preview="' + esc(img) + '" style="--d:' + (i * 60) + 'ms">' +
      '<div class="work-card__frame' + (p.fit === "contain" ? " is-contain" : "") + '">' +
        '<img src="' + esc(img) + '" alt="' + esc(p.title) + " — " + esc(p.category) + '" loading="lazy" decoding="async" width="1200" height="900">' +
        '<span class="work-card__corner work-card__corner--tl" aria-hidden="true"></span>' +
        '<span class="work-card__corner work-card__corner--br" aria-hidden="true"></span>' +
        '<span class="work-card__tag">' + esc(p.category) + "</span>" +
        '<span class="work-card__hover" aria-hidden="true">Open case study</span>' +
      "</div>" +
      '<div class="work-card__body">' +
        '<span class="work-card__num">' + esc(p.number) + "</span>" +
        '<h3 class="work-card__title">' + esc(p.title) + "</h3>" +
        '<span class="work-card__meta">' + esc(p.year) + "</span>" +
        '<p class="work-card__desc">' + esc(p.description) + "</p>" +
      "</div>" +
    "</a>";
  }

  function renderWork(cfg, num) {
    var list = A.featuredProjects(cfg);
    var categories = [];
    list.forEach(function (p) {
      if (p.category && categories.indexOf(p.category) === -1) categories.push(p.category);
    });
    var filters = ['<button class="filter" type="button" data-filter="all" aria-pressed="true">All</button>']
      .concat(categories.map(function (c) {
        return '<button class="filter" type="button" data-filter="' + esc(c) + '" aria-pressed="false">' + esc(c) + "</button>";
      })).join("");
    return (
      '<section class="section" id="work" data-section="work" aria-labelledby="work-title">' +
        '<div class="shell">' +
          '<div class="section__head">' +
            '<div data-reveal><span class="section__index">' + num + " / Featured Projects</span>" +
              '<h2 class="section__title display" id="work-title">' + esc(cfg.workHeading) + "</h2></div>" +
            '<div class="section__aside" data-reveal style="--d:100ms">' +
              '<p class="section__note">' + esc(cfg.workFooterNote) + " — case studies, process notes and the final artefacts.</p>" +
              '<a class="link-arrow" href="' + A.ROOT + 'work.html">See the full archive</a>' +
            "</div>" +
          "</div>" +
          '<div class="filters" data-filters role="group" aria-label="Filter projects by category">' + filters + "</div>" +
          '<div class="work-grid" data-work-grid>' + list.map(workCard).join("") +
            '<p class="work-empty" data-work-empty hidden>No projects in this branch — yet.</p>' +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderHighlights(cfg, num) {
    var list = A.visibleProjects(cfg).filter(function (p) { return p.highlight; });
    if (!list.length) return "";
    var rows = list.map(function (p, i) {
      return '<a class="service" href="' + esc(A.caseUrl(p.slug)) + '" data-reveal style="--d:' + (i * 60) + 'ms">' +
        '<span class="service__num">' + esc(p.number) + "</span>" +
        '<h3 class="service__title">' + esc(p.title) + "</h3>" +
        '<p class="service__desc">' + esc(p.category) + " · " + esc(p.year) + "</p>" +
        '<span class="service__arrow" aria-hidden="true">' + ICON.arrowUpRight + "</span>" +
      "</a>";
    }).join("");
    return (
      '<section class="section" id="highlights" data-section="highlights" aria-labelledby="highlights-title">' +
        '<div class="shell">' +
          '<div class="section__head"><div data-reveal><span class="section__index">' + num + " / Highlights</span>" +
            '<h2 class="section__title display" id="highlights-title">' + esc(cfg.highlightsHeading) + "</h2></div>" +
            '<div class="section__aside" data-reveal><p class="section__note">The files worth opening first.</p></div></div>' +
          '<div class="services">' + rows + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  /* ---------------- services & process ---------------- */
  function renderServices(cfg, num) {
    var services = (cfg.services || []).map(function (s, i) {
      return '<a class="service" href="#contact" data-reveal style="--d:' + (i * 60) + 'ms">' +
        '<span class="service__num">' + esc(s.number || ("0" + (i + 1)).slice(-2)) + "</span>" +
        '<h3 class="service__title">' + esc(s.title) + "</h3>" +
        '<p class="service__desc">' + esc(s.description) + "</p>" +
        '<span class="service__arrow" aria-hidden="true">' + ICON.arrowUpRight + "</span>" +
      "</a>";
    }).join("");
    var tools = [];
    (cfg.projects || []).forEach(function (p) {
      (p.tools || []).concat(p.services || []).forEach(function (t) {
        if (t && tools.indexOf(t) === -1) tools.push(t);
      });
    });
    var toolChips = tools.slice(0, 16).map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("");
    return (
      '<section class="section" id="services" data-section="services" aria-labelledby="services-title">' +
        '<div class="shell">' +
          '<div class="section__head">' +
            '<div data-reveal><span class="section__index">' + num + " / Skills &amp; Services</span>" +
              '<h2 class="section__title display" id="services-title">' + esc(cfg.servicesHeading) + "</h2></div>" +
            '<div class="section__aside" data-reveal style="--d:100ms"><p class="section__note">Four ways in: design the thing, name the thing, sell the thing, direct the thing.</p></div>' +
          "</div>" +
          '<div class="services">' + services + "</div>" +
          (toolChips ? '<div class="skills"><span class="skills__label">Tools &amp; craft</span><div class="skills__list">' + toolChips + "</div></div>" : "") +
        "</div>" +
      "</section>"
    );
  }

  function renderProcess(cfg, num) {
    var steps = (cfg.howIWorkSteps || []).map(function (s, i) {
      return '<div class="process__step" data-reveal style="--d:' + (i * 80) + 'ms">' +
        '<span class="process__num">' + esc(s.number || ("0" + (i + 1)).slice(-2)) + " / Step</span>" +
        "<h3>" + esc(s.title) + "</h3>" +
        "<p>" + esc(s.description) + "</p>" +
      "</div>";
    }).join("");
    return (
      '<section class="section" id="how-i-work" data-section="how-i-work" aria-labelledby="process-title">' +
        '<div class="shell">' +
          '<div class="section__head">' +
            '<div data-reveal><span class="section__index">' + num + " / Creative Process</span>" +
              '<h2 class="section__title display" id="process-title">' + esc(cfg.howIWorkHeading) + "</h2></div>" +
            '<div class="section__aside" data-reveal style="--d:100ms"><p class="section__note">Ideas get cheap fast. The job is to make them survive contact with a real business.</p></div>' +
          "</div>" +
          '<div class="process">' + steps + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  /* ---------------- extras ---------------- */
  function renderExtras(cfg, num) {
    var gallery = (cfg.rj.gallery || []).map(function (g, i) {
      return '<button class="gallery__item" type="button" data-gallery="' + i + '" data-reveal style="--d:' + (i * 50) + 'ms" aria-label="Open photograph: ' + esc(g.caption || g.alt) + '">' +
        '<img src="' + esc(A.assetUrl(g.src)) + '" alt="' + esc(g.alt || g.caption) + '" loading="lazy" decoding="async" width="' + (g.w || 900) + '" height="' + (g.h || 1125) + '">' +
        "<span><b>" + esc(g.caption) + "</b><b>" + ("0" + (i + 1)).slice(-2) + "</b></span>" +
      "</button>";
    }).join("");
    var videos = (cfg.rj.videos || []).filter(function (v) { return v && v.src; }).map(function (v) {
      return '<div class="rail__item"><div class="rail__poster"><video src="' + esc(A.assetUrl(v.src)) + '" controls preload="none" playsinline style="width:100%;height:100%;object-fit:cover"></video></div>' +
        '<div class="rail__title">' + esc(v.title || "Film") + "</div></div>";
    }).join("");
    var repos = ((cfg.rj.repos && cfg.rj.repos.items) || []).map(function (r) {
      return '<a class="repo" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<div class="repo__head"><span class="repo__name">' + esc(r.name) + "</span><span class=\"repo__lang\">" + esc(r.lang || "") + "</span></div>" +
        (r.desc ? "<p>" + esc(r.desc) + "</p>" : "") +
        '<div class="repo__foot"><span>' + esc(r.updated || "") + "</span>" + (r.home ? "<span>Live →</span>" : "") + "</div>" +
      "</a>";
    }).join("");
    return (
      '<section class="section" id="rj-extras" data-section="rj-extras" aria-labelledby="extras-title">' +
        '<div class="shell">' +
          '<div class="section__head">' +
            '<div data-reveal><span class="section__index">' + num + " / Archive</span>" +
              '<h2 class="section__title display" id="extras-title">The vault.</h2></div>' +
            '<div class="section__aside" data-reveal style="--d:100ms"><p class="section__note">Loose artefacts — posters, frames and experiments that never needed a client.</p></div>' +
          "</div>" +
          (gallery ? '<div class="gallery">' + gallery + "</div>" : "") +
          (videos ? '<div class="rail mt-l">' + videos + "</div>" : "") +
          (repos ? '<div class="mt-l"><div class="section__head" style="margin-bottom:1.6rem"><div><span class="section__index">Code</span><h3 class="h-md display">' + esc((cfg.rj.repos && cfg.rj.repos.heading) || "Code, committed.") + "</h3></div>" +
            '<div class="section__aside"><p class="section__note">' + esc((cfg.rj.repos && cfg.rj.repos.sub) || "") + "</p></div></div>" +
            '<div class="repos">' + repos + "</div></div>" : "") +
        "</div>" +
      "</section>"
    );
  }

  function renderInstagram(cfg, num) {
    var ig = cfg.rj.instagram || {};
    var posts = (ig.posts || []).map(function (p, i) {
      return '<a class="ig-tile" href="' + esc(p.href || ig.url) + '" target="_blank" rel="noopener noreferrer" data-reveal style="--d:' + (i * 50) + 'ms" aria-label="Open Instagram post">' +
        '<img src="' + esc(A.assetUrl(p.src)) + '" alt="' + esc(p.alt || "Instagram post") + '" loading="lazy" decoding="async" width="800" height="800">' +
        "<span>" + ICON.instagram + "</span></a>";
    }).join("");
    return (
      '<section class="section" id="instagram" data-section="instagram" aria-labelledby="ig-title">' +
        '<div class="shell instagram">' +
          '<div data-reveal><span class="section__index">' + num + " / Instagram</span>" +
            '<h2 class="h-lg display" id="ig-title">' + esc(ig.handle) + "</h2>" +
            '<p class="section__note mt-m">Process shots, new work, and whatever catches my eye. The archive updates here first.</p>' +
            '<a class="link-arrow mt-m" href="' + esc(ig.url) + '" target="_blank" rel="noopener noreferrer">Follow on Instagram</a>' +
          "</div>" +
          '<div class="ig-grid">' + posts + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderBeyond(cfg, num) {
    var cards = (cfg.rj.beyond || []).map(function (b, i) {
      return '<div class="beyond__card" data-reveal style="--d:' + (i * 70) + 'ms">' +
        "<h3>" + esc(b.title) + "</h3><p>" + esc(b.text) + "</p>" +
        (b.link ? '<a class="link-arrow" href="' + esc(b.link) + '" target="_blank" rel="noopener noreferrer">' + esc(b.linkLabel || "Open") + "</a>" : "") +
      "</div>";
    }).join("");
    return (
      '<section class="section" id="rj-beyond" data-section="rj-beyond" aria-labelledby="beyond-title">' +
        '<div class="shell">' +
          '<div class="section__head"><div data-reveal><span class="section__index">' + num + " / Beyond</span>" +
            '<h2 class="section__title display" id="beyond-title">Outside the brief.</h2></div></div>' +
          '<div class="beyond">' + cards + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderAvailability(cfg, num) {
    var a = cfg.rj.availability || {};
    var wl = cfg.rj.watchlist || {};
    var items = (wl.items || []).map(function (t, i) {
      return '<a class="rail__item" href="' + esc(wl.url) + '" target="_blank" rel="noopener noreferrer" data-reveal style="--d:' + (i * 35) + 'ms">' +
        '<div class="rail__poster"><img src="' + esc(t.img) + '" alt="' + esc(t.t) + " poster" + '" loading="lazy" decoding="async" width="300" height="450">' +
        '<span class="rail__kind">' + esc(t.k || "") + "</span></div>" +
        '<div class="rail__title">' + esc(t.t) + "</div>" +
        '<div class="rail__meta">' + esc([t.y, t.g].filter(Boolean).join(" · ")) + "</div>" +
      "</a>";
    }).join("");
    return (
      '<section class="section" id="rj-availability" data-section="rj-availability" aria-labelledby="avail-title">' +
        '<div class="shell">' +
          '<div class="cta-band" data-reveal>' +
            '<div><h2 id="avail-title">' + esc(a.line || "Available for select projects") + "</h2>" +
            "<p>One project at a time. Tell me what you're building.</p></div>" +
            '<a class="btn btn--gold" href="#contact" data-magnetic>' + esc(a.cta || "Start a Project") + ICON.arrow + "</a>" +
          "</div>" +
          (items ? '<div class="section__head mt-l" style="margin-bottom:1.4rem"><div><span class="section__index">Off course</span><h3 class="h-md display">What I watch when I\'m not working.</h3></div>' +
            '<div class="section__aside"><a class="link-arrow" href="' + esc(wl.url) + '" target="_blank" rel="noopener noreferrer">' + esc((wl.count || "") + " titles in the watchlist") + "</a></div></div>" +
            '<div class="rail">' + items + "</div>" : "") +
        "</div>" +
      "</section>"
    );
  }

  /* ---------------- contact ---------------- */
  function renderContact(cfg, num) {
    var socials = (cfg.socials || []).filter(function (s) { return s && s.href; });
    var email = cfg.contactFormRecipient;
    return (
      '<section class="contact section" id="contact" data-section="contact" aria-labelledby="contact-title">' +
        '<div class="shell">' +
          '<span class="section__index">' + num + " / Contact</span>" +
          '<h2 class="contact__title" id="contact-title">' + esc(cfg.contactTitleLine1) + " <em>" + esc(cfg.contactTitleLine2) + "</em></h2>" +
          '<div class="contact__grid">' +
            '<form class="form" data-contact novalidate>' +
              '<div class="field"><label for="cf-name">Name</label><input id="cf-name" name="name" type="text" autocomplete="name" required minlength="2" maxlength="80" placeholder="Your name"></div>' +
              '<div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" required maxlength="120" placeholder="you@studio.com"></div>' +
              '<div class="field"><label for="cf-message">Message</label><textarea id="cf-message" name="message" rows="4" required minlength="10" maxlength="4000" placeholder="What are you building, and when does it need to exist?"></textarea></div>' +
              '<div class="field field--hp" aria-hidden="true"><label for="cf-website">Website</label><input id="cf-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>' +
              '<div class="form__foot">' +
                '<button class="btn btn--gold" type="submit" data-magnetic data-submit>' + esc(cfg.contactSubmitText) + " " + ICON.arrow + "</button>" +
                '<p class="form__status" data-form-status role="status" aria-live="polite"></p>' +
              "</div>" +
              '<p class="form__note">Delivered to the archive · no newsletter, no CRM.</p>' +
            "</form>" +
            '<div class="contact__aside">' +
              '<div class="contact__card"><h3>Email</h3><a href="mailto:' + esc(email) + '">' + esc(email) + '</a><button class="copy-btn" type="button" data-copy="' + esc(email) + '">Copy</button></div>' +
              '<div class="contact__card"><h3>Elsewhere</h3><div class="contact__socials">' +
                socials.map(function (s) {
                  return '<a href="' + esc(s.href) + '"' + (/^https?:/.test(s.href) ? ' target="_blank" rel="noopener noreferrer"' : "") + "><span>" + esc(s.platform || "link") + "</span><b>" + esc(s.label) + "</b></a>";
                }).join("") +
              "</div></div>" +
              '<div class="contact__card"><h3>Status</h3><p class="form__note" style="font-size:.6rem">' + esc(cfg.aboutStatusText) + " · " + esc(cfg.location) + "</p></div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  /* ---------------- section assembly ---------------- */
  var RENDERERS = {
    hero: renderHero,
    about: renderAbout,
    "rj-stats": renderStats,
    "rj-journey": renderTimeline,
    work: renderWork,
    highlights: renderHighlights,
    services: renderServices,
    "how-i-work": renderProcess,
    "rj-extras": renderExtras,
    instagram: renderInstagram,
    "rj-beyond": renderBeyond,
    "rj-availability": renderAvailability,
    contact: renderContact
  };

  function renderSections(cfg, mount) {
    var sections = (cfg.sections && cfg.sections.length ? cfg.sections : []).filter(function (s) {
      return s && s.visible !== false && RENDERERS[s.id];
    });
    if (!sections.length) sections = [{ id: "hero" }, { id: "about" }, { id: "work" }, { id: "contact" }];
    var major = 0;
    var html = [];
    sections.forEach(function (s, i) {
      var num = s.id === "hero" ? "" : ("0" + (++major)).slice(-2);
      var next = sections[i + 1];
      html.push(RENDERERS[s.id](cfg, s.id === "hero" ? { nextId: next ? next.id : "about" } : num));
    });
    mount.innerHTML = html.join("");
    return sections;
  }

  /* ---------------- interactions ---------------- */

  function wireReveals() {
    var nodes = $$("[data-reveal]");
    if (REDUCED || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  function wireProgress() {
    var bar = $(".progress span");
    if (!bar) return;
    var update = rafThrottle(function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      var p = h > 8 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
      bar.style.transform = "scaleX(" + p + ")";
    });
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update, { passive: true });
    update();
  }

  function wireHeaderState() {
    var header = $(".site-header");
    if (!header) return;
    var update = rafThrottle(function () {
      header.classList.toggle("is-stuck", scrollY > 24);
    });
    addEventListener("scroll", update, { passive: true });
    update();
  }

  function wireClock() {
    var el = $("[data-clock]");
    if (!el) return;
    var fmt = function () {
      var now = new Date();
      var options = { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Dhaka" };
      var t = "—";
      try { t = new Intl.DateTimeFormat("en-GB", options).format(now); } catch (e) {
        t = ("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2);
      }
      el.textContent = "Dhaka " + t + " GMT+6";
    };
    fmt();
    setInterval(fmt, 30000);
  }

  function wireScrollSpy() {
    var links = $$('.nav__link[href^="#"]');
    if (!links.length) return;
    var map = {};
    links.forEach(function (l) { map[l.getAttribute("href").slice(1)] = l; });
    var sections = $$("main section[id]").filter(function (s) { return map[s.id]; });
    if (!sections.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove("is-active"); });
        var link = map[entry.target.id];
        if (link) link.classList.add("is-active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }

  function wireMagnetic() {
    if (REDUCED || TOUCH) return;
    $$("[data-magnetic]").forEach(function (el) {
      var rect = null;
      el.addEventListener("pointerenter", function () { rect = el.getBoundingClientRect(); });
      el.addEventListener("pointermove", function (e) {
        if (!rect) rect = el.getBoundingClientRect();
        var dx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
        var dy = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
        el.style.setProperty("--mx", (dx * 9).toFixed(2) + "px");
        el.style.setProperty("--my", (dy * 7).toFixed(2) + "px");
      });
      el.addEventListener("pointerleave", function () {
        rect = null;
        el.style.setProperty("--mx", "0px");
        el.style.setProperty("--my", "0px");
      });
    });
  }

  function wireCursor() {
    if (REDUCED || TOUCH) return;
    var dot = document.createElement("div");
    var ring = document.createElement("div");
    dot.className = "cursor";
    ring.className = "cursor-ring";
    dot.setAttribute("aria-hidden", "true");
    ring.setAttribute("aria-hidden", "true");
    document.body.append(dot, ring);
    var x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    var shown = false;
    document.addEventListener("pointermove", function (e) {
      x = e.clientX;
      y = e.clientY;
      if (!shown) { shown = true; document.body.classList.add("has-cursor"); }
      dot.style.transform = "translate3d(" + (x - 2.5) + "px," + (y - 2.5) + "px,0)";
      var link = e.target.closest && e.target.closest("a, button, [role=button]");
      document.body.classList.toggle("cursor-on-link", !!link);
    }, { passive: true });
    var loop = function () {
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;
      ring.style.transform = "translate3d(" + (rx - 17) + "px," + (ry - 17) + "px,0)";
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    document.addEventListener("pointerleave", function () {
      document.body.classList.remove("has-cursor");
      shown = false;
    });
  }

  function wireParticles() {
    var canvas = $("[data-particles]");
    if (!canvas || REDUCED) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var host = canvas.parentElement;
    var dpr = Math.min(devicePixelRatio || 1, 1.6);
    var w = 0, h = 0;
    var motes = [];
    var count = innerWidth < 700 ? 26 : 46;

    function size() {
      var r = host.getBoundingClientRect();
      w = canvas.width = Math.max(1, Math.round(r.width * dpr));
      h = canvas.height = Math.max(1, Math.round(r.height * dpr));
    }
    function seed() {
      motes = [];
      var n = innerWidth < 700 ? 22 : count;
      for (var i = 0; i < n; i++) {
        motes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: (Math.random() * 1.5 + 0.4) * dpr,
          vx: (Math.random() - 0.5) * 0.12 * dpr,
          vy: (-Math.random() * 0.22 - 0.04) * dpr,
          a: Math.random() * 0.5 + 0.16,
          p: Math.random() * Math.PI * 2
        });
      }
    }
    function frame(t) {
      ctx.clearRect(0, 0, w, h);
      motes.forEach(function (m) {
        m.x += m.vx + Math.sin((t / 2400) + m.p) * 0.12 * dpr;
        m.y += m.vy;
        if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(216, 178, 74," + m.a + ")";
        ctx.fill();
      });
      raf = requestAnimationFrame(frame);
    }
    var raf = null;
    var visible = true;
    function start() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
    size();
    seed();
    start();
    addEventListener("resize", function () { size(); seed(); }, { passive: true });
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        visible ? start() : stop();
      }, { threshold: 0 }).observe(host);
    }
  }

  function wireCounters() {
    var nums = $$("[data-count]");
    if (!nums.length) return;
    var run = function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      if (REDUCED) { el.textContent = String(target); return; }
      var start = performance.now();
      var dur = 1100;
      var step = function (ts) {
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { io.observe(n); });
  }

  var timelineScrollWired = false;
  function wireTimeline() {
    if (timelineScrollWired) return;
    timelineScrollWired = true;
    var onScroll = rafThrottle(function () {
      var timeline = $("[data-timeline]");
      if (!timeline) return;
      var items = $$(".timeline__item", timeline);
      var rail = $(".timeline__rail i", timeline);
      var nav = $$("[data-year-jump]");
      var rect = timeline.getBoundingClientRect();
      var p = (innerHeight * 0.7 - rect.top) / Math.max(1, rect.height);
      if (rail) rail.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
      var active = -1;
      items.forEach(function (it, i) {
        if (it.getBoundingClientRect().top < innerHeight * 0.55) active = i;
      });
      items.forEach(function (it, i) { it.classList.toggle("is-active", i === active); });
      nav.forEach(function (b, i) { b.setAttribute("aria-current", i === active ? "true" : "false"); });
    });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    onScroll();
    document.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("[data-year-jump]");
      if (!btn) return;
      var timeline = $("[data-timeline]");
      if (!timeline) return;
      var item = $$(".timeline__item", timeline)[parseInt(btn.getAttribute("data-year-jump"), 10)];
      if (item) item.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "center" });
    });
  }

  function wireFilters() {
    var buttons = $$("[data-filter]");
    var grid = $("[data-work-grid]");
    if (!buttons.length || !grid) return;
    var cards = $$(".work-card", grid);
    var empty = $("[data-work-empty]", grid);
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        var shown = 0;
        cards.forEach(function (card) {
          var slug = card.getAttribute("data-project");
          var cat = card.querySelector(".work-card__tag");
          var match = f === "all" || (cat && cat.textContent === f);
          card.hidden = !match;
          if (match) shown++;
        });
        if (empty) empty.hidden = shown !== 0;
      });
    });
  }

  function wirePreviews() {
    if (REDUCED || TOUCH) return;
    var cards = $$("[data-preview]");
    if (!cards.length) return;
    var thumb = document.createElement("div");
    thumb.className = "work-card__thumb";
    thumb.innerHTML = "<img alt=\"\">";
    document.body.appendChild(thumb);
    var img = thumb.querySelector("img");
    var visible = false;
    var pos = { x: 0, y: 0 };
    cards.forEach(function (card) {
      card.addEventListener("pointerenter", function () {
        var src = card.getAttribute("data-preview");
        if (!src) return;
        img.src = src;
        visible = true;
        thumb.classList.add("is-on");
      });
      card.addEventListener("pointerleave", function () {
        visible = false;
        thumb.classList.remove("is-on");
      });
    });
    document.addEventListener("pointermove", function (e) {
      if (!visible) return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      thumb.style.left = pos.x + "px";
      thumb.style.top = pos.y + "px";
    }, { passive: true });
  }

  /* lightbox */
  var lightbox = null;
  var lbIndex = 0;
  function buildLightbox(gallery) {
    if (lightbox || !gallery.length) return;
    lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Photograph viewer");
    lightbox.innerHTML =
      '<div class="lightbox__stage"><img alt=""></div>' +
      '<div class="lightbox__bar"><span data-lb-caption></span>' +
        '<div class="lightbox__controls">' +
          '<button type="button" data-lb-prev aria-label="Previous photograph">' + ICON.left + "</button>" +
          '<button type="button" data-lb-next aria-label="Next photograph">' + ICON.right + "</button>" +
          '<button type="button" data-lb-close aria-label="Close viewer">' + ICON.close + "</button>" +
        "</div></div>";
    document.body.appendChild(lightbox);
    var release = trapFocus(lightbox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox || e.target.closest("[data-lb-close]")) close();
      else if (e.target.closest("[data-lb-prev]")) step(-1);
      else if (e.target.closest("[data-lb-next]")) step(1);
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
    function close() {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
      release();
    }
    function step(d) {
      lbIndex = (lbIndex + d + gallery.length) % gallery.length;
      render();
    }
    function render() {
      var g = gallery[lbIndex];
      lightbox.querySelector("img").src = A.assetUrl(g.src);
      lightbox.querySelector("img").alt = g.alt || g.caption || "Photograph";
      lightbox.querySelector("[data-lb-caption]").textContent =
        ("0" + (lbIndex + 1)).slice(-2) + " / " + ("0" + gallery.length).slice(-2) + "  ·  " + (g.caption || "");
    }
    lightbox.__render = render;
    lightbox.__open = function (i) {
      lbIndex = i;
      render();
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
      lightbox.querySelector("[data-lb-close]").focus();
    };
  }

  function wireGallery(cfg) {
    var gallery = cfg.rj.gallery || [];
    var buttons = $$("[data-gallery]");
    if (!buttons.length) return;
    buildLightbox(gallery);
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        if (lightbox && lightbox.__open) lightbox.__open(parseInt(b.getAttribute("data-gallery"), 10) || 0);
      });
    });
  }

  /* copy email */
  function wireCopy() {
    $$("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.getAttribute("data-copy");
        var done = function () {
          toast("Copied — " + text);
          var old = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(function () { btn.textContent = old; }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, fallback);
        } else fallback();
        function fallback() {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); done(); } catch (e) {}
          document.body.removeChild(ta);
        }
      });
    });
  }

  /* contact form */
  function wireContact(cfg) {
    var form = $("[data-contact]");
    if (!form) return;
    var status = $("[data-form-status]", form);
    var submit = $("[data-submit]", form);
    var mounted = Date.now();
    var busy = false;

    function setStatus(msg, kind) {
      if (!status) return;
      status.textContent = msg;
      status.className = "form__status" + (kind ? " is-" + kind : "");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) return;
      var els = form.elements;
      var name = String(els.name && els.name.value || "").trim();
      var email = String(els.email && els.email.value || "").trim();
      var message = String(els.message && els.message.value || "").trim();
      var trap = String(els.website && els.website.value || "");

      if (trap) { setStatus("Message sent.", "ok"); form.reset(); return; }
      if (Date.now() - mounted < 2500) {
        setStatus("Give it a second, then send again.", "err");
        return;
      }
      if (name.length < 2) return setStatus("A name, please.", "err");
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return setStatus("That email doesn't look right.", "err");
      if (message.length < 10) return setStatus("Tell me a little more (10+ characters).", "err");

      busy = true;
      if (submit) { submit.disabled = true; submit.style.opacity = "0.6"; }
      setStatus("Sending…");

      var payload = { name: name.slice(0, 80), email: email.slice(0, 120), message: message.slice(0, 4000), website: "" };
      var endpoint = A.SUPABASE_URL + "/rest/v1/contact_messages";

      fetch(endpoint, {
        method: "POST",
        headers: {
          apikey: A.SUPABASE_KEY,
          Authorization: "Bearer " + A.SUPABASE_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (!res.ok) {
            return res.text().then(function (body) {
              if (/too many messages/i.test(body)) throw new Error("rate");
              throw new Error("send " + res.status);
            });
          }
          // Optional email notification (legacy Apps Script bridge, best effort).
          notifyByEmail(payload);
          form.innerHTML =
            '<div class="contact__card" style="border-color:var(--gold-dim)">' +
              '<h3>Received</h3>' +
              '<p class="lede" style="margin-top:.4rem">' + esc(cfg.contactSuccessMessage) + "</p>" +
              '<button class="btn btn--ghost" type="button" style="margin-top:1.2rem" data-again>Send another</button>' +
            "</div>";
          var again = $("[data-again]", form);
          if (again) again.addEventListener("click", function () { location.reload(); });
          toast("Message delivered to the archive");
        })
        .catch(function (err) {
          setStatus(err && err.message === "rate"
            ? "That address has sent a few messages already — try again a little later."
            : "That didn't go through. Email " + cfg.contactFormRecipient + " instead.", "err");
          busy = false;
          if (submit) { submit.disabled = false; submit.style.opacity = ""; }
        });
    });

    function notifyByEmail(payload) {
      // The Google Apps Script endpoint forwards mail to the owner's inbox.
      // It is only called after the database row is stored, so a failure here
      // never loses a message.
      var url = "https://script.google.com/macros/s/AKfycbyX7oSqfciSJCaJWqLxLi5f86x2pO3OaKL4dvZvMTwGV6K-F2-yGVaZ1Lgb8tNDTPj1bw/exec";
      try {
        var iframe = document.createElement("iframe");
        iframe.name = "contact-notify-" + Date.now();
        iframe.style.display = "none";
        document.body.appendChild(iframe);
        var nf = document.createElement("form");
        nf.method = "POST";
        nf.action = url;
        nf.target = iframe.name;
        nf.style.display = "none";
        Object.keys(payload).forEach(function (k) {
          var input = document.createElement("input");
          input.type = "hidden";
          input.name = k;
          input.value = payload[k];
          nf.appendChild(input);
        });
        document.body.appendChild(nf);
        nf.submit();
        setTimeout(function () {
          if (nf.parentNode) nf.parentNode.removeChild(nf);
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 8000);
      } catch (e) { /* notifications are optional */ }
    }
  }

  /* ---------------- easter eggs ---------------- */
  function secretArchiveHTML(cfg) {
    var repos = ((cfg.rj.repos && cfg.rj.repos.items) || []).slice(0, 6);
    var gallery = (cfg.rj.gallery || []).slice(0, 3);
    return (
      '<button class="icon-btn modal__close" type="button" data-modal-close aria-label="Close">' + ICON.close + "</button>" +
      '<span class="section__index">Secret Archive · unlocked</span>' +
      '<h2>Nothing here is filed correctly.</h2>' +
      '<p class="lede">This room keeps the things that do not fit a portfolio grid: half-built tools, unfinished posters, a watchlist that insists on being a design project.</p>' +
      '<div class="repos" style="margin-top:1.4rem">' +
        repos.map(function (r) {
          return '<a class="repo" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' +
            '<div class="repo__head"><span class="repo__name">' + esc(r.name) + "</span><span class=\"repo__lang\">" + esc(r.lang || "") + "</span></div>" +
            "<p>" + esc(r.desc || "An experiment.") + "</p></a>";
        }).join("") +
      "</div>" +
      '<div class="row" style="margin-top:1.4rem">' +
        '<a class="btn btn--gold" href="' + A.ROOT + 'archive.html">Enter the variant archive ' + ICON.arrow + "</a>" +
        '<button class="btn btn--ghost" type="button" data-variant-unlock>Unlock variant mode</button>' +
      "</div>" +
      (gallery.length ? '<div class="case__more" style="grid-template-columns:repeat(' + gallery.length + ',1fr);margin-top:1.4rem">' +
        gallery.map(function (g) {
          return '<span><img src="' + esc(A.assetUrl(g.src)) + '" alt="" loading="lazy"><span>' + esc(g.caption) + "</span></span>";
        }).join("") + "</div>" : "")
    );
  }

  function openModal(html, label) {
    var modal = $("[data-modal]");
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "modal";
      modal.setAttribute("data-modal", "");
      modal.innerHTML = '<div class="modal__box" role="dialog" aria-modal="true" tabindex="-1"></div>';
      document.body.appendChild(modal);
      modal.addEventListener("click", function (e) {
        if (e.target === modal || e.target.closest("[data-modal-close]")) close();
        var unlock = e.target.closest("[data-variant-unlock]");
        if (unlock) { unlockVariant(false); }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && modal.classList.contains("is-open")) close();
      });
    }
    var box = $(".modal__box", modal);
    box.innerHTML = html;
    box.setAttribute("aria-label", label || "Dialog");
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    var release = trapFocus(box);
    box.focus();
    function close() {
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      release();
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
  }

  function wireEggs(cfg) {
    // Konami code → variant mode
    var seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    var idx = 0;
    document.addEventListener("keydown", function (e) {
      var tag = (e.target && e.target.tagName) || "";
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === seq[idx]) {
        idx++;
        if (idx === seq.length) {
          idx = 0;
          unlockVariant(false);
          sparks();
        }
      } else {
        idx = key === seq[0] ? 1 : 0;
      }
    });

    // type "loki" anywhere
    var word = "";
    document.addEventListener("keydown", function (e) {
      if (e.key.length !== 1) return;
      word = (word + e.key.toLowerCase()).slice(-4);
      if (word === "loki") {
        document.body.classList.add("found-sigil");
        toast("For all time. Always.");
        unlockVariant(true);
      }
    });
  }

  function sparks() {
    if (REDUCED) return;
    var colors = ["#d8b24a", "#f0dda4", "#7bd0a6"];
    for (var i = 0; i < 18; i++) {
      (function (i) {
        var d = document.createElement("span");
        d.className = "spark";
        d.style.background = colors[i % colors.length];
        d.style.left = (50 + (Math.random() * 30 - 15)) + "vw";
        d.style.top = (48 + (Math.random() * 16 - 8)) + "vh";
        d.style.setProperty("--dx", Math.round(Math.random() * 220 - 110) + "px");
        d.style.setProperty("--dy", Math.round(-120 - Math.random() * 200) + "px");
        document.body.appendChild(d);
        setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1200);
      })(i);
    }
  }

  function wireTransitions() {
    if (REDUCED) return;
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a");
      if (!a) return;
      var href = a.getAttribute("href");
      if (!href || a.target === "_blank" || a.hasAttribute("download")) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      if (/^(mailto:|tel:|#|https?:)/.test(href)) {
        if (/^https?:/.test(href) && href.indexOf(location.origin) !== 0) return;
        if (!/^https?:/.test(href)) return;
      }
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.hash) return;
      e.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(function () { location.href = url.href; }, 260);
    });
  }

  function wireMarquee(cfg) {
    var marquee = $(".marquee");
    if (!marquee) return;
    var items = (cfg.rj.marquee && cfg.rj.marquee.items) || [];
    if (!items.length) { marquee.remove(); return; }
    var group = function () {
      return '<span class="marquee__group">' + items.map(function (t) {
        return '<span class="marquee__item">' + esc(t) + "<i></i></span>";
      }).join("") + "</span>";
    };
    marquee.innerHTML = '<div class="marquee__track">' + group() + group() + "</div>";
  }

  /* ---------------- boot ---------------- */
  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  var configHandlers = [];
  function onConfig(fn) { configHandlers.push(fn); }
  var globalsWired = false;

  function wireGlobals(cfg) {
    if (globalsWired) return;
    globalsWired = true;
    wireProgress();
    wireHeaderState();
    wireClock();
    wireScrollSpy();
    wireCursor();
    wireParticles();
    wireEggs(cfg);
    wireTransitions();
    document.addEventListener("pointermove", function () {}, { passive: true });
  }

  function wirePage(cfg, page) {
    wireTheme(cfg);
    wireMarquee(cfg);
    if (page === "home" || page === "archive") {
      wireReveals();
      wireMagnetic();
      wireCounters();
      wireTimeline();
      wireFilters();
      wirePreviews();
      wireGallery(cfg);
      wireCopy();
      wireContact(cfg);
    }
    configHandlers.forEach(function (fn) {
      try { fn(cfg); } catch (e) { console.warn("[archive] handler failed", e); }
    });
  }

  function mount(cfg, page) {
    var mountEl = $("[data-mount]");
    if (page === "home") {
      if (mountEl) renderSections(cfg, mountEl);
    } else if (page === "archive") {
      if (mountEl) mountEl.innerHTML = archiveHTML(cfg);
    }
    wirePage(cfg, page);
    window.ArchiveConfig = cfg;
  }

  ready(function () {
    var page = document.body.getAttribute("data-page") || "home";
    A.bootstrap()
      .then(function (cfg) {
        buildChrome(cfg);
        wireGlobals(cfg);
        mount(cfg, page);
        requestAnimationFrame(function () {
          document.body.classList.add("is-ready");
          var isPreview = new URLSearchParams(location.search).get("preview") === "1";
          if (isPreview) return;
          A.loadPublished().then(function (fresh) {
            var next = A.normalize(fresh);
            if (JSON.stringify(next) === JSON.stringify(cfg)) return;
            if (page === "home" || page === "archive") {
              updateChrome(next);
              mount(next, page);
            } else {
              wirePage(next, page);
              window.ArchiveConfig = next;
            }
          }).catch(function () { /* offline: the snapshot is fine */ });
        });
      })
      .catch(function (err) {
        console.error("[archive] failed to start", err);
        document.body.classList.add("is-ready");
        var mountEl = $("[data-mount]");
        if (mountEl) {
          mountEl.innerHTML =
            '<div class="shell section"><p class="loading-note">The archive could not load. ' +
            "Email <a class='text-link' href='mailto:juwain.me@gmail.com'>juwain.me@gmail.com</a>.</p></div>";
        }
      });
  });

  /* ---------------- archive page ---------------- */
  function archiveHTML(cfg) {
    var all = A.visibleProjects(cfg);
    var categories = A.categoriesOf(cfg);
    var filters = ['<button class="filter" type="button" data-filter="all" aria-pressed="true">All &middot; ' + all.length + "</button>"]
      .concat(categories.map(function (c) {
        var n = all.filter(function (p) { return p.category === c; }).length;
        if (!n) return "";
        return '<button class="filter" type="button" data-filter="' + esc(c) + '" aria-pressed="false">' + esc(c) + " &middot; " + n + "</button>";
      })).join("");
    var years = all.map(function (p) { return String(p.year || ""); }).filter(Boolean).sort();
    return (
      '<header class="page-head">' +
        '<div class="shell">' +
          '<span class="section__index">Archive · 001</span>' +
          '<h1 class="page-head__title">Selected<br><em style="font-style:normal;color:transparent;-webkit-text-stroke:1px var(--gold)">Work</em></h1>' +
          '<div class="archive-head">' +
            '<p class="lede" style="max-width:52ch">Every project in the archive — identities, direction, experiments. Each one has a file; open it to read the thinking.</p>' +
            '<div class="page-head__meta"><span>' + all.length + " projects</span><span>" + esc(years[0] || "") + " — " + esc(years[years.length - 1] || "") + "</span><span>Dhaka · Worldwide</span></div>" +
          "</div>" +
        "</div>" +
      "</header>" +
      '<section class="section section--flush" aria-label="Project archive"><div class="shell">' +
        '<div class="filters" data-filters role="group" aria-label="Filter projects">' + filters + "</div>" +
        '<div class="work-grid" data-work-grid>' + all.map(workCard).join("") +
          '<p class="work-empty" data-work-empty hidden>No projects in this branch — yet.</p>' +
        "</div>" +
      "</div></section>"
    );
  }

  window.ArchiveUI = {
    onConfig: onConfig,
    toast: toast,
    applyTheme: applyTheme,
    unlockVariant: unlockVariant,
    icons: ICON,
    caseUrl: A.caseUrl
  };
})();
