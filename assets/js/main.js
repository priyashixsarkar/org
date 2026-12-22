/* ORG India — shared behaviour: header/footer, hero, carousels, renderers */
(function () {
  "use strict";
  var D = window.ORG;
  var page = document.body.getAttribute("data-page") || "";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sectorName = function (id) { var s = D.sectors.filter(function (x) { return x.id === id; })[0]; return s ? s.name : id; };

  /* ── icons ── */
  var I = {
    chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
    chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
    chevD: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg>',
    landmark: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M24 6 6 15h36L24 6ZM10 20v14M19 20v14M29 20v14M38 20v14M6 40h36"/></svg>',
    cart: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M6 8h6l5 22h21l4-16H14"/><circle cx="19" cy="38" r="3"/><circle cx="35" cy="38" r="3"/></svg>',
    plane: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M44 8 4 22l14 6 6 14 20-34ZM18 28 44 8"/></svg>',
    people: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><circle cx="17" cy="16" r="6"/><circle cx="33" cy="18" r="5"/><path d="M5 40c0-8 5-13 12-13s12 5 12 13M31 28c7 0 12 4 12 12"/></svg>',
    leaf: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M8 40C8 20 20 8 42 6c0 22-12 34-30 32M8 40l16-16"/></svg>',
    pulse: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 26h9l5-12 8 22 6-14 3 4h9"/></svg>',
    chip: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="12" y="12" width="24" height="24" rx="3"/><path d="M18 6v6M30 6v6M18 36v6M30 36v6M6 18h6M6 30h6M36 18h6M36 30h6"/></svg>',
    badge: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M24 4l5 4 6-1 2 6 6 2-1 6 4 5-4 5 1 6-6 2-2 6-6-1-5 4-5-4-6 1-2-6-6-2 1-6-4-5 4-5-1-6 6-2 2-6 6 1 5-4Z"/><path d="m16 24 6 6 11-12"/></svg>',
    award: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><circle cx="24" cy="18" r="11"/><path d="m17 28-3 16 10-6 10 6-3-16"/></svg>',
    globe: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><circle cx="24" cy="24" r="20"/><path d="M4 24h40M24 4c-8 6-8 34 0 40M24 4c8 6 8 34 0 40"/></svg>',
    eye: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M3 24S11 10 24 10s21 14 21 14-8 14-21 14S3 24 3 24Z"/><circle cx="24" cy="24" r="6"/></svg>',
    check: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M24 4 8 10v12c0 11 7 19 16 22 9-3 16-11 16-22V10L24 4Z"/><path d="m16 24 6 6 10-12"/></svg>',
    bars: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M6 42h36M12 42V28M22 42V18M32 42V24M42 42V8"/></svg>'
  };

  /* ── generative art (SVG) ── */
  function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function art1() {
    var r = rng(7), out = "";
    for (var row = 0; row < 6; row++) {
      var y = 40 + row * 62;
      for (var i = 0; i < 20; i++) { out += '<circle cx="' + (30 + r() * 200) + '" cy="' + (y - 30 + r() * 80).toFixed(1) + '" r="' + (1 + r() * 4.2).toFixed(1) + '" fill="#fff" opacity="' + (.55 + r() * .45).toFixed(2) + '"/>'; }
      for (var j = 0; j < 14; j++) { out += '<circle cx="' + (250 + j * 17) + '" cy="' + (y + (r() - .5) * (14 - j) * 1.4).toFixed(1) + '" r="' + (1.1 + j * .16).toFixed(1) + '" fill="#fff"/>'; }
      out += '<rect x="' + (500 - (row % 3) * 20) + '" y="' + (y - 8) + '" width="' + (140 + (row % 3) * 20) + '" height="' + (row % 2 ? 22 : 14) + '" fill="#f5f0ea"/>';
    }
    return '<svg viewBox="0 0 640 420" role="img" aria-label="Scattered data points resolving into structured insight bars" xmlns="http://www.w3.org/2000/svg">' + out + '</svg>';
  }
  function art2() {
    var r = rng(21), dots = "", pts = [[60, 300], [110, 230], [150, 300], [195, 90], [255, 300], [300, 120], [440, 230], [520, 150], [590, 200]];
    for (var i = 0; i < 60; i++) { dots += '<circle cx="' + (20 + r() * 600).toFixed(0) + '" cy="' + (20 + r() * 380).toFixed(0) + '" r="' + (1 + r() * 2.4).toFixed(1) + '" fill="#fff" opacity="' + (.4 + r() * .6).toFixed(2) + '"/>'; }
    var path = pts.map(function (p) { return p.join(","); }).join(" "), nodes = pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#fff"/>'; }).join("");
    return '<svg viewBox="0 0 640 420" role="img" aria-label="A network of research locations" xmlns="http://www.w3.org/2000/svg">' + dots + '<polyline points="' + path + '" fill="none" stroke="#fff" stroke-width="1.4"/>' + nodes + '<circle cx="590" cy="200" r="16" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="590" cy="200" r="7" fill="#48ae88"/></svg>';
  }
  function art3() {
    return '<svg viewBox="0 0 640 420" role="img" aria-label="Growth bars inside concentric circles" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#fff"><circle cx="320" cy="210" r="132" stroke-width="1"/><path d="M120 330a230 230 0 0 1-30-130M520 90a230 230 0 0 1 30 130M200 40a220 220 0 0 1 90-28M440 380a220 220 0 0 1-90 28" stroke-width="2.4" stroke-linecap="round"/><path d="M110 300A220 220 0 0 1 180 70" stroke-width="2" opacity=".9"/><path d="M530 120A220 220 0 0 1 460 350" stroke-width="2" opacity=".9"/></g><g fill="#f5f0ea"><rect x="248" y="250" width="30" height="60"/><rect x="292" y="215" width="30" height="95"/><rect x="336" y="180" width="30" height="130"/><rect x="380" y="135" width="30" height="175"/></g></svg>';
  }
  var ARTS = [art1, art2, art3];
  function thumb(n) {
    var o = n === 1 ? '<circle cx="80" cy="60" r="40" fill="none" stroke="#fff" opacity=".6"/><circle cx="80" cy="60" r="70" fill="none" stroke="#48ae88" opacity=".8"/><rect x="190" y="80" width="140" height="10" fill="#f5f0ea"/><rect x="190" y="100" width="100" height="10" fill="#f5f0ea" opacity=".7"/>'
      : n === 2 ? '<g fill="#fff">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<circle cx="' + (50 + i * 34) + '" cy="' + (50 + Math.sin(i) * 26 + 40) + '" r="' + (2 + i % 4) + '"/>'; }).join("") + '</g><rect x="40" y="130" width="260" height="2" fill="#48ae88"/>'
      : '<path d="M20 150 L90 90 L150 120 L230 40 L330 70" fill="none" stroke="#f5741e" stroke-width="3"/><g fill="#fff"><circle cx="90" cy="90" r="5"/><circle cx="150" cy="120" r="5"/><circle cx="230" cy="40" r="5"/><circle cx="330" cy="70" r="5"/></g>';
    return '<svg viewBox="0 0 360 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="360" height="225" fill="' + (n === 2 ? "#2b3489" : "#000297") + '"/>' + o + '</svg>';
  }
  function flagSvg(n) {
    var f = {
      ng: '<svg viewBox="0 0 30 20"><rect width="10" height="20" fill="#008751"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#008751"/></svg>',
      bd: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#006a4e"/><circle cx="13" cy="10" r="6" fill="#f42a41"/></svg>',
      lk: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#ffbe29"/><rect x="1" y="1" width="6" height="18" fill="#00534e"/><rect x="7" y="1" width="3" height="18" fill="#eb7400"/><rect x="11" y="1" width="18" height="18" fill="#8d153a"/></svg>',
      np: '<svg viewBox="0 0 30 20"><path d="M3 1l20 9H12l11 9H3Z" fill="#dc143c" stroke="#003893" stroke-width="1.4"/></svg>'
    };
    return f[n];
  }

  /* ── header / footer ── */
  var NAV = [["index.html", "Home", "home"], ["about.html", "About Us", "about"], ["services.html", "Services", "services"], ["work.html", "Our Work", "work"], ["events-media.html", "Events & Media", "events"]];
  var parentOf = { case: "work", updates: "events", update: "events" };
  var activeKey = parentOf[page] || page;
  function header() {
    var links = NAV.map(function (n) { return '<a class="link" href="' + n[0] + '"' + (activeKey === n[2] ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("");
    var h = '<a class="skip" href="#main">Skip to content</a>' +
      '<div class="utility"><div class="wrap"><a href="about.html">About</a><a href="careers.html">Careers</a><a href="updates.html">Updates</a><a href="events-media.html#insights">Insights</a></div></div>' +
      '<header class="site-header"><div class="wrap"><a class="brand" href="index.html" aria-label="ORG India home"><img src="assets/img/logo.jpg" alt="ORG India" width="184" height="46"></a>' +
      '<button class="menu-toggle" aria-expanded="false" aria-controls="nav" aria-label="Open menu">' + I.menu + "</button>" +
      '<nav class="nav" id="nav" aria-label="Primary">' + links + '<a class="btn btn--orange" href="contact.html"' + (activeKey === "contact" ? ' aria-current="page"' : "") + ">Contact</a></nav></div></header>";
    var m = document.getElementById("site-header"); if (m) m.innerHTML = h;
    var t = $(".menu-toggle"), n = $("#nav");
    if (t) t.addEventListener("click", function () {
      var o = n.classList.toggle("open"); t.setAttribute("aria-expanded", o); t.innerHTML = o ? I.close : I.menu; document.body.style.overflow = o ? "hidden" : "";
    });
    $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { if (n.classList.contains("open")) { n.classList.remove("open"); document.body.style.overflow = ""; t.innerHTML = I.menu; t.setAttribute("aria-expanded", "false"); } }); });
  }
  function footer() {
    var c = D.contact, f = '<footer class="site-footer"><div class="wrap"><div class="foot-grid">' +
      '<div><img src="assets/img/logo.jpg" alt="ORG India" width="184" height="46"><p class="foot-tag">Six decades of market research insight. India\u2019s pioneering research institution, founded in 2004.</p></div>' +
      '<div><h5>Navigate</h5><ul><li><a href="index.html">Home</a></li><li><a href="about.html">About Us</a></li><li><a href="services.html">Services</a></li><li><a href="work.html">Our Work</a></li><li><a href="events-media.html">Events &amp; Media</a></li><li><a href="careers.html">Careers</a></li></ul></div>' +
      '<div><h5>Contact</h5><address><a href="mailto:' + c.email + '">' + c.email + "</a><br>" + c.phone + "<br><br>" + c.address.join("<br>") + "</address></div>" +
      '<div><h5>Branches</h5><p class="branches">' + c.branches.join(" &nbsp;|&nbsp; ") + "</p></div></div></div>" +
      '<div class="foot-bottom"><div class="wrap"><span>\u00A9 2026 ORG India. All rights reserved.</span><span>Market Research \u00B7 Est. 2004</span></div></div></footer>';
    var m = document.getElementById("site-footer"); if (m) m.innerHTML = f;
  }

  /* ── carousels ── */
  function carousel(root) {
    var track = $(".carousel-track", root), prev = $("[data-prev]", root), next = $("[data-next]", root);
    if (!track) return;
    function step() { var c = track.children[0]; return c ? c.getBoundingClientRect().width + 22 : 300; }
    function upd() { if (prev) prev.disabled = track.scrollLeft < 4; if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; }
    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: reduced ? "auto" : "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: reduced ? "auto" : "smooth" }); });
    track.addEventListener("scroll", function () { window.requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener("resize", upd); upd();
  }
  var navBtns = '<div class="car-nav"><button data-prev aria-label="Previous">' + I.chevL + '</button><button data-next aria-label="Next">' + I.chevR + "</button></div>";

  /* ── hero ── */
  function hero() {
    var root = $("#hero"); if (!root) return;
    var track = $(".hero-track", root), slides = $$(".hero-slide", root), dotsEl = $(".dots", root), cnt = $(".counter", root), cur = 0, timer;
    slides.forEach(function (s, i) { var art = $(".hero-art", s); if (art) art.innerHTML = ARTS[i](); });
    slides.forEach(function (s, i) { var b = document.createElement("button"); b.setAttribute("aria-label", "Show slide " + (i + 1)); b.addEventListener("click", function () { go(i, true); }); dotsEl.appendChild(b); });
    function go(i, user) {
      cur = (i + slides.length) % slides.length; track.style.transform = "translateX(-" + cur * 100 + "%)";
      $$("button", dotsEl).forEach(function (b, k) { b.setAttribute("aria-current", k === cur); });
      slides.forEach(function (s, k) { s.setAttribute("aria-hidden", k !== cur); $$("a", s).forEach(function (a) { a.tabIndex = k === cur ? 0 : -1; }); });
      cnt.textContent = "0" + (cur + 1) + " / 0" + slides.length; if (user) restart();
    }
    function restart() { clearInterval(timer); if (!reduced) timer = setInterval(function () { go(cur + 1); }, 7000); }
    root.addEventListener("mouseenter", function () { clearInterval(timer); }); root.addEventListener("mouseleave", restart);
    root.addEventListener("focusin", function () { clearInterval(timer); });
    go(0); restart();
  }

  /* ── counters + reveal ── */
  function counters() {
    $$("[data-count]").forEach(function (el) {
      var end = parseFloat(el.getAttribute("data-count")), dec = (el.getAttribute("data-count").split(".")[1] || "").length, suf = el.getAttribute("data-suffix") || "";
      if (reduced || !("IntersectionObserver" in window)) { el.textContent = end.toFixed(dec) + suf; return; }
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.disconnect(); var t0 = performance.now(); (function tick(t) { var p = Math.min(1, (t - t0) / 1400), v = end * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec) + suf; if (p < 1) requestAnimationFrame(tick); })(t0); }); }, { threshold: .5 });
      io.observe(el);
    });
  }
  function reveal() {
    var els = $$(".reveal"); if (!("IntersectionObserver" in window) || reduced) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ── renderers ── */
  function projectCard(p) {
    return '<article class="project"><span class="meta">' + esc(p.client) + "</span><h3>" + esc(p.title) + "</h3><p>" + esc(p.summary) + '</p><div class="scale"><span>' + esc(p.scale) + '</span><a class="arrow-link" href="case.html?id=' + p.id + '" aria-label="Case summary: ' + esc(p.title) + '">Case</a></div></article>';
  }
  function home() {
    var u = $("#home-updates"); if (u) {
      u.innerHTML = D.updates.slice(0, 3).map(function (x) { return '<article class="update-card"><span class="when">' + esc(x.sector) + " \u00B7 " + x.year + "</span><h3>" + esc(x.title) + '</h3><a class="arrow-link" href="update.html?id=' + x.id + '">Read more</a></article>'; }).join("");
    }
    var wn = $("#whatsnew-links"); if (wn) wn.innerHTML = D.updates.slice(0, 3).map(function (x, i) { return '<a href="update.html?id=' + x.id + '">' + (i === 0 ? '<span class="tag-new">NEW</span>' : "") + "<span>" + esc(x.title) + "</span></a>"; }).join("");
    var sp = $("#home-projects"); if (sp) sp.innerHTML = D.projects.slice(0, 6).map(projectCard).join("");
    var bl = $("#home-blogs"); if (bl) bl.innerHTML = D.blogs.map(function (b) { return '<article class="post"><div class="thumb">' + thumb(b.art) + '</div><div class="body"><span class="cat">' + esc(b.cat) + "</span><h3>" + esc(b.title) + "</h3><p>" + esc(b.excerpt) + '</p><div class="foot"><span>' + b.date + "</span><span>" + b.read + "</span></div></div></article>"; }).join("");
    var fl = $("#flags"); if (fl) fl.innerHTML = [["ng", "Nigeria"], ["bd", "Bangladesh"], ["lk", "Sri Lanka"], ["np", "Nepal"]].map(function (f) { return '<div class="flag">' + flagSvg(f[0]) + "<span>" + f[1] + "</span></div>"; }).join("");
  }

  function about() {
    var t = $("#timeline"); if (t) t.innerHTML = D.journey.map(function (j) { return '<div class="t-item reveal' + (j.now ? " now" : "") + '"><div class="t-body"><span class="t-year" aria-hidden="true">' + j.y.slice(0, 4) + "</span><h3>" + esc(j.y) + " \u00B7 " + esc(j.t) + "</h3><p>" + esc(j.d) + "</p></div></div>"; }).join("");
    var acc = $("#team"); if (!acc) return;
    var keys = Object.keys(D.team), html = "";
    keys.forEach(function (k, gi) {
      html += '<div class="acc-item"><h3 style="margin:0"><button class="acc-btn" aria-expanded="' + (gi === 0) + '" aria-controls="p' + gi + '" id="b' + gi + '">' + esc(k) + I.chevD + '</button></h3><div class="acc-panel' + (gi === 0 ? " open" : "") + '" id="p' + gi + '" role="region" aria-labelledby="b' + gi + '"><div class="team-grid">' +
        D.team[k].map(function (p, pi) { return '<button class="person" data-g="' + k + '" data-i="' + pi + '"><div class="avatar" aria-hidden="true">' + esc(initials(p.name)) + "</div><h3>" + esc(p.name) + '</h3><span class="role">' + esc(p.role) + "</span>" + (p.cred ? '<span class="cred">' + esc(p.cred) + "</span>" : "") + '<span class="more">View profile</span></button>'; }).join("") + "</div></div></div>";
    });
    acc.innerHTML = html;
    $$(".acc-btn", acc).forEach(function (b) { b.addEventListener("click", function () { var o = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", !o); document.getElementById(b.getAttribute("aria-controls")).classList.toggle("open", !o); }); });
    var dlg = $("#profile"); if (!dlg) return;
    $$(".person", acc).forEach(function (b) {
      b.addEventListener("click", function () {
        var p = D.team[b.getAttribute("data-g")][+b.getAttribute("data-i")];
        $(".modal-body", dlg).innerHTML = '<div class="avatar" aria-hidden="true">' + esc(initials(p.name)) + '</div><div class="modal-text"><button class="modal-close" aria-label="Close profile">&times;</button><span class="eyebrow">Profile</span><h3>' + esc(p.name) + '</h3><span class="role">' + esc(p.role) + "</span>" + (p.cred ? '<p class="cred" style="color:var(--muted)">' + esc(p.cred) + "</p>" : "") + "<p>" + esc(p.bio) + "</p></div>";
        $(".modal-close", dlg).addEventListener("click", function () { dlg.close(); });
        if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      });
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }
  function initials(n) { var w = n.replace(/^(Prof\.|Dr\.|Shri\.?)\s+/i, "").split(/\s+/); return (w[0][0] + (w[1] ? w[w.length - 1][0] : "")).toUpperCase(); }

  function work() {
    var sp = $("#spotlight"); if (sp) sp.innerHTML = D.projects.map(projectCard).join("");
    var sec = $("#sectors-grid"); if (sec) sec.innerHTML = D.sectors.map(function (s) {
      var n = D.projects.filter(function (p) { return p.sector === s.id; }).length;
      return '<a class="sector" href="work.html?sector=' + s.id + '#gallery">' + I[s.icon] + "<b>" + esc(s.name) + "</b><span>" + n + (n === 1 ? " study" : " studies") + "</span></a>";
    }).join("");
    var cl = $("#clients"); if (cl) cl.innerHTML = D.clientGroups.map(function (g) { return "<div><h3>" + esc(g.title) + "</h3><ul>" + g.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></div>"; }).join("");
    var g = $("#gallery-grid"); if (!g) return;
    var fs = $("#f-sector"), fm = $("#f-method");
    fs.innerHTML = '<option value="">All sectors</option>' + D.sectors.map(function (s) { return '<option value="' + s.id + '">' + esc(s.name) + "</option>"; }).join("");
    var ms = D.methods.filter(function (m) { return D.projects.some(function (p) { return p.method === m; }); });
    fm.innerHTML = '<option value="">All methods</option>' + ms.map(function (m) { return '<option>' + esc(m) + "</option>"; }).join("");
    var q = new URLSearchParams(location.search); if (q.get("sector")) fs.value = q.get("sector");
    function draw() {
      var list = D.projects.filter(function (p) { return (!fs.value || p.sector === fs.value) && (!fm.value || p.method === fm.value); });
      $("#gallery-count").textContent = list.length + (list.length === 1 ? " project" : " projects");
      g.innerHTML = list.length ? list.map(function (p) {
        return '<a class="gal-card" href="case.html?id=' + p.id + '"><span class="client">' + esc(p.client) + "</span><h3>" + esc(p.title) + '</h3><div class="tags"><span class="tag">' + esc(sectorName(p.sector)) + '</span><span class="tag method">' + esc(p.method) + "</span></div><p>" + esc(p.summary) + '</p><span class="scale">' + esc(p.scale) + "</span></a>";
      }).join("") : '<div class="empty" style="grid-column:1/-1">No projects match these filters yet.</div>';
    }
    fs.addEventListener("change", draw); fm.addEventListener("change", draw); draw();
  }
  function casePage() {
    var q = new URLSearchParams(location.search), p = D.projects.filter(function (x) { return x.id === q.get("id"); })[0] || D.projects[7];
    document.title = p.title + " \u2013 ORG India";
    $("#case-title").textContent = p.title; $("#case-client").textContent = p.client;
    $("#case-facts").innerHTML = [["Client", p.client], ["Research question", p.question], ["Method", p.method], ["Coverage", p.coverage], ["Sector", sectorName(p.sector)]].concat(p.fy ? [["Period", "FY " + p.fy]] : []).map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("");
    $("#case-summary").textContent = p.summary;
    var i = D.projects.indexOf(p), nx = D.projects[(i + 1) % D.projects.length];
    $("#case-next").href = "case.html?id=" + nx.id; $("#case-next").textContent = "Next: " + nx.title;
  }

  function updatesPage() {
    var list = $("#updates-list"); if (!list) return;
    var fy = $("#u-year"), fs = $("#u-sector"), years = D.updates.map(function (u) { return u.year; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort().reverse();
    fy.innerHTML = '<option value="">All years</option>' + years.map(function (y) { return "<option>" + y + "</option>"; }).join("");
    var secs = D.updates.map(function (u) { return u.sector; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    fs.innerHTML = '<option value="">All sectors</option>' + secs.map(function (s) { return "<option>" + esc(s) + "</option>"; }).join("");
    function draw() {
      var r = D.updates.filter(function (u) { return (!fy.value || String(u.year) === fy.value) && (!fs.value || u.sector === fs.value); });
      list.innerHTML = r.length ? r.map(function (u) { return '<a class="list-card" href="update.html?id=' + u.id + '"><span class="when">' + u.year + " \u00B7 " + esc(u.sector) + "</span><h3>" + esc(u.title) + "</h3><p>" + esc(u.excerpt) + '</p><span class="arrow-link">Learn more</span></a>'; }).join("") : '<div class="empty">No updates match these filters.</div>';
    }
    fy.addEventListener("change", draw); fs.addEventListener("change", draw); draw();
  }
  function updatePage() {
    var q = new URLSearchParams(location.search), u = D.updates.filter(function (x) { return x.id === q.get("id"); })[0] || D.updates[0];
    document.title = u.title + " \u2013 ORG India";
    $("#u-title").textContent = u.title; $("#u-meta").textContent = u.sector + " \u00B7 " + u.year;
    $("#u-body").innerHTML = u.body.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    var others = D.updates.filter(function (x) { return x !== u; }).slice(0, 2);
    $("#u-more").innerHTML = others.map(function (x) { return '<a class="list-card" href="update.html?id=' + x.id + '"><span class="when">' + x.year + "</span><h3>" + esc(x.title) + '</h3><span class="arrow-link">Read more</span></a>'; }).join("");
  }
  function events() {
    var a = $("#insights-grid"); if (a) a.innerHTML = D.insights.map(function (i, k) { return '<article class="post"><div class="thumb">' + thumb(k % 3 + 1) + '</div><div class="body"><span class="cat">' + esc(i.cat) + "</span><h3>" + esc(i.title) + "</h3><p>" + esc(i.summary) + "</p></div></article>"; }).join("");
    var p = $("#perspectives"); if (p) p.innerHTML = D.perspectives.map(function (x) { return '<article class="card"><span class="meta">' + esc(x.author) + " \u00B7 " + esc(x.role) + "</span><h3>" + esc(x.title) + "</h3></article>"; }).join("");
    var f = $("#newsletter"); if (f) f.addEventListener("submit", function (e) { e.preventDefault(); var em = $("input", f).value.trim(); if (!/^\S+@\S+\.\S+$/.test(em)) { $("input", f).focus(); return; } location.href = "mailto:" + D.contact.email + "?subject=" + encodeURIComponent("Newsletter subscription") + "&body=" + encodeURIComponent("Please add " + em + " to the ORG India CXO newsletter."); });
  }
  function careers() {
    var r = $("#roles"); if (!r) return;
    r.innerHTML = D.roles.map(function (x) { return '<article class="job"><div><h3>' + esc(x.title) + "</h3><p>" + esc(x.resp) + '</p></div><dl><dt>Location</dt><dd>' + esc(x.loc) + "</dd><dt>Experience</dt><dd>" + esc(x.exp) + '</dd></dl><a class="btn" href="contact.html?role=' + encodeURIComponent(x.title) + '#enquiry">Apply now</a></article>'; }).join("");
  }
  function contact() {
    var form = $("#enquiry-form"); if (!form) return;
    var q = new URLSearchParams(location.search), role = q.get("role");
    if (role) { var ab = $("#about"), o = document.createElement("option"); o.textContent = "Careers: " + role; ab.appendChild(o); ab.value = o.textContent; $("#as").value = "Job applicant"; }
    $("#c-branches").innerHTML = D.contact.branches.map(function (b) { return '<span class="chip">' + esc(b) + "</span>"; }).join("");
    form.addEventListener("submit", function (e) {
      e.preventDefault(); var ok = true;
      $$("[data-req]", form).forEach(function (f) {
        var v = f.value.trim(), bad = !v || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(v));
        f.parentElement.classList.toggle("has-error", bad); if (bad) ok = false;
      });
      if (!ok) { var first = $(".has-error input,.has-error textarea", form); if (first) first.focus(); return; }
      var d = {}; $$("input,select,textarea", form).forEach(function (f) { if ((f.type === "radio" && !f.checked) || !f.name) return; d[f.name] = f.value.trim(); });
      var body = ["Name: " + d.name, "Organisation: " + d.org, "Role: " + d.role, "Work email: " + d.email, "Mobile: " + (d.mobile || "-"), "Contacting as: " + d.as, "Enquiry type: " + d.about, "Preferred contact: " + d.method, "Preferred time: " + (d.time || "No preference"), "", d.message].join("\n");
      $("#notice").classList.add("show"); $("#notice").focus();
      window.location.href = "mailto:" + D.contact.email + "?subject=" + encodeURIComponent("Website enquiry: " + d.about) + "&body=" + encodeURIComponent(body);
    });
  }

  /* ── boot ── */
  header(); footer();
  var runners = { home: home, about: about, work: work, case: casePage, updates: updatesPage, update: updatePage, events: events, careers: careers, contact: contact };
  if (runners[page]) runners[page]();
  $$("[data-carousel-host]").forEach(function (host) {
    var nav = $("[data-nav]", host); if (nav) nav.innerHTML = navBtns;
    carousel(host);
  });
  hero(); counters(); reveal();
})();
