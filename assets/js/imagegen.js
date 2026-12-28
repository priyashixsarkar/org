/* Automatic photo generation on the page (Gemini / Nano Banana, through the site's own backend).
   - Asks GET /api/images which generated photos exist and swaps them in.
   - For photos that do not exist yet it calls POST /api/generate-image { key } (one request per photo, 3 at a time),
     shows a loading shimmer + "Generating image..." badge meanwhile, and swaps the photo in when it arrives.
   - Failures retry automatically (up to 3 tries), then show "Retry". If the whole service is unavailable
     (no billing, bad key) it shows a single notice instead of one error per picture.
   The original image stays in place as the fallback, and nothing happens at all when there is no backend
   (GitHub Pages, file://). The API key never reaches the browser: it lives in .env on the server. */
(function () {
  "use strict";
  if (!window.fetch || location.protocol === "file:") return;

  var TARGETS = ".photo-hero,.ti,.hero-slide,.diamond .photo,img[data-gen],img[src*='photos/']";
  var MAX_TRIES = 3, PARALLEL = 3;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function keyOf(el) {
    var src = el.getAttribute("data-gen") || el.getAttribute("data-bg") || el.getAttribute("style") || el.getAttribute("src") || "";
    var m = src.match(/photos\/([\w-]+)\.jpg/); return m ? m[1] : (/^[\w-]+$/.test(src) ? src : "");
  }
  function abs(u) { return new URL(u, location.href).href; }
  function getJSON(url, opts) { return fetch(url, opts).then(function (r) { return r.json().then(function (j) { j.httpStatus = r.status; return j; }); }); }

  /* ── show the finished picture ── */
  function paint(el, url) {
    var full = abs(url);
    if (el.tagName === "IMG") { el.onerror = null; el.src = full; el.classList.add("gen-in"); return; }
    if (el.classList.contains("hero-slide")) { var bg = el.querySelector(".hero-bg"); if (bg) bg.style.backgroundImage = "url(" + full + ")"; return; }
    if (el.classList.contains("photo-hero")) { el.style.setProperty("--img", "url(" + full + ")"); return; }
    if (el.classList.contains("ti")) { el.style.setProperty("--ph", "url(" + full + ")"); return; }
    el.style.backgroundImage = "url(" + full + ")";
  }
  /* the element the loading badge sits in (an <img> cannot hold children) */
  function hostOf(el) { return el.tagName === "IMG" ? el.parentNode : el; }

  function badge(el, state, msg, onRetry) {
    var host = hostOf(el); if (!host) return;
    var old = host.querySelector(":scope > .gen-ov[data-for='" + (el.__genId = el.__genId || Math.random().toString(36).slice(2)) + "']");
    if (old) old.remove();
    var shim = host.querySelector(":scope > .gen-shimmer"); 
    if (state === "done" || state === "quiet") { if (shim) shim.remove(); host.classList.remove("gen-host"); return; }
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.classList.add("gen-host");
    if (!shim) { shim = document.createElement("span"); shim.className = "gen-shimmer"; shim.setAttribute("aria-hidden", "true"); host.appendChild(shim); }
    shim.style.display = state === "loading" ? "" : "none";
    var ov = document.createElement("span"); ov.className = "gen-ov gen-" + state; ov.setAttribute("data-for", el.__genId);
    if (state === "loading") {
      ov.setAttribute("role", "status"); ov.innerHTML = '<i class="gen-spin" aria-hidden="true"></i><span class="gen-msg"></span>';
      ov.querySelector(".gen-msg").textContent = msg || "Generating image\u2026";
    } else {
      ov.setAttribute("role", "alert"); ov.innerHTML = '<span class="gen-msg"></span><span class="gen-retry" role="button" tabindex="0">Retry</span>';
      ov.querySelector(".gen-msg").textContent = msg || "Image unavailable";
      var rb = ov.querySelector(".gen-retry"), go = function (e) { e.preventDefault(); e.stopPropagation(); onRetry(); };
      rb.addEventListener("click", go); rb.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") go(e); });
    }
    host.appendChild(ov);
  }

  /* ── one-notice-for-everything banner (no billing, bad key, daily limit, ...) ── */
  var note;
  function dismissed() { try { return sessionStorage.getItem("gen-note-off"); } catch (e) { return false; } }
  function notice(msg, onRetry) {
    if (dismissed()) return;
    if (!note) {
      note = document.createElement("div"); note.className = "gen-note"; note.setAttribute("role", "alert");
      note.innerHTML = '<span class="gen-note-t"></span><button type="button" class="gen-note-retry">Retry</button><button type="button" class="gen-note-x" aria-label="Dismiss">&times;</button>';
      note.querySelector(".gen-note-x").addEventListener("click", function () { try { sessionStorage.setItem("gen-note-off", "1"); } catch (e) { /* private mode */ } note.remove(); note = null; });
      document.body.appendChild(note);
    }
    note.querySelector(".gen-note-t").textContent = "Photo generation unavailable: " + msg + " The original images are shown.";
    note.querySelector(".gen-note-retry").onclick = function () { note.remove(); note = null; onRetry(); };
  }

  var GLOBAL = { not_configured: 1, no_quota: 1, auth: 1, no_model: 1, daily_limit: 1 };
  var FRIENDLY = { busy: "Image service is busy", network: "Connection problem", rate_limit: "Too many requests, retry shortly", no_image: "No image was returned", rejected: "Couldn\u2019t generate this image" };
  function friendly(r) { return FRIENDLY[r.code] || "Image unavailable"; }

  /* ── generate one key, update every element that uses it ── */
  function run(key, els, retry) {
    var tries = 0;
    return new Promise(function (done) {
      function attempt() {
        tries++;
        els.forEach(function (el) { badge(el, "loading", tries > 1 ? "Retrying (" + tries + "/" + MAX_TRIES + ")\u2026" : null); });
        getJSON("/api/generate-image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: key, retry: !!(retry && tries === 1) }) })
          .then(function (r) {
            if (r.ok) {
              var img = new Image(); /* load it first so the swap does not flash */
              img.onload = img.onerror = function () { els.forEach(function (el) { paint(el, r.url); badge(el, "done"); }); done(true); };
              img.src = abs(r.url); return;
            }
            fail(r);
          }, function () { fail({ code: "network", error: "Could not reach the server.", retryable: true }); });
      }
      function fail(r) {
        if (GLOBAL[r.code]) { els.forEach(function (el) { badge(el, "quiet"); }); done({ global: r }); return; }
        if (r.retryable && tries < MAX_TRIES) { setTimeout(attempt, tries * 4000); return; }
        els.forEach(function (el) { badge(el, "error", friendly(r), function () { run(key, els, true); }); });
        done(false);
      }
      attempt();
    });
  }

  /* ── boot ── */
  function start(retry) {
    getJSON("/api/images").then(function (info) {
      if (!info || !info.ok || !info.enabled) return; /* no backend or not configured: keep the original images, say nothing */
      var groups = {}, order = [];
      $$(TARGETS).forEach(function (el) { var k = keyOf(el); if (!k || el.__genDone) return; (groups[k] = groups[k] || []).push(el); if (order.indexOf(k) < 0) order.push(k); });
      var missing = [];
      order.forEach(function (k) {
        if (info.images && info.images[k]) { groups[k].forEach(function (el) { el.__genDone = 1; paint(el, info.images[k]); }); } else missing.push(k);
      });
      if (!missing.length) return;
      /* above-the-fold first, then left to right */
      missing.sort(function (a, b) { var ra = groups[a][0].getBoundingClientRect(), rb = groups[b][0].getBoundingClientRect(); return (ra.top + scrollY) - (rb.top + scrollY) || ra.left - rb.left; });
      var next = 0, globalErr = null, pending = 0;
      function pump() {
        while (pending < PARALLEL && next < missing.length && !globalErr) {
          (function (k) {
            pending++; groups[k].forEach(function (el) { el.__genDone = 1; });
            run(k, groups[k], retry).then(function (res) {
              pending--; if (res && res.global && !globalErr) { globalErr = res.global; showGlobal(); }
              pump();
            });
          })(missing[next++]);
        }
        if (globalErr) missing.slice(next).forEach(function (k) { groups[k].forEach(function (el) { badge(el, "quiet"); }); });
      }
      function showGlobal() {
        if (globalErr.code !== "not_configured") notice(globalErr.error || "service unavailable.", function () { $$(TARGETS).forEach(function (el) { el.__genDone = 0; }); start(true); });
      }
      /* show the shimmer on everything that is queued, not only the three running now */
      missing.forEach(function (k) { groups[k].forEach(function (el) { badge(el, "loading", "Queued\u2026"); }); });
      pump();
    }, function () { /* backend not reachable: stay silent */ });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { start(false); }); else start(false);
})();
