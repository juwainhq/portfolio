/* secret.js — the hidden archive room (reachable from the logo easter egg) */
(function () {
  "use strict";
  var A = window.Archive;
  var U = window.ArchiveUI;
  if (!A || !U) return;
  var esc = A.esc;

  function render(cfg) {
    var mount = document.querySelector("[data-mount]");
    if (!mount) return;
    var gallery = (cfg.rj.gallery || []).map(function (g, i) {
      return '<figure data-reveal style="--d:' + (i * 60) + 'ms">' +
        '<img src="' + esc(A.assetUrl(g.src)) + '" alt="' + esc(g.alt || g.caption) + '" loading="lazy" decoding="async" width="' + (g.w || 900) + '" height="' + (g.h || 1125) + '" style="width:100%;border:1px solid var(--line)">' +
        '<figcaption class="mono" style="margin-top:.6rem;color:var(--muted)">' + ("0" + (i + 1)).slice(-2) + " — " + esc(g.caption) + "</figcaption>" +
      "</figure>";
    }).join("");
    var repos = ((cfg.rj.repos && cfg.rj.repos.items) || []).map(function (r) {
      return '<a class="repo" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer" data-reveal>' +
        '<div class="repo__head"><span class="repo__name">' + esc(r.name) + '</span><span class="repo__lang">' + esc(r.lang || "") + "</span></div>" +
        "<p>" + esc(r.desc || "An experiment.") + "</p>" +
        '<div class="repo__foot"><span>' + esc(r.updated || "") + "</span><span>Open →</span></div></a>";
    }).join("");

    mount.innerHTML =
      '<header class="page-head"><div class="shell">' +
        '<span class="section__index">Var · archived branch</span>' +
        '<h1 class="page-head__title">The<br>Variant<br>Archive</h1>' +
        '<p class="lede" style="max-width:56ch">This timeline should not exist. It holds the experiments that never needed a client — poster studies, half-built tools, the watchlist that insists on being a design project.</p>' +
        '<div class="page-head__meta" style="margin-top:1.4rem"><span>Access · found by accident</span><span>Status · unsanctioned</span><span>Branch · variant</span></div>' +
      "</div></header>" +
      '<section class="section section--flush"><div class="shell">' +
        '<div class="section__head"><div data-reveal><span class="section__index">01 / Artefacts</span><h2 class="h-lg display">Loose frames.</h2></div>' +
        '<div class="section__aside" data-reveal><p class="section__note">Untitled, unfinished, unfiled. Click the logo five times on the home page if you ever lose the way back here.</p></div></div>' +
        '<div class="gallery" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">' + gallery + "</div>" +
      "</div></section>" +
      '<section class="section"><div class="shell">' +
        '<div class="section__head"><div data-reveal><span class="section__index">02 / Tools</span><h2 class="h-lg display">Built in the open.</h2></div>' +
        '<div class="section__aside" data-reveal><p class="section__note">Repositories that back the practice — some shipped, some still humming.</p></div></div>' +
        '<div class="repos">' + repos + "</div>" +
      "</div></section>" +
      '<section class="section"><div class="shell">' +
        '<div class="cta-band" data-reveal><div><h2>Back to the sanctioned timeline?</h2><p>The archive is where the work lives.</p></div>' +
        '<a class="btn btn--gold" href="work.html">Enter the archive</a></div>' +
      "</div></section>";

    var nodes = mount.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach(function (n) { n.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
      nodes.forEach(function (n) { io.observe(n); });
    }
    try { localStorage.setItem("archive-variant", "1"); } catch (e) {}
    U.unlockVariant(true);
    U.applyTheme("variant", false);
  }

  U.onConfig(function (cfg) { render(cfg); });
})();
