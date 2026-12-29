/* ═══════════════════════════════════════════════════════════════════
   ORG India website: Node.js (Express) server  (server.js)
   Serves the pages and assets, and provides the form API.

   MAP OF THIS FILE:  1 Settings | 2 Spam protection | 3 Storing submissions | 4 App setup
                      5 API routes | 6 Serving the site | 7 Start (+ 3b Email)

   API:  POST /api/enquiry      contact / home enquiry form
         POST /api/newsletter   CXO newsletter sign-up
         GET  /api/health       status check
         GET  /api/submissions  stored submissions (only when ADMIN_TOKEN is set)
   Run:  npm install  then  npm start   (http://localhost:3000)
   ═══════════════════════════════════════════════════════════════════ */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const express = require("express");


/* ═══════════════════════════════════════════════════════════════
   1. SETTINGS
   Values come from the .env file (copy .env.example to .env). Real environment variables win over .env.
   PORT = web address port (default 3000) | HOST = 127.0.0.1 (this computer only) or 0.0.0.0 (when deploying)
   FORM_ENDPOINT / FORM_API_KEY = optional: also forward every form to a CRM / Zapier URL | ADMIN_TOKEN = unlocks /api/submissions
   SMTP_HOST / SMTP_PORT / SMTP_SECURE / SMTP_USER / SMTP_PASS / MAIL_TO / MAIL_FROM = email every enquiry (see section 3b)
   ═══════════════════════════════════════════════════════════════ */
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const STORE = path.join(DATA_DIR, "submissions.jsonl");

/* optional settings from .env (see .env.example); real environment variables win */
try { process.loadEnvFile(path.join(ROOT, ".env")); } catch (e) { /* no .env file: use defaults */ }
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "127.0.0.1";
const FORM_ENDPOINT = (process.env.FORM_ENDPOINT || "").trim();
const FORM_API_KEY = (process.env.FORM_API_KEY || "").trim();
const ADMIN_TOKEN = (process.env.ADMIN_TOKEN || "").trim();
/* email notification (section 3b): leave SMTP_HOST empty to switch it off */
const SMTP_HOST = (process.env.SMTP_HOST || "").trim();
const SMTP_PORT = Number(process.env.SMTP_PORT) || 587;
const SMTP_SECURE = SMTP_PORT === 465 || /^(1|true|yes)$/i.test((process.env.SMTP_SECURE || "").trim());
const SMTP_USER = (process.env.SMTP_USER || "").trim();
const SMTP_PASS = (process.env.SMTP_PASS || "").trim();
const MAIL_TO = (process.env.MAIL_TO || "orgindia@orgindia.com").trim();
const MAIL_FROM = (process.env.MAIL_FROM || SMTP_USER || MAIL_TO).trim();

/* compares two secrets in constant time, so the response time cannot be used to guess the admin token one character at a time */
const sameSecret = (a, b) => { const h = (v) => crypto.createHash("sha256").update(String(v || "")).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
/* EMAIL = what counts as a valid address; clean() = strips control characters and limits length of text we accept */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);


/* ═══════════════════════════════════════════════════════════════
   2. SPAM PROTECTION
   limited(ip): at most 6 submissions per 10 minutes per visitor. To change: edit the 6 (count) or the 10 (minutes) below. Kept in memory, so it resets when the server restarts.
   ═══════════════════════════════════════════════════════════════ */
/* ── tiny in-memory rate limiter: 6 submissions per 10 minutes per IP ── */
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000, list = (hits.get(ip) || []).filter((t) => now - t < win);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < win)) hits.delete(k);
  return list.length > 6;
}


/* ═══════════════════════════════════════════════════════════════
   3. STORING SUBMISSIONS
   Every enquiry / newsletter sign-up is appended to data/submissions.jsonl (one JSON record per line; the data/ folder is git-ignored) and, if FORM_ENDPOINT is set, also sent there.
   ═══════════════════════════════════════════════════════════════ */
/* ── storage (+ optional forward to FORM_ENDPOINT) ── */
async function save(record) {
  await fs.promises.mkdir(DATA_DIR, { recursive: true });
  await fs.promises.appendFile(STORE, JSON.stringify(record) + "\n", "utf8");
  notify(record); /* email in the background; a mail problem never loses or fails the submission (it is already saved above) */
  if (FORM_ENDPOINT) {
    try {
      const r = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, FORM_API_KEY ? { Authorization: "Bearer " + FORM_API_KEY } : {}),
        body: JSON.stringify(record),
        signal: AbortSignal.timeout(8000)
      });
      if (!r.ok) console.error("FORM_ENDPOINT answered " + r.status);
    } catch (e) { console.error("FORM_ENDPOINT failed: " + e.message); }
  }
}


