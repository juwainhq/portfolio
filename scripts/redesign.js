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

    gallery: [
      { src: "images/gallery/g-1.webp", alt: "Always The Best poster featuring silver sports cars", caption: "Always The Best — Poster Series", w: 900, h: 1125 },
      { src: "images/gallery/g-2.webp", alt: "3607 night runners poster with white sports car", caption: "3607 — Night Runners", w: 900, h: 1125 },
      { src: "images/gallery/g-3.webp", alt: "Teal Nissan artwork titled This Is It", caption: "This Is It — Nissan", w: 900, h: 900 },
      { src: "images/gallery/g-4.webp", alt: "Chest Pain album cover artwork", caption: "Chest Pain — Cover Art", w: 900, h: 1260 },
      { src: "images/gallery/g-5.webp", alt: "Pixelated Kisses poster in red and black", caption: "Pixelated Kisses", w: 900, h: 1066 },
      { src: "images/gallery/g-6.webp", alt: "Black Nissan GT-R garage poster", caption: "Nissan GT-R — Poster Art", w: 900, h: 1125 },
    ],

    // DRAFT copy — replace with your own details when ready.
    about: {
      portrait: "images/gallery/portrait.webp",
      portraitAlt: "Portrait of Juwain Haque",
      caption: "Juwain Haque — Dhaka, Bangladesh",
      paragraphs: [
        "I run an independent practice from Dhaka, working with founders, studios, and teams around the world. My work sits where design meets business — brand identities, visual systems, and the strategy that keeps them honest as a company grows.",
        "Most days I'm sketching identities, refining type, or photographing the streets and car culture of Dhaka. I like quiet, confident design that knows what it's for, and I care as much about the reasoning behind a choice as the choice itself.",
      ],
      facts: [
        ["Based in", "Dhaka, Bangladesh"],
        ["Practice", "Independent since 2022"],
        ["Working with", "Founders & teams worldwide"],
        ["Focus", "Identity, print & digital design"],
        ["Also", "Brand strategy & consulting"],
        ["Status", "Open for select projects", true],
      ],
    },
  };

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
      '<section id="photos" class="rj-section" data-rj="1">' +
      '<div class="rj-container">' +
      '<div class="rj-head rj-reveal">' +
      '<span class="rj-eyebrow">Photos</span>' +
      '<div class="rj-head__row">' +
      '<h2 class="rj-h2 font-display">Frames &amp; Moments</h2>' +
      '<p class="rj-head__sub">Photography and personal pieces — a growing archive of frames from behind the scenes and everyday life.</p>' +
      "</div></div>" +
      '<div class="rj-gallery">' + galleryHtml() + "</div>" +
      "</div></section>" +

      '<section id="instagram" class="rj-section" data-rj="1">' +
      '<div class="rj-container">' +
      '<div class="rj-ig__header rj-reveal">' +
      "<div>" +
      '<span class="rj-eyebrow">Instagram</span>' +
      '<h2 class="rj-ig__handle font-display">' + ig.handle + "</h2>" +
      '<p class="rj-ig__sub">Process shots, new work, and whatever catches my eye — follow along for the latest.</p>' +
      "</div>" +
      '<div class="rj-ig__actions">' +
      '<div class="rj-avatar" aria-hidden="true">J</div>' +
      '<a class="rj-follow" href="' + ig.url + '" target="_blank" rel="noopener noreferrer">Follow on Instagram ' + ARROW_ICON + "</a>" +
      "</div></div>" +
      '<div class="rj-ig__grid rj-reveal" style="--rj-delay:80ms">' + tiles + "</div>" +
      '<div class="rj-ig__foot rj-reveal" style="--rj-delay:140ms">' +
      "<span>Latest from Instagram</span>" +
      '<a href="' + ig.url + '" target="_blank" rel="noopener noreferrer">View profile ' + ARROW_ICON + "</a>" +
      "</div></div></section>"
    );
  }

  function ensureFeed() {
    if (document.getElementById("photos")) return;
    // Home page only — both anchors exist there.
    if (!document.getElementById("about")) return;
    var contact = document.getElementById("contact");
    var main = document.querySelector("main");
    if (!contact && !main) return;

    var host = document.createElement("div");
    host.innerHTML = instagramHtml();
    var photos = host.querySelector("#photos");
    var instagram = host.querySelector("#instagram");

    if (contact) {
      main.insertBefore(photos, contact);
      main.insertBefore(instagram, contact);
    } else {
      main.appendChild(photos);
      main.appendChild(instagram);
    }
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

  function ensureNav() {
    // If the site config (Supabase) rendered a native "Photos" link, drop ours.
    var all = document.querySelectorAll('a[href="#photos"]');
    var nativeCount = 0;
    for (var i = 0; i < all.length; i++) {
      if (!all[i].hasAttribute("data-rj-nav")) nativeCount++;
    }
    if (nativeCount > 0) {
      var mine = document.querySelectorAll("a[data-rj-nav]");
      for (var m = 0; m < mine.length; m++) {
        var wrap = mine[m].parentNode;
        if (wrap && wrap.parentNode && wrap.getAttribute("data-rj-wrap")) wrap.parentNode.removeChild(wrap);
        else if (mine[m].parentNode) mine[m].parentNode.removeChild(mine[m]);
      }
      // fall through: still make sure the mobile menu is tagged
    }

    // Desktop nav — clone the Contact link so styling always matches.
    var headerNav = document.querySelector("header nav");
    if (headerNav && !headerNav.querySelector('a[href="#photos"]')) {
      var contact = headerNav.querySelector('a[href="#contact"]');
      if (contact) {
        var clone = contact.cloneNode(false);
        clone.textContent = "Photos";
        clone.setAttribute("href", "#photos");
        clone.setAttribute("data-rj-nav", "");
        contact.parentNode.insertBefore(clone, contact);
      }
    }

    // Mobile overlay menu
    var menu = findMobileMenu();
    if (menu) {
      menu.setAttribute("data-rj-menu", "");
      var menuNav = menu.querySelector("nav");
      var mContact = menuNav && menuNav.querySelector('a[href="#contact"]');
      if (menuNav && mContact && !menuNav.querySelector('a[href="#photos"]')) {
        var wrapper = mContact.parentNode; // div.overflow-hidden
        var wrapClone = wrapper.cloneNode(true);
        var link = wrapClone.querySelector("a");
        if (link) {
          link.textContent = "Photos";
          link.setAttribute("href", "#photos");
          link.setAttribute("data-rj-nav", "");
          // Strip the closed-state entrance-animation classes (React only
          // toggles those on links it owns) so the item is visible as soon
          // as the menu opens.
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
      }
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
      if (!a.hasAttribute("data-rj-grad")) {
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
    var items = [
      "Juwain Haque",
      "Graphic Design",
      "Brand Strategy",
      "Business Consulting",
      "Creative Direction",
      "Dhaka · Working Worldwide",
    ];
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
      links[i].classList.toggle("rj-active", links[i].getAttribute("href") === id);
    }
  }

  function initScrollSpy() {
    if (!("IntersectionObserver" in window)) return;
    if (!spyArmed) {
      var sections = [];
      var seen = {};
      var anchors = document.querySelectorAll('header nav a[href^="#"]');
      for (var i = 0; i < anchors.length; i++) {
        var href = anchors[i].getAttribute("href");
        if (!href || href === "#" || seen[href]) continue;
        seen[href] = true;
        var sec = document.querySelector(href);
        if (sec) sections.push(sec);
      }
      if (!sections.length) return;
      spyArmed = true;
      var visible = [];
      var obs = new IntersectionObserver(
        function (entries) {
          for (var j = 0; j < entries.length; j++) {
            var idx = visible.indexOf(entries[j].target);
            if (entries[j].isIntersecting && idx === -1) visible.push(entries[j].target);
            if (!entries[j].isIntersecting && idx !== -1) visible.splice(idx, 1);
          }
          if (!visible.length) return; // between sections: keep last state
          spyCurrentId = "#" + visible[0].id;
          applySpyActive(spyCurrentId);
        },
        { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
      );
      for (var k = 0; k < sections.length; k++) obs.observe(sections[k]);
    }
    // Nav links can be re-created by config re-renders — re-apply state.
    if (spyCurrentId) applySpyActive(spyCurrentId);
  }

  /* ======================= INIT =========================================== */

  var initTimer = null;

  function init() {
    if (!document.body) return;
    ensureAbout();
    ensureFeed();
    ensureNav();
    ensureSocials();
    ensureMarquee();
    ensureClock();
    ensureFooterYear();
    ensureThemeColor();
    ensureBackToTop();
    wireGallery();
    observeReveals();
    initScrollSpy();
    // Navigated away from home? close any open viewer.
    if (lb && lb.classList.contains("is-open") && !document.getElementById("photos")) {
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
