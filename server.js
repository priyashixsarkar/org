/* ORG India website - Node.js (Express) app.
   Serves the site's pages and assets, and provides the form API:
     POST /api/enquiry      contact / home enquiry form
     POST /api/newsletter   CXO newsletter sign-up
     GET  /api/health       status check
     GET  /api/submissions  stored submissions (only when ADMIN_TOKEN is set)
   Run:  npm install  then  npm start   (http://localhost:3000) */
"use strict";
const fs = require("fs");
const path = require("path");
const express = require("express");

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

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);

/* ── tiny in-memory rate limiter: 6 submissions per 10 minutes per IP ── */
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000, list = (hits.get(ip) || []).filter((t) => now - t < win);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < win)) hits.delete(k);
  return list.length > 6;
}

/* ── storage (+ optional forward to FORM_ENDPOINT) ── */
async function save(record) {
  await fs.promises.mkdir(DATA_DIR, { recursive: true });
  await fs.promises.appendFile(STORE, JSON.stringify(record) + "\n", "utf8");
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

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", "loopback");
app.use((req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "SAMEORIGIN", "Referrer-Policy": "strict-origin-when-cross-origin" });
  next();
});

/* ── API ── */
const api = express.Router();
api.use(express.json({ limit: "20kb" }));

api.get("/health", (req, res) => res.json({ ok: true }));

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

api.post("/newsletter", async (req, res) => {
  const email = clean(req.body && req.body.email, 200);
  if (limited(req.ip)) return res.status(429).json({ ok: false, error: "Too many submissions. Please try again in a few minutes." });
  if (!EMAIL.test(email)) return res.status(400).json({ ok: false, error: "Please enter a valid email address." });
  try { await save({ type: "newsletter", receivedAt: new Date().toISOString(), fields: { email } }); }
  catch (e) { console.error(e); return res.status(500).json({ ok: false, error: "We could not save your sign-up. Please email us directly." }); }
  res.json({ ok: true });
});

api.get("/submissions", async (req, res) => {
  if (!ADMIN_TOKEN || req.get("Authorization") !== "Bearer " + ADMIN_TOKEN) return res.status(404).json({ ok: false });
  let text = ""; try { text = await fs.promises.readFile(STORE, "utf8"); } catch (e) { /* none yet */ }
  res.json(text.split("\n").filter(Boolean).map((l) => JSON.parse(l)));
});

api.use((req, res) => res.status(404).json({ ok: false, error: "Not found" }));
api.use((err, req, res, next) => res.status(err.status || 400).json({ ok: false, error: "Invalid request." })); // eslint-disable-line no-unused-vars
app.use("/api", api);

/* ── site: only the pages and assets/ are public (never server.js, package.json, .env, data/, .git) ── */
const PUBLIC = /^(\/|\/[\w-]+(\.html)?|\/assets\/.+)$/;
app.use((req, res, next) => (PUBLIC.test(req.path) ? next() : res.status(404).type("text").send("Not found")));
app.use(express.static(ROOT, { extensions: ["html"], index: "index.html", dotfiles: "ignore", etag: true, maxAge: 0, setHeaders: (res) => res.set("Cache-Control", "no-cache") }));
app.use((req, res) => res.status(404).type("text").send("Not found"));

if (require.main === module) {
  const server = app.listen(PORT, HOST, () => console.log("ORG India site running at http://" + (HOST === "127.0.0.1" ? "localhost" : HOST) + ":" + PORT));
  server.on("error", (e) => {
    console.error(e.code === "EADDRINUSE" ? "Port " + PORT + " is busy. Try: $env:PORT=" + (PORT + 1) + "; npm start" : e.message);
    process.exit(1);
  });
}
module.exports = app;