/* ═══════════════════════════════════════════════════════════════
   3b. EMAIL NOTIFICATION
   Every enquiry / newsletter sign-up is also emailed to MAIL_TO (default orgindia@orgindia.com) through your SMTP account.
   Switched on by setting SMTP_HOST (+ SMTP_USER / SMTP_PASS) in .env. Replying to the email replies to the visitor.
   TO CHANGE: subject / body = notify() below; recipient = MAIL_TO in .env (several addresses: separate with commas).
   ═══════════════════════════════════════════════════════════════ */
const mailer = SMTP_HOST ? require("nodemailer").createTransport({
  host: SMTP_HOST, port: SMTP_PORT, secure: SMTP_SECURE,
  auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000
}) : null;
const oneLine = (v) => String(v || "").replace(/\s+/g, " ").trim();
async function notify(record) {
  if (!mailer) return;
  const f = record.fields, lines = [];
  let subject, body;
  if (record.type === "newsletter") {
    subject = "New CXO newsletter sign-up: " + oneLine(f.email);
    body = "Please add this address to the ORG India CXO newsletter:\n\n" + f.email + "\n";
  } else {
    subject = ("New website enquiry" + (f.about ? ": " + oneLine(f.about) : "") + (f.name ? " (" + oneLine(f.name) + ")" : "")).slice(0, 150);
    ["name", "org", "role", "email", "mobile", "as", "about", "method"].forEach((k) => { if (f[k]) lines.push(k.charAt(0).toUpperCase() + k.slice(1) + ": " + f[k]); });
    Object.keys(f).forEach((k) => { if (!["name", "org", "role", "email", "mobile", "as", "about", "method", "message"].includes(k)) lines.push(k + ": " + f[k]); });
    body = lines.join("\n") + "\n\nMessage:\n" + (f.message || "") + "\n";
  }
  body += "\nReceived " + record.receivedAt + " through the ORG India website.\n";
  try {
    await mailer.sendMail({ from: MAIL_FROM, to: MAIL_TO, replyTo: EMAIL.test(f.email || "") ? f.email : undefined, subject, text: body });
  } catch (e) { console.error("Email notification failed: " + oneLine(e.message).replace(SMTP_PASS || "\u0000", "***")); }
}

/* ═══════════════════════════════════════════════════════════════
   4. APP SETUP
   Express app with basic security headers. Add new global headers or middleware here.
   ═══════════════════════════════════════════════════════════════ */
const app = express();
app.disable("x-powered-by");
/* TRUST_PROXY (in .env): how many reverse proxies sit in front of this server (e.g. 1 on Render / Nginx / Azure).
   Without it every visitor behind a proxy looks like the same IP and shares one spam limit. Default: only a proxy on this same computer. */
const TP = (process.env.TRUST_PROXY || "").trim();
app.set("trust proxy", TP ? (/^\d+$/.test(TP) ? Number(TP) : TP) : "loopback");
app.use((req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "SAMEORIGIN", "Referrer-Policy": "strict-origin-when-cross-origin" });
  next();
});


/* ═══════════════════════════════════════════════════════════════
   5. API ROUTES  (all start with /api)
   The browser code that calls these is in assets/js/main.js, section 9 (Forms).
   ═══════════════════════════════════════════════════════════════ */
/* ── API ── */
const api = express.Router();
api.use(express.json({ limit: "20kb" }));

/* GET /api/health: quick "is the server up" check */
api.get("/health", (req, res) => res.json({ ok: true }));

/* POST /api/enquiry: contact + home enquiry form. Required: name, a valid email, message. Hidden field "website" is a trap for spam bots.
   To make another field required, add a check next to the others below (and data-req on the input in the HTML). */
api.post("/enquiry", async (req, res) => {
  const b = req.body && typeof req.body === "object" ? req.body : {};
  if (b.website) return res.json({ ok: true }); /* honeypot: bots fill hidden fields, people don't */
  if (limited(req.ip)) return res.status(429).json({ ok: false, error: "Too many submissions. Please try again in a few minutes." });
  const fields = {};
  Object.keys(b).slice(0, 20).forEach((k) => { if (/^[a-zA-Z]{1,30}$/.test(k) && typeof b[k] === "string" && k !== "website") { const v = clean(b[k], k === "message" ? 4000 : 300); if (v) fields[k] = v; } });
  if (!fields.name) return res.status(400).json({ ok: false, error: "Please enter your name." });
  if (!EMAIL.test(fields.email || "")) return res.status(400).json({ ok: false, error: "Please enter a valid email address." });
  if (!fields.message) return res.status(400).json({ ok: false, error: "Please tell us a little about your requirement." });
  try { await save({ type: "enquiry", receivedAt: new Date().toISOString(), fields }); }
  catch (e) { console.error(e); return res.status(500).json({ ok: false, error: "We could not save your message. Please email us directly." }); }
  res.json({ ok: true });
});

