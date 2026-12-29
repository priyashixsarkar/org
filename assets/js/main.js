/* ═══════════════════════════════════════════════════════════════════
   ORG India: SITE BEHAVIOUR  (assets/js/main.js)
   Runs on every page. It builds the header and footer, fills each page with content from data.js,
   and adds the interactive parts (menus, search, slider, carousels, filters, forms, card animation).

   MAP OF THIS FILE (search for the number, e.g. "5." to jump):
     1. Icons                 6. Scroll effects (counters, reveal)
     2. Flags                 7. Card motion
     3. Header & footer       8. Solutions flip cards
     4. Carousels             9. Forms
     5. Home hero slider     10. Page builders (home, about, work, case, updates, events, careers, contact)
     BOOT (bottom) = what runs on load

   QUICK CHANGES
     - Words / lists / people / projects .... assets/js/data.js
     - Menu items and promo boxes ........... MENUS in section 3
     - Slider speed ......................... restart() in section 5 (7500 ms)
     - Look of anything ..................... assets/css/styles.css
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ═══════════════════════════════════════════════════════════════
     SETUP: shared helpers used everywhere below
     D = the content from data.js. page = the name in <body data-page="..."> which decides which page function runs (see BOOT at the bottom).
     $ = find one element, $$ = find all, esc = make text safe to put in HTML.
     ═══════════════════════════════════════════════════════════════ */
  var D = window.ORG;
  var page = document.body.getAttribute("data-page") || "";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sectorName = function (id) { var s = D.sectors.filter(function (x) { return x.id === id; })[0]; return s ? s.name : id; };
  var IMGS = ["assets/img/topic-airport.jpg", "assets/img/topic-digital.jpg", "assets/img/topic-sustain.jpg", "assets/img/topic-ev-bus.jpg", "assets/img/hero-updates.jpg", "assets/img/hero-events.jpg"];
  var pick = function (i) { return IMGS[i % IMGS.length]; };
  var imgTag = function (src) { return '<img src="' + src + '" alt="" loading="lazy">'; };


  /* ═══════════════════════════════════════════════════════════════
     1. ICONS (inline SVG)
     Used by the menus, cards and sector tiles. To add an icon: add a new entry in I below, then use its name as "ic" in MENUS or "icon" in data.js sectors.
     ═══════════════════════════════════════════════════════════════ */
  /* ── icons ── */
  var S = 'viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"';
  var I = {
    chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
    chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
    chevD: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.6-4.6"/></svg>',
    play: '<svg viewBox="0 0 8 8" fill="currentColor" width="10" height="10"><path d="M1 1v6l6-3z"/></svg>',
    pause: '<svg viewBox="0 0 8 8" fill="currentColor" width="10" height="10"><path d="M1.5 1h2v6h-2zM4.5 1h2v6h-2z"/></svg>',
    tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 12 4 4 8-8"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    landmark: '<svg ' + S + '><path d="M24 6 6 15h36L24 6ZM10 20v14M19 20v14M29 20v14M38 20v14M6 40h36"/></svg>',
    cart: '<svg ' + S + '><path d="M6 8h6l5 22h21l4-16H14"/><circle cx="19" cy="38" r="3"/><circle cx="35" cy="38" r="3"/></svg>',
    plane: '<svg ' + S + '><path d="M44 8 4 22l14 6 6 14 20-34ZM18 28 44 8"/></svg>',
    people: '<svg ' + S + '><circle cx="17" cy="16" r="6"/><circle cx="33" cy="18" r="5"/><path d="M5 40c0-8 5-13 12-13s12 5 12 13M31 28c7 0 12 4 12 12"/></svg>',
    leaf: '<svg ' + S + '><path d="M8 40C8 20 20 8 42 6c0 22-12 34-30 32M8 40l16-16"/></svg>',
    pulse: '<svg ' + S + '><path d="M4 26h9l5-12 8 22 6-14 3 4h9"/></svg>',
    chip: '<svg ' + S + '><rect x="12" y="12" width="24" height="24" rx="3"/><path d="M18 6v6M30 6v6M18 36v6M30 36v6M6 18h6M6 30h6M36 18h6M36 30h6"/></svg>',
    badge: '<svg ' + S + '><path d="M24 4 8 10v12c0 11 7 19 16 22 9-3 16-11 16-22V10L24 4Z"/><path d="m16 24 6 6 10-12"/></svg>',
    bars: '<svg ' + S + '><path d="M6 42h36M12 42V28M22 42V18M32 42V24M42 42V8"/></svg>',
    eye: '<svg ' + S + '><path d="M3 24S11 10 24 10s21 14 21 14-8 14-21 14S3 24 3 24Z"/><circle cx="24" cy="24" r="6"/></svg>',
    globe: '<svg ' + S + '><circle cx="24" cy="24" r="20"/><path d="M4 24h40M24 4c-8 6-8 34 0 40M24 4c8 6 8 34 0 40"/></svg>',
    award: '<svg ' + S + '><circle cx="24" cy="18" r="11"/><path d="m17 28-3 16 10-6 10 6-3-16"/></svg>',
    brief: '<svg ' + S + '><rect x="6" y="14" width="36" height="26" rx="3"/><path d="M17 14v-4h14v4M6 26h36"/></svg>',
    news: '<svg ' + S + '><rect x="8" y="8" width="32" height="32" rx="3"/><path d="M15 17h18M15 24h18M15 31h10"/></svg>',
    mic: '<svg ' + S + '><rect x="17" y="6" width="14" height="22" rx="7"/><path d="M10 24a14 14 0 0 0 28 0M24 38v6"/></svg>',
    book: '<svg ' + S + '><path d="M8 8h14a4 4 0 0 1 4 4v28a3 3 0 0 0-3-3H8V8ZM40 8H26v32a3 3 0 0 1 3-3h11V8Z"/></svg>',
    flag: '<svg ' + S + '><path d="M10 44V6M10 8h26l-6 8 6 8H10"/></svg>'
  };


  /* ═══════════════════════════════════════════════════════════════
     2. FLAGS
     Small SVG flags for the "international" strip on the home page (Nigeria, Bangladesh, Sri Lanka, Nepal).
     ═══════════════════════════════════════════════════════════════ */
  /* ── generative art kept for cards without photos ── */
  function flagSvg(n) {
    var f = {
      ng: '<svg viewBox="0 0 30 20"><rect width="10" height="20" fill="#008751"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#008751"/></svg>',
      bd: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#006a4e"/><circle cx="13" cy="10" r="6" fill="#f42a41"/></svg>',
      lk: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#ffbe29"/><rect x="1" y="1" width="6" height="18" fill="#00534e"/><rect x="7" y="1" width="3" height="18" fill="#eb7400"/><rect x="11" y="1" width="18" height="18" fill="#8d153a"/></svg>',
      np: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><path d="M5 1l16 8H11l10 9H5Z" fill="#dc143c" stroke="#003893" stroke-width="1.2"/></svg>'
    };
    return f[n];
  }


  /* ═══════════════════════════════════════════════════════════════
     3. HEADER & FOOTER
     MENUS = the four mega-menus. Each has a label, a link, a list of items (t = title, d = description, href = link, ic = icon) and a "promo" box on the right.
     TO CHANGE the menu text or links: edit MENUS. TO CHANGE the logo/utility bar/Contact button: edit header() below. TO CHANGE the footer: edit footer().
     ═══════════════════════════════════════════════════════════════ */
  /* ── header / footer ── */
  var MENUS = [
    { key: "about", label: "About Us", href: "about", items: [
      { t: "About ORG India", d: "An institution built on a vision and re-established with renewed purpose.", href: "about", ic: "landmark" },
      { t: "Our Journey", d: "From Dr. Vikram Sarabhai's founding in 1962 to today.", href: "about#journey", ic: "bars" },
      { t: "Vision & Approach", d: "A trusted knowledge partner built on collaboration.", href: "about#vision", ic: "eye" },
      { t: "Meet the Team", d: "Board of Directors, Advisors and Consultants.", href: "about#team-section", ic: "people" },
      { t: "Certifications", d: "ISO 9001:2015, MRSI and ESOMAR standards.", href: "about#certifications", ic: "badge" },
      { t: "Careers", d: "Join a legacy of research.", href: "careers", ic: "brief" }],
      promo: { t: "Six decades of insight", p: "Founded in 1962, re-established in 2004, trusted across India and international markets.", a: "Read our story", href: "about#journey" } },
    { key: "services", label: "Services", href: "services", items: [
      { t: "Retail Research", d: "Retail audits and tracking with AI and computer vision.", href: "services#retail", ic: "cart" },
      { t: "Social Research", d: "Evaluations and surveys that stand up to public scrutiny.", href: "services#social", ic: "people" },
      { t: "Consumer Research", d: "Pricing, brand, concept and go-to-market evidence.", href: "services#consumer", ic: "pulse" },
      { t: "B2B Research & Consulting", d: "Demand estimation, feasibility and market assessment.", href: "services#b2b", ic: "chip" },
      { t: "Research Methodologies", d: "Quantitative, qualitative and technology-enabled.", href: "services#methods", ic: "book" },
      { t: "Field-to-Insight Workflow", d: "Five steps from research design to delivery.", href: "services#workflow", ic: "flag" }],
      promo: { t: "Custom research", p: "Our seasoned experts design research around the decision you need to make.", a: "Talk to us", href: "contact#enquiry" } },
    { key: "work", label: "Our Work", href: "work", items: [
      { t: "Spotlight Projects", d: "Signature studies that shaped policy and strategy.", href: "work#spotlight-section", ic: "award" },
      { t: "Project Gallery", d: "Filter 14 studies by sector and method.", href: "work#gallery", ic: "bars" },
      { t: "Sectors We Serve", d: "Seven sectors, from government to technology.", href: "work#sectors", ic: "globe" },
      { t: "Clients & Partners", d: "Government, multilaterals and corporates.", href: "work#clients-section", ic: "landmark" }],
      promo: { t: "Research that creates impact", p: "14+ signature projects, 51 field locations and 1.2 million interviews.", a: "See our work", href: "work" } },
    { key: "events", label: "Events & Media", href: "events-media", items: [
      { t: "Updates", d: "Programme milestones and announcements by year.", href: "updates", ic: "news" },
      { t: "Insights Archive", d: "Articles and reports from the research team.", href: "events-media#insights", ic: "book" },
      { t: "Leadership Perspectives", d: "A monthly thought-leadership blog.", href: "events-media#perspectives-section", ic: "mic" },
      { t: "Press Coverage", d: "ORG India in the news.", href: "events-media#press", ic: "flag" }],
      promo: { t: "CXO newsletter", p: "A quarterly briefing on market trends and changing purchase habits.", a: "Subscribe", href: "events-media#newsletter-section" } }
  ];
  /* which menu is highlighted for each page (inner pages light up their parent menu) */
  var parentOf = { case: "work", updates: "events", update: "events", careers: "about" };
  var activeKey = parentOf[page] || page;

  /* builds the top bar, logo, menus, Contact button and the search pop-up; also wires hover/click/keyboard behaviour of the menus */
  function header() {
    var nav = MENUS.map(function (m, i) {
      var cur = activeKey === m.key ? ' aria-current="page"' : "";
      return '<li class="nav-item" data-i="' + i + '"><button type="button" aria-expanded="false" aria-haspopup="true"' + cur + ">" + m.label + I.chevD + '</button><div class="mega"><div class="wrap"><div class="mega-grid"><div class="mega-list">' +
        m.items.map(function (x) { return '<a href="' + x.href + '"><span class="mega-ico">' + I[x.ic] + '</span><span><b>' + x.t + '</b><span class="d">' + x.d + "</span></span></a>"; }).join("") +
        '</div><div class="mega-promo"><h4>' + m.promo.t + "</h4><p>" + m.promo.p + '</p><a href="' + m.promo.href + '">' + m.promo.a + " \u2192</a></div></div></div></div></li>";
    }).join("");
    var h = '<a class="skip" href="#main">Skip to content</a>' +
      '<div class="utility"><div class="wrap"><a href="about">About</a><a href="careers">Careers</a><a href="updates">Updates</a></div></div>' +
      '<header class="site-header"><div class="wrap"><a class="brand-logo" href="/" aria-label="ORG India home"><img src="assets/img/logo.jpg" alt="ORG India" width="168" height="42"></a>' +
      '<nav class="nav" id="nav" aria-label="Primary"><ul>' + nav + '</ul><div class="nav-tools"><button class="icon-btn" type="button" id="search-open" aria-label="Search the site">' + I.search + '</button><a class="btn btn--pill" href="contact">Contact Us</a></div></nav>' +
      '<button class="icon-btn menu-toggle" type="button" aria-expanded="false" aria-controls="nav" aria-label="Open menu">' + I.menu + "</button></div></header>" +
      '<div class="search-pop" id="search-pop" role="dialog" aria-modal="true" aria-label="Search"><div class="search-box"><input type="text" id="search-input" placeholder="Search services, projects, updates\u2026" aria-label="Search"><div class="search-results" id="search-results"></div></div></div>';
    var m = document.getElementById("site-header"); if (m) m.innerHTML = h;

    var items = $$(".nav-item"), canHover = window.matchMedia("(min-width: 981px)");
    function closeAll(except) { items.forEach(function (it) { if (it !== except) { it.classList.remove("open"); $("button", it).setAttribute("aria-expanded", "false"); } }); }
    items.forEach(function (it) {
      var b = $("button", it);
      b.addEventListener("click", function () { var o = canHover.matches ? true : !it.classList.contains("open"); /* on desktop hover has already opened it, so a click must not toggle it shut */ closeAll(it); it.classList.toggle("open", o); b.setAttribute("aria-expanded", o); });
      it.addEventListener("mouseenter", function () { if (canHover.matches) { closeAll(it); it.classList.add("open"); b.setAttribute("aria-expanded", "true"); } });
      it.addEventListener("mouseleave", function () { if (canHover.matches) { it.classList.remove("open"); b.setAttribute("aria-expanded", "false"); } });
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".nav-item")) closeAll(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeAll(); closeSearch(); } });

    var t = $(".menu-toggle"), n = $("#nav");
    t.addEventListener("click", function () { var o = n.classList.toggle("open"); t.setAttribute("aria-expanded", o); t.innerHTML = o ? I.close : I.menu; document.body.style.overflow = o ? "hidden" : ""; });
    $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { n.classList.remove("open"); document.body.style.overflow = ""; t.innerHTML = I.menu; t.setAttribute("aria-expanded", "false"); }); });

    /* search pop-up: "index" is the list of things people can find. Pages are listed by hand; projects, updates and team come from data.js automatically. */
    /* search */
    var pop = $("#search-pop"), inp = $("#search-input"), res = $("#search-results");
    var index = [
      ["Home", "/", "Page"], ["About Us", "about", "Page"], ["Our Journey", "about#journey", "About"], ["Meet the Team", "about#team-section", "About"],
      ["Services", "services", "Page"], ["Retail Research", "services#retail", "Service"], ["Social Research", "services#social", "Service"], ["Consumer Research", "services#consumer", "Service"], ["B2B Research & Consulting", "services#b2b", "Service"],
      ["Our Work", "work", "Page"], ["Events & Media", "events-media", "Page"], ["Updates", "updates", "Page"], ["Careers", "careers", "Page"], ["Contact", "contact", "Page"]
    ].concat(D.projects.map(function (p) { return [p.title + " \u2013 " + p.client, "case?id=" + p.id, "Project"]; }))
      .concat(D.updates.map(function (u) { return [u.title, "update?id=" + u.id, "Update"]; }))
      .concat(D.team["Board of Directors"].map(function (p) { return [p.name + " \u2013 " + p.role, "about#team-section", "Team"]; }));
    function render(q) {
      q = q.trim().toLowerCase();
      var r = (q ? index.filter(function (x) { return x[0].toLowerCase().indexOf(q) > -1; }) : index.slice(0, 8)).slice(0, 12);
      res.innerHTML = r.length ? r.map(function (x) { return '<a href="' + x[1] + '"><small>' + x[2] + "</small>" + esc(x[0]) + "</a>"; }).join("") : '<p style="padding:14px 6px;margin:0;color:#555">No results.</p>';
    }
    var lastFocus = null;
    function openSearch() { lastFocus = document.activeElement; pop.classList.add("open"); render(""); setTimeout(function () { inp.focus(); }, 30); }
    function closeSearch() { if (!pop.classList.contains("open")) return; pop.classList.remove("open"); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
    /* keep Tab inside the open search pop-up (it is a modal dialog) */
    pop.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = $$("input,a[href]", pop); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    $("#search-open").addEventListener("click", openSearch);
    pop.addEventListener("click", function (e) { if (e.target === pop) closeSearch(); });
    inp.addEventListener("input", function () { render(inp.value); });
  }

  /* builds the footer (company links, address, phone, email, branches). Address/phone/email come from data.js "contact". */
  function footer() {
    var c = D.contact, tel = c.phone.split("/")[0].replace(/[^\d+]/g, ""), f = '<footer class="site-footer">' +
      '<div class="foot-strip"><div class="wrap"><div class="foot-lock"><img src="assets/img/logo.jpg" alt="ORG India" width="136" height="34"><span>Operations Research Guild India \u00B7 Est. 2004</span></div>' +
      '<div class="foot-quick"><a href="tel:' + tel + '">' + I.phone + "<span>" + esc(c.phone) + '</span></a><a class="foot-mail" href="mailto:' + esc(c.email) + '">' + I.mail + "<span>" + esc(c.email) + "</span></a>" +
      (page === "contact" ? "" : '<a class="foot-cta" href="contact#enquiry">Enquire</a>') + "</div></div></div>" +
      '<div class="wrap"><div class="foot-grid">' +
      '<div><img src="assets/img/logo.jpg" alt="ORG India" width="160" height="40"><p>Six decades of market research insight. India\u2019s pioneering research institution, founded in 2004.</p><p>Branches: ' + c.branches.join(" | ") + "</p></div>" +
      '<div><h5>Company</h5><ul><li><a href="about">About Us</a></li><li><a href="services">Services</a></li><li><a href="work">Our Work</a></li><li><a href="events-media">Events &amp; Media</a></li><li><a href="careers">Careers</a></li><li><a href="contact">Contact</a></li></ul></div>' +
      '<div><h5>Get in Touch</h5><div class="foot-row">' + I.pin + "<address><strong>Registered Office</strong><br>" + c.address.join("<br>") + '</address></div><div class="foot-row">' + I.phone + '<p>' + c.phone + '</p></div><div class="foot-row">' + I.mail + '<p><a href="mailto:' + c.email + '">' + c.email + "</a></p></div></div></div></div>" +
      '<div class="foot-bottom"><div class="wrap">\u00A9 2026 ORG India. All rights reserved. Market Research \u00B7 Est. 2004</div></div></footer>';
    var m = document.getElementById("site-footer"); if (m) m.innerHTML = f;
  }
  /* pins the footer to the bottom of the screen with only its top strip showing; the rest slides up when you reach the end (see CSS 22d). Delete the "pin" class line to switch this off. */
  function footerPin() {
    var f = $(".site-footer"), s = $(".foot-strip"); if (!f || !s) return;
    function measure() { var r = document.documentElement.style; r.setProperty("--foot", f.offsetHeight + "px"); r.setProperty("--peek", s.offsetHeight + "px"); }
    measure(); window.addEventListener("resize", measure); window.addEventListener("load", measure);
    if (window.ResizeObserver) new ResizeObserver(measure).observe(f);
    document.documentElement.classList.add("pin");
  }


  /* ═══════════════════════════════════════════════════════════════
     4. CAROUSELS
     Scrolling rows with previous/next arrows (the .carousel-track in the HTML). navBtns = the arrow buttons markup.
     ═══════════════════════════════════════════════════════════════ */
  /* ── carousels ── */
  function carousel(root) {
    var track = $(".carousel-track", root), prev = $("[data-prev]", root), next = $("[data-next]", root);
    if (!track) return;
    function step() { var c = track.children[0]; return c ? c.getBoundingClientRect().width + 14 : 300; }
    function upd() { if (prev) prev.disabled = track.scrollLeft < 4; if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; }
    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: reduced ? "auto" : "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: reduced ? "auto" : "smooth" }); });
    track.addEventListener("scroll", function () { window.requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener("resize", upd); upd();
  }
  var navBtns = '<div class="car-nav"><button data-prev aria-label="Previous">' + I.chevL + '</button><button data-next aria-label="Next">' + I.chevR + "</button></div>";


  /* ═══════════════════════════════════════════════════════════════
     5. HOME HERO SLIDER
     Auto-advances every 7.5 seconds (change 7500 in restart()); pauses on hover/focus. Slide text and pictures are in index.html; the "What's new" panel on the right comes from data.js updates.
     ═══════════════════════════════════════════════════════════════ */
  /* ── hero ── */
  function hero() {
    var root = $("#hero"); if (!root) return;
    var slides = $$(".hero-slide", root), dotsEl = $(".dots", root), cnt = $(".counter", root), cur = 0, timer;
    slides.forEach(function (s, i) { $(".hero-bg", s).style.backgroundImage = s.getAttribute("data-bg").split("|").map(function (u) { return "url(" + u + ")"; }).join(","); var b = document.createElement("button"); b.setAttribute("aria-label", "Show slide " + (i + 1)); b.addEventListener("click", function () { go(i, true); }); dotsEl.appendChild(b); });
    function go(i, user) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("active", k === cur); s.setAttribute("aria-hidden", k !== cur); $$("a,button", s).forEach(function (a) { a.tabIndex = k === cur ? 0 : -1; }); });
      $$("button", dotsEl).forEach(function (b, k) { b.setAttribute("aria-current", k === cur); });
      cnt.textContent = "0" + (cur + 1) + " / 0" + slides.length; if (user) restart();
    }
    var paused = false;
    function restart() { clearInterval(timer); if (!reduced && !paused) timer = setInterval(function () { go(cur + 1); }, 7500); }
    root.addEventListener("mouseenter", function () { clearInterval(timer); }); root.addEventListener("mouseleave", restart); root.addEventListener("focusin", function () { clearInterval(timer); }); root.addEventListener("focusout", restart);
    /* pause / play button (accessibility: moving content must be stoppable). Not needed when the visitor prefers reduced motion, because then it never auto-plays. */
    var ui = $(".hero-ui .wrap", root);
    if (ui && !reduced) {
      var pb = document.createElement("button"); pb.type = "button"; pb.className = "hero-pause";
      var setPaused = function (p) { paused = p; pb.setAttribute("aria-pressed", p); pb.setAttribute("aria-label", p ? "Play slideshow" : "Pause slideshow"); pb.innerHTML = p ? I.play : I.pause; restart(); };
      pb.addEventListener("click", function () { setPaused(!paused); }); ui.appendChild(pb); setPaused(false);
    }
    go(0); restart();
    var wn = $("#hero-news-list"); if (wn) wn.innerHTML = D.updates.slice(0, 4).map(function (u, i) { return '<a class="news-card" href="update?id=' + u.id + '">' + imgTag(pick(i)) + '<span><span class="tag">New</span><span class="t">' + esc(u.title) + "</span></span></a>"; }).join("");
  }


  /* ═══════════════════════════════════════════════════════════════
     6. SCROLL EFFECTS
     counters() = numbers that count up (data-count attribute in the HTML). reveal() = fade-in of .reveal elements.
     ═══════════════════════════════════════════════════════════════ */
  function counters() {
    $$("[data-count]").forEach(function (el) {
      var end = parseFloat(el.getAttribute("data-count")), dec = (el.getAttribute("data-count").split(".")[1] || "").length, suf = el.getAttribute("data-suffix") || "";
      if (reduced || !("IntersectionObserver" in window)) { el.textContent = end.toFixed(dec) + suf; return; }
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.disconnect(); var t0 = performance.now(); (function tick(t) { var p = Math.min(1, (t - t0) / 1300), v = end * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec) + suf; if (p < 1) requestAnimationFrame(tick); })(t0); }); }, { threshold: .5 });
      io.observe(el);
    });
  }
  function reveal() {
    var els = $$(".reveal"); if (!("IntersectionObserver" in window) || reduced) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .1 });
    els.forEach(function (e) { io.observe(e); });
  }


  /* ═══════════════════════════════════════════════════════════════
     7. CARD MOTION
     To add a card type to the animation, add its CSS class to ALL. To exclude one from hover effects, add it to NOFX. Visuals are in styles.css section 22.
     ═══════════════════════════════════════════════════════════════ */
  /* cards: staggered entrance when scrolled into view, plus hover effects (lift, sheen that follows the cursor, accent bar) */
  function cardMotion() {
    var ALL = ".cc,.t-card,.res,.card,.project,.value,.person,.svc-card,.prod,.step,.gal-card,.sector,.job,.compare>div,.stat-cards>*,.trust .box,.sol-card,.news-card,.update-card";
    var NOFX = ".res,.sol-card,.news-card,.compare>div,.trust .box,.update-card";
    var io = ("IntersectionObserver" in window && !reduced) ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } }); }, { threshold: .12 }) : null;
    function scan() {
      $$(ALL).forEach(function (c) {
        if (c.hasAttribute("data-m")) return; c.setAttribute("data-m", "");
        if (!c.matches(NOFX)) c.classList.add("fx");
        if (!io) return;
        var sibs = Array.prototype.filter.call(c.parentNode.children, function (x) { return x.matches(ALL); });
        c.style.setProperty("--d", Math.min(sibs.indexOf(c), 6));
        c.classList.add("card-anim"); io.observe(c);
      });
    }
    scan();
    /* cards that are drawn later (gallery filters, carousels) get the same treatment */
    var main = $("main") || document.body, t = 0;
    if ("MutationObserver" in window) new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 60); }).observe(main, { childList: true, subtree: true });
    if (!io) return;
    var raf = 0;
    document.addEventListener("mousemove", function (e) {
      var c = e.target.closest && e.target.closest(".fx"); if (!c || raf) return;
      raf = requestAnimationFrame(function () { raf = 0; var r = c.getBoundingClientRect(); c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    });
  }


  /* ═══════════════════════════════════════════════════════════════
     7b. PAGE MOTION: everything else that is not a card
     Headings, text, buttons, links, images, list items, form fields and footer items animate in as they scroll into view
     (the cards are handled by cardMotion above). A thin progress bar at the top shows how far down the page you are.
     TO CHANGE: add a selector to MOVE to animate more things, or to SKIP to leave an area alone. Look and speed: styles.css section 22b.
     ═══════════════════════════════════════════════════════════════ */
  function pageMotion() {
    if (reduced) return;
    var bar = document.createElement("div"); bar.className = "scroll-bar"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar);
    var tick = 0;
    function progress() { var h = document.documentElement.scrollHeight - window.innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ")"; tick = 0; }
    window.addEventListener("scroll", function () { if (!tick) tick = requestAnimationFrame(progress); }, { passive: true }); progress();
    if (!("IntersectionObserver" in window)) return;
    var MOVE = "main h1,main h2,main h3,main h4,main p,main .eyebrow,main .pill,main .btn,main .arrow-link,main li,main img,main figure,main dl>div,main .chip,main .flag,main .form-grid>div,main .fgrid>*,main .acc-item,main .facts-table>div," +
      "footer h5,footer p,footer li,footer img,footer address,footer .foot-row";
    var SKIP = ".card-anim,.reveal,.hero,.photo-hero,.mega,.search-pop,dialog,.orb,.sol-card,.carousel-track,.modal,.site-header,.utility,.modal-side";
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("rv-in"); io.unobserve(e.target); } }); }, { threshold: .08, rootMargin: "0px 0px -30px 0px" });
    function variant(el) { var t = el.tagName; return (t === "IMG" || t === "FIGURE") ? "rv-zoom" : (t === "LI" ? "rv-left" : (el.matches(".btn,.chip,.pill,.flag") ? "rv-pop" : "")); }
    function scan() {
      $$(MOVE).forEach(function (el) {
        if (el.hasAttribute("data-rv") || el.closest(SKIP)) return; el.setAttribute("data-rv", "");
        var sibs = Array.prototype.filter.call(el.parentNode.children, function (x) { return x.matches(MOVE); });
        el.style.setProperty("--rd", Math.min(sibs.indexOf(el), 6));
        el.classList.add("rv"); var v = variant(el); if (v) el.classList.add(v);
        io.observe(el);
      });
    }
    scan();
    var t = 0; if ("MutationObserver" in window) new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 60); }).observe(document.body, { childList: true, subtree: true });
  }

  /* ═══════════════════════════════════════════════════════════════
     8. SOLUTIONS FLIP CARDS
     Hover flips them on desktop (pure CSS); this only adds tap-to-flip on touch screens.
     ═══════════════════════════════════════════════════════════════ */
  /* solution cards: hover flips on desktop; on touch screens a tap flips (and flips back) */
  function flipCards() {
    var cards = $$(".sol-card"); if (!cards.length || !window.matchMedia("(hover: none)").matches) return;
    cards.forEach(function (c) {
      c.addEventListener("click", function (e) {
        if (e.target.closest("a")) return;
        var on = !c.classList.contains("is-flipped");
        cards.forEach(function (o) { o.classList.remove("is-flipped"); });
        c.classList.toggle("is-flipped", on); c.blur();
      });
    });
  }

  /* ═══ 8b. WHOLE-CARD LINKS ═══ a card that holds one link opens it when you click anywhere on the card (not just the small link).
     Ctrl/Cmd/Shift-click opens a new tab; selecting text or clicking another button/link does nothing extra.
     TO CHANGE which cards behave like this: edit the list in CARD_LINKS. */
  var CARD_LINKS = ".cc,.project,.prod,.job,.sol-card";
  function wholeCards() {
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.target.closest("a,button,input,select,textarea,label,summary")) return;
      var c = e.target.closest(CARD_LINKS); if (!c) return;
      if (c.classList.contains("sol-card") && window.matchMedia("(hover: none)").matches) return; /* touch: first tap flips it (flipCards) */
      var a = c.querySelector("a[href]"); if (!a) return;
      if (window.getSelection && String(window.getSelection())) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey) window.open(a.href, "_blank", "noopener"); else window.location.href = a.href;
    });
  }


  /* ═══════════════════════════════════════════════════════════════
     9. FORMS (enquiry + newsletter)
     post() sends data to the Node server (/api/...). If there is no server (static hosting or opening the file directly) the forms fall back to opening the visitor's email app (mailFallback).
     bindEnquiry() checks the required fields (data-req), then sends the form. Server-side rules are in server.js.
     ═══════════════════════════════════════════════════════════════ */
  /* ── forms: sent to the Node.js API (/api/...). On a static host or file:// there is no API,
        so they fall back to opening the visitor's email app. ── */
  function post(url, data) {
    if (!window.fetch || location.protocol === "file:") return Promise.resolve({ offline: true });
    return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(function (r) {
      if ([404, 405, 501].indexOf(r.status) > -1) return { offline: true };
      return r.json().then(function (j) { return { ok: r.ok && j.ok, error: j.error }; }, function () { return { offline: true }; });
    }, function () { return { offline: true }; });
  }
  function say(box, html, bad) {
    if (!box) return; if (!box.hasAttribute("data-mail")) box.setAttribute("data-mail", box.innerHTML);
    box.innerHTML = html; box.classList.toggle("bad", !!bad); box.classList.add("show"); box.focus();
  }
  function mailFallback(box, subject, body) {
    if (box) { box.innerHTML = box.getAttribute("data-mail") || box.innerHTML; box.classList.remove("bad"); box.classList.add("show"); box.focus(); }
    window.location.href = "mailto:" + D.contact.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }
  function bindEnquiry(form) {
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault(); var ok = true;
      $$("[data-req]", form).forEach(function (f) { var v = f.value.trim(), bad = !v || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(v)); f.parentElement.classList.toggle("has-error", bad); if (bad) ok = false; });
      if (!ok) { var first = $(".has-error input,.has-error textarea,.has-error select", form); if (first) first.focus(); return; }
      var d = {}; $$("input,select,textarea", form).forEach(function (f) { if ((f.type === "radio" && !f.checked) || !f.name) return; d[f.name] = f.value.trim(); });
      var btn = $("button[type=submit]", form), box = $(".notice", form.parentElement); if (btn) btn.disabled = true;
      post("/api/enquiry", d).then(function (r) {
        if (btn) btn.disabled = false;
        if (r.ok) { say(box, "<strong>Thank you.</strong> We have received your enquiry and will get back to you soon."); form.reset(); }
        else if (r.offline) {
          var lines = []; Object.keys(d).forEach(function (k) { if (d[k] && k !== "message" && k !== "website") lines.push(k.charAt(0).toUpperCase() + k.slice(1) + ": " + d[k]); });
          mailFallback(box, "Website enquiry" + (d.about ? ": " + d.about : ""), lines.join("\n") + "\n\n" + (d.message || ""));
        } else say(box, esc(r.error || "Sorry, something went wrong. Please try again."), true);
      });
    });
  }


  /* ═══════════════════════════════════════════════════════════════
     10. PAGE BUILDERS (one function per page)
     Each page's HTML has empty placeholders (e.g. <div id="home-projects">); the functions below fill them using data.js. To change WHICH items show, edit the function; to change the WORDS, edit data.js.
     projectCard / resCard = the shared card templates (edit these to change how all project / resource cards look).
     ═══════════════════════════════════════════════════════════════ */
  /* ── renderers ── */
  function projectCard(p) {
    return '<article class="project"><span class="meta">' + esc(p.client) + "</span><h3>" + esc(p.title) + "</h3><p>" + esc(p.summary) + '</p><div class="scale"><span>' + esc(p.scale) + '</span><a class="arrow-link" href="case?id=' + p.id + '" aria-label="Case summary: ' + esc(p.title) + '">Case</a></div></article>';
  }
  function resCard(href, img, tagCls, tag, title, p, foot) { return '<a class="res" href="' + href + '">' + imgTag(img) + '<span class="tag ' + tagCls + '">' + tag + '</span><div class="rb"><h3>' + esc(title) + "</h3>" + (p ? "<p>" + esc(p) + "</p>" : "") + (foot ? "<small>" + foot + "</small>" : "") + "</div></a>"; }

  /* HOME page (data-page="home"): project cards, update + blog cards, flags, solution list, home enquiry form */
  function home() {
    var sp = $("#home-projects"); if (sp) sp.innerHTML = D.projects.slice(0, 8).map(projectCard).join("");
    var rs = $("#home-resources"); if (rs) {
      var out = [];
      D.updates.slice(0, 3).forEach(function (u, i) { out.push(resCard("update?id=" + u.id, pick(i + 1), "cta", "Update", u.title, "", u.year + " \u00B7 " + esc(u.sector))); });
      D.blogs.forEach(function (b, i) { out.push(resCard("events-media#insights", pick(i), "dark", "Blog", b.title, "", esc(b.cat))); });
      rs.innerHTML = out.join("");
    }
    var fl = $("#flags"); if (fl) fl.innerHTML = [["ng", "Nigeria"], ["bd", "Bangladesh"], ["lk", "Sri Lanka"], ["np", "Nepal"]].map(function (f) { return '<div class="flag">' + flagSvg(f[0]) + "<span>" + f[1] + "</span></div>"; }).join("");
    $$(".cc-head .ic").forEach(function (el) { el.innerHTML = I.tick; });
    var sl = $("#sol-list"); if (sl) sl.innerHTML = [["Retail Research", "services#retail", "cart"], ["Social Research", "services#social", "people"], ["Consumer Consulting", "services#consumer", "pulse"], ["B2B Consulting", "services#b2b", "chip"]].map(function (x) { return '<a href="' + x[1] + '"><span class="ti">' + I[x[2]] + "</span>" + x[0] + "</a>"; }).join("");
    bindEnquiry($("#home-form"));
  }

  /* team helpers: initials() makes the letters shown when a person has no photo */
  function initials(n) { var w = n.replace(/^(Prof\.|Dr\.|Shri\.?)\s+/i, "").split(/\s+/); return (w[0][0] + (w[1] ? w[w.length - 1][0] : "")).toUpperCase(); }
  function avatar(p) { return p.photo ? '<img src="' + p.photo + '" alt="' + esc(p.name) + '" loading="lazy">' : esc(initials(p.name)); }

  /* ABOUT page: journey timeline, team accordion and the profile pop-up */
  function about() {
    var t = $("#timeline"); if (t) t.innerHTML = D.journey.map(function (j) { return '<div class="t-item reveal' + (j.now ? " now" : "") + '"><div class="t-body"><span class="t-year">' + esc(j.y) + "</span><h3>" + esc(j.t) + "</h3><p>" + esc(j.d) + "</p></div></div>"; }).join("");
    var acc = $("#team"); if (!acc) return;
    var keys = Object.keys(D.team), html = "";
    keys.forEach(function (k, gi) {
      html += '<div class="acc-item"><h3 style="margin:0"><button class="acc-btn" aria-expanded="' + (gi === 0) + '" aria-controls="p' + gi + '" id="b' + gi + '">' + esc(k) + I.chevD + '</button></h3><div class="acc-panel' + (gi === 0 ? " open" : "") + '" id="p' + gi + '" role="region" aria-labelledby="b' + gi + '"><div class="team-grid">' +
        D.team[k].map(function (p, pi) { return '<button class="person" data-g="' + k + '" data-i="' + pi + '"><div class="avatar" aria-hidden="true">' + avatar(p) + "</div><h3>" + esc(p.name) + '</h3><span class="prole">' + esc(p.role) + "</span>" + (p.cred ? '<span class="cred">' + esc(p.cred) + "</span>" : "") + '<span class="more">View profile \u2192</span></button>'; }).join("") + "</div></div></div>";
    });
    acc.innerHTML = html;
    $$(".acc-btn", acc).forEach(function (b) { b.addEventListener("click", function () { var o = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", !o); document.getElementById(b.getAttribute("aria-controls")).classList.toggle("open", !o); }); });
    var dlg = $("#profile"); if (!dlg) return;
    $$(".person", acc).forEach(function (b) {
      b.addEventListener("click", function () {
        var p = D.team[b.getAttribute("data-g")][+b.getAttribute("data-i")];
        $(".modal-body", dlg).innerHTML = '<div class="modal-side"><div class="avatar" aria-hidden="true">' + avatar(p) + '</div></div><div class="modal-text"><button class="modal-close" aria-label="Close profile">&times;</button><span class="eyebrow">Profile</span><h3>' + esc(p.name) + '</h3><span class="prole">' + esc(p.role) + "</span>" + (p.cred ? '<p style="color:var(--muted)">' + esc(p.cred) + "</p>" : "") + "<p>" + esc(p.bio) + "</p></div>";
        $(".modal-close", dlg).addEventListener("click", function () { dlg.close(); });
        if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      });
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }

  /* WORK page: spotlight carousel, sector tiles, client lists, and the filterable project gallery */
  function work() {
    var sp = $("#spotlight"); if (sp) sp.innerHTML = D.projects.map(projectCard).join("");
    var sec = $("#sectors-grid"); if (sec) sec.innerHTML = D.sectors.map(function (s) {
      var n = D.projects.filter(function (p) { return p.sector === s.id; }).length;
      return '<a class="sector" href="work?sector=' + s.id + '#gallery">' + I[s.icon] + "<b>" + esc(s.name) + "</b><span>" + n + (n === 1 ? " study" : " studies") + "</span></a>";
    }).join("");
    var cl = $("#clients"); if (cl) cl.innerHTML = D.clientGroups.map(function (g) { return "<div><h3>" + esc(g.title) + "</h3><ul>" + g.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></div>"; }).join("");
    var g = $("#gallery-grid"); if (!g) return;
    var fs = $("#f-sector"), fm = $("#f-method");
    fs.innerHTML = '<option value="">All sectors</option>' + D.sectors.map(function (s) { return '<option value="' + s.id + '">' + esc(s.name) + "</option>"; }).join("");
    var ms = D.methods.filter(function (m) { return D.projects.some(function (p) { return p.method === m; }); });
    fm.innerHTML = '<option value="">All methods</option>' + ms.map(function (m) { return "<option>" + esc(m) + "</option>"; }).join("");
    var q = new URLSearchParams(location.search); if (q.get("sector")) fs.value = q.get("sector");
    function draw() {
      var list = D.projects.filter(function (p) { return (!fs.value || p.sector === fs.value) && (!fm.value || p.method === fm.value); });
      $("#gallery-count").textContent = list.length + (list.length === 1 ? " project" : " projects");
      g.innerHTML = list.length ? list.map(function (p) {
        return '<a class="gal-card" href="case?id=' + p.id + '"><span class="client">' + esc(p.client) + "</span><h3>" + esc(p.title) + '</h3><div class="tags"><span class="tag">' + esc(sectorName(p.sector)) + '</span><span class="tag method">' + esc(p.method) + "</span></div><p>" + esc(p.summary) + '</p><span class="scale">' + esc(p.scale) + "</span></a>";
      }).join("") : '<div class="empty" style="grid-column:1/-1">No projects match these filters yet.</div>';
    }
    fs.addEventListener("change", draw); fm.addEventListener("change", draw); draw();
  }
  /* CASE page (case.html?id=...): one project's details */
  function casePage() {
    var q = new URLSearchParams(location.search), p = D.projects.filter(function (x) { return x.id === q.get("id"); })[0] || D.projects[7];
    document.title = p.title + " \u2013 ORG India";
    $("#case-title").textContent = p.title; $("#case-client").textContent = p.client;
    $("#case-facts").innerHTML = [["Client", p.client], ["Research question", p.question], ["Method", p.method], ["Coverage", p.coverage], ["Sector", sectorName(p.sector)]].concat(p.fy ? [["Period", "FY " + p.fy]] : []).map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("");
    $("#case-summary").textContent = p.summary;
    var i = D.projects.indexOf(p), nx = D.projects[(i + 1) % D.projects.length];
    $("#case-next").href = "case?id=" + nx.id; $("#case-next").textContent = "Next: " + nx.title;
  }

  /* UPDATES list page (updates.html): year and sector filters */
  function updatesPage() {
    var list = $("#updates-list"); if (!list) return;
    var fy = $("#u-year"), fs = $("#u-sector"), years = D.updates.map(function (u) { return u.year; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort().reverse();
    fy.innerHTML = '<option value="">All years</option>' + years.map(function (y) { return "<option>" + y + "</option>"; }).join("");
    var secs = D.updates.map(function (u) { return u.sector; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    fs.innerHTML = '<option value="">All sectors</option>' + secs.map(function (s) { return "<option>" + esc(s) + "</option>"; }).join("");
    function draw() {
      var r = D.updates.filter(function (u) { return (!fy.value || String(u.year) === fy.value) && (!fs.value || u.sector === fs.value); });
      list.innerHTML = r.length ? r.map(function (u) { return '<a class="list-card" href="update?id=' + u.id + '"><span class="when">' + u.year + " \u00B7 " + esc(u.sector) + "</span><h3>" + esc(u.title) + "</h3><p>" + esc(u.excerpt) + '</p><span class="arrow-link">Learn more</span></a>'; }).join("") : '<div class="empty">No updates match these filters.</div>';
    }
    fy.addEventListener("change", draw); fs.addEventListener("change", draw); draw();
  }
  /* single UPDATE page (update.html?id=...) */
  function updatePage() {
    var q = new URLSearchParams(location.search), u = D.updates.filter(function (x) { return x.id === q.get("id"); })[0] || D.updates[0];
    document.title = u.title + " \u2013 ORG India";
    $("#u-title").textContent = u.title; $("#u-meta").textContent = u.sector + " \u00B7 " + u.year;
    $("#u-body").innerHTML = u.body.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    var others = D.updates.filter(function (x) { return x !== u; }).slice(0, 2);
    $("#u-more").innerHTML = others.map(function (x) { return '<a class="list-card" href="update?id=' + x.id + '"><span class="when">' + x.year + "</span><h3>" + esc(x.title) + '</h3><span class="arrow-link">Read more</span></a>'; }).join("");
  }
  /* EVENTS & MEDIA page: insights cards, perspectives, CXO newsletter sign-up */
  function events() {
    var a = $("#insights-grid"); if (a) a.innerHTML = D.insights.map(function (i, k) { return resCard("updates", pick(k + 1), k === 2 ? "accent" : "brand", i.cat, i.title, i.summary, ""); }).join("");
    var p = $("#perspectives"); if (p) p.innerHTML = D.perspectives.map(function (x) { return '<article class="card"><span class="meta">' + esc(x.author) + " \u00B7 " + esc(x.role) + "</span><h3>" + esc(x.title) + "</h3></article>"; }).join("");
    var f = $("#newsletter"); if (f) f.addEventListener("submit", function (e) {
      e.preventDefault(); var inp = $("input", f), em = inp.value.trim();
      if (!/^\S+@\S+\.\S+$/.test(em)) { inp.focus(); return; }
      var box = $("#nl-notice"); if (!box) { box = document.createElement("p"); box.id = "nl-notice"; box.className = "notice"; box.setAttribute("role", "status"); box.setAttribute("tabindex", "-1"); box.style.cssText = "max-width:560px;margin:16px auto 0;text-align:left"; f.parentNode.insertBefore(box, f.nextSibling); }
      post("/api/newsletter", { email: em }).then(function (r) {
        if (r.ok) { f.reset(); say(box, "<strong>Thank you.</strong> You are on the list for the ORG India CXO newsletter."); }
        else if (r.offline) location.href = "mailto:" + D.contact.email + "?subject=" + encodeURIComponent("Newsletter subscription") + "&body=" + encodeURIComponent("Please add " + em + " to the ORG India CXO newsletter.");
        else say(box, esc(r.error || "Sorry, something went wrong. Please try again."), true);
      });
    });
  }
  /* CAREERS page: open roles from data.js */
  function careers() {
    var r = $("#roles"); if (!r) return;
    r.innerHTML = D.roles.map(function (x) { return '<article class="job"><div><h3>' + esc(x.title) + "</h3><p>" + esc(x.resp) + '</p></div><dl><dt>Location</dt><dd>' + esc(x.loc) + "</dd><dt>Experience</dt><dd>" + esc(x.exp) + '</dd></dl><a class="btn btn--pill" href="contact?role=' + encodeURIComponent(x.title) + '#enquiry">Apply now</a></article>'; }).join("");
  }
  /* CONTACT page: pre-selects a role when coming from "Apply now", shows branches, handles the enquiry form */
  function contact() {
    var form = $("#enquiry-form"); if (!form) return;
    var q = new URLSearchParams(location.search), role = q.get("role");
    if (role) { var ab = $("#about"), o = document.createElement("option"); o.textContent = "Careers: " + role; ab.appendChild(o); ab.value = o.textContent; $("#as").value = "Job applicant"; }
    $("#c-branches").innerHTML = D.contact.branches.map(function (b) { return '<span class="chip">' + esc(b) + "</span>"; }).join("");
    bindEnquiry(form);
  }


  /* ═══════════════════════════════════════════════════════════════
     CLEAN ADDRESS: a link such as work#gallery scrolls to that section, then the "#gallery" is removed from the address bar,
     so every page address stays short (/work). Works for links on the same page and from other pages.
     ═══════════════════════════════════════════════════════════════ */
  function tidyAddress() {
    function go() {
      var id = decodeURIComponent((location.hash || "").slice(1)); if (!id) return;
      var el = document.getElementById(id);
      if (el) el.scrollIntoView({ block: "start" });
      history.replaceState(null, "", location.pathname + location.search);
    }
    window.addEventListener("hashchange", go);
    if (location.hash) setTimeout(go, 350); /* wait until the page has drawn its content */
  }


  /* ═══════════════════════════════════════════════════════════════
     BOOT: runs when the page loads
     Builds header + footer on every page, then runs the function for this page (runners: key = the data-page value in the HTML), then the shared effects.
     To add a new page: give its <body> a data-page name, write a function for it above, and add it to runners.
     ═══════════════════════════════════════════════════════════════ */
  /* ── boot ── */
  header(); footer(); footerPin();
  var runners = { home: home, about: about, work: work, case: casePage, updates: updatesPage, update: updatePage, events: events, careers: careers, contact: contact };
  if (runners[page]) runners[page]();
  $$("[data-carousel-host]").forEach(function (host) { var nav = $("[data-nav]", host); if (nav) nav.innerHTML = navBtns; carousel(host); });
  hero(); counters(); reveal(); flipCards(); wholeCards(); cardMotion(); pageMotion();
  tidyAddress();
})();
