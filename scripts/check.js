/* ═══════════════════════════════════════════════════════════════════
   SITE CHECK  (scripts/check.js)   Run with:  npm test
   Looks for mistakes that are easy to make when editing pages or data.js:
     - duplicate ids, missing title / description / lang, images without alt, form fields without a label
     - links to files that do not exist, and #anchors that point at an id that is not on the target page
     - data.js: projects with a sector or method that is not in the lists, duplicate ids, missing text,
       missing team photos, menu / sector icons that do not exist in main.js
   Prints each problem and exits with an error if there is any. Needs no extra packages.
   ═══════════════════════════════════════════════════════════════════ */
"use strict";
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const problems = [];
const bad = (m) => problems.push(m);

const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html"));
const ids = {};
for (const f of pages) {
  const s = read(f).replace(/<!--[\s\S]*?-->/g, ""); /* ignore comments */
  const found = [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  ids[f] = new Set(found);
  found.filter((x, i) => found.indexOf(x) !== i).forEach((x) => bad(f + ": duplicate id \"" + x + "\""));
  if (!/<html lang=/.test(s)) bad(f + ": <html> has no lang");
  if (!/<title>[^<]+<\/title>/.test(s)) bad(f + ": no <title>");
  if (!/name="description"/.test(s)) bad(f + ": no meta description");
  for (const m of s.matchAll(/<img\b[^>]*>/g)) if (!/\balt=/.test(m[0])) bad(f + ": image without alt: " + m[0].slice(0, 70));
  for (const m of s.matchAll(/<(input|select|textarea)\b[^>]*>/g)) {
    const t = m[0];
    if (/type="(hidden|radio|checkbox|submit)"/.test(t) || /aria-hidden="true"/.test(t) || /aria-label=/.test(t)) continue;
    const id = (t.match(/\bid="([^"]+)"/) || [])[1];
    if (!id || !new RegExp('for="' + id + '"').test(s)) bad(f + ": form field without a label: " + t.slice(0, 70));
  }
  for (const m of s.matchAll(/\b(?:src|href)="([^"#?][^"]*)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|data:)/.test(u)) continue;
    const t = u.split(/[?#]/)[0]; if (!fs.existsSync(path.join(root, t)) && !fs.existsSync(path.join(root, t + ".html"))) bad(f + ": links to a missing file: " + u);
  }
}

const main = read("assets/js/main.js");
const anchors = [];
for (const f of pages) for (const m of read(f).replace(/<!--[\s\S]*?-->/g, "").matchAll(/href="([\w-]+)#([\w-]+)"/g)) anchors.push([f, m[1] + ".html", m[2]]);
for (const m of main.matchAll(/href: "([\w-]+)#([\w-]+)"/g)) anchors.push(["main.js", m[1] + ".html", m[2]]);
for (const [from, page, id] of anchors) if (!ids[page] || !ids[page].has(id)) bad(from + ": anchor #" + id + " not found on " + page);

global.window = {};
new Function(read("assets/js/data.js"))();
const D = global.window.ORG;
const sectorIds = new Set(D.sectors.map((s) => s.id));
D.projects.forEach((p) => {
  if (!sectorIds.has(p.sector)) bad("data.js: project " + p.id + " has unknown sector \"" + p.sector + "\"");
  if (!D.methods.includes(p.method)) bad("data.js: project " + p.id + " has a method that is not in \"methods\": " + p.method);
  ["title", "client", "summary", "question", "coverage", "scale"].forEach((k) => { if (!p[k]) bad("data.js: project " + p.id + " has an empty " + k); });
});
const dup = (arr, what) => arr.filter((x, i) => arr.indexOf(x) !== i).forEach((x) => bad("data.js: duplicate " + what + " id \"" + x + "\""));
dup(D.projects.map((p) => p.id), "project"); dup(D.updates.map((u) => u.id), "update");
D.updates.forEach((u) => { if (!Array.isArray(u.body) || !u.body.length) bad("data.js: update " + u.id + " has no body"); });
Object.values(D.team).flat().forEach((p) => {
  if (!p.bio) bad("data.js: " + p.name + " has no bio");
  if (p.photo && !fs.existsSync(path.join(root, p.photo))) bad("data.js: missing team photo " + p.photo);
});
const icons = [...main.matchAll(/^    ([a-zA-Z]+): '<svg/gm)].map((m) => m[1]);
D.sectors.forEach((s) => { if (!icons.includes(s.icon)) bad("data.js: sector icon \"" + s.icon + "\" does not exist in main.js"); });
[...main.matchAll(/ic: "(\w+)"/g)].forEach((m) => { if (!icons.includes(m[1])) bad("main.js: menu icon \"" + m[1] + "\" does not exist"); });

if (problems.length) { console.error(problems.length + " problem(s):\n - " + problems.join("\n - ")); process.exit(1); }
console.log("Site check passed: " + pages.length + " pages, " + D.projects.length + " projects, " + D.updates.length + " updates, no problems found.");