/* POST /api/newsletter: CXO newsletter sign-up (just an email) */
api.post("/newsletter", async (req, res) => {
  const email = clean(req.body && req.body.email, 200);
  if (limited(req.ip)) return res.status(429).json({ ok: false, error: "Too many submissions. Please try again in a few minutes." });
  if (!EMAIL.test(email)) return res.status(400).json({ ok: false, error: "Please enter a valid email address." });
  try { await save({ type: "newsletter", receivedAt: new Date().toISOString(), fields: { email } }); }
  catch (e) { console.error(e); return res.status(500).json({ ok: false, error: "We could not save your sign-up. Please email us directly." }); }
  res.json({ ok: true });
});

/* GET /api/submissions: list stored submissions. Only works if ADMIN_TOKEN is set; send it as "Authorization: Bearer <token>". */
api.get("/submissions", async (req, res) => {
  if (!ADMIN_TOKEN || !sameSecret(req.get("Authorization"), "Bearer " + ADMIN_TOKEN)) return res.status(404).json({ ok: false });
  let text = ""; try { text = await fs.promises.readFile(STORE, "utf8"); } catch (e) { /* none yet */ }
  res.json(text.split("\n").filter(Boolean).map((l) => JSON.parse(l)));
});

/* anything else under /api = 404 JSON; bad request bodies = 400 JSON */
api.use((req, res) => res.status(404).json({ ok: false, error: "Not found" }));
api.use((err, req, res, next) => res.status(err.status || 400).json({ ok: false, error: "Invalid request." })); // eslint-disable-line no-unused-vars
app.use("/api", api);


/* ═══════════════════════════════════════════════════════════════
   6. SERVING THE SITE
   Only the pages (/about ... ; /about.html is redirected to /about) and the assets/ folder are public. server.js, package.json, .env, data/ and .git are never served.
   To publish a new top-level folder (for example /docs/), add it to the PUBLIC pattern below. Caching is off so edits show on refresh.
   ═══════════════════════════════════════════════════════════════ */
/* ── clean addresses: /about.html and /index.html are sent to /about and / (the pages are shown without ".html") ── */
app.use((req, res, next) => {
  const m = /^\/([\w-]+)\.html$/.exec(req.path);
  if (!m) return next();
  const q = req.originalUrl.indexOf("?") > -1 ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";
  res.redirect(301, (m[1] === "index" ? "/" : "/" + m[1]) + q);
});
/* ── site: only the pages and assets/ are public (never server.js, package.json, .env, data/, .git) ── */
const PUBLIC = /^(\/|\/[\w-]+(\.html)?|\/assets\/.+)$/;
app.use((req, res, next) => (PUBLIC.test(req.path) ? next() : res.status(404).type("text").send("Not found")));
app.use(express.static(ROOT, { extensions: ["html"], index: "index.html", dotfiles: "ignore", etag: true, maxAge: 0, setHeaders: (res) => res.set("Cache-Control", "no-cache") }));
app.use((req, res) => res.status(404).type("text").send("Not found"));


/* ═══════════════════════════════════════════════════════════════
   7. START
   Run with: npm start (or npm run dev to auto-restart on changes). Port busy? In PowerShell: $env:PORT=3001; npm start
   ═══════════════════════════════════════════════════════════════ */
if (require.main === module) {
  const server = app.listen(PORT, HOST, () => {
    console.log("ORG India site running at http://" + (HOST === "127.0.0.1" ? "localhost" : HOST) + ":" + PORT);
    console.log(mailer ? "Enquiry emails: on, sent to " + MAIL_TO : "Enquiry emails: off (set SMTP_HOST in .env to turn on). Enquiries are still saved to data/submissions.jsonl");
  });
  server.on("error", (e) => {
    console.error(e.code === "EADDRINUSE" ? "Port " + PORT + " is busy. Try: $env:PORT=" + (PORT + 1) + "; npm start" : e.message);
    process.exit(1);
  });
}
module.exports = app;
