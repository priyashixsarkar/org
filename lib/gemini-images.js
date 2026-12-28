/* Gemini image generation (Nano Banana) for the ORG India site. Used by server.js (/api/generate-image)
   and by `npm run images`. Runs on the server only: the API key is read from the environment
   (GEMINI_API_KEY in .env) and is never sent to the browser or written to any file or log. */
"use strict";
const fs = require("fs");
const path = require("path");
const { STYLE, SLOTS } = require("../scripts/image-manifest");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "assets", "img", "photos");
const BASE = (process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com/v1beta").replace(/\/+$/, ""); /* override only for local testing */
/* Nano Banana first; the others are used only if the key has no access to it */
const PREFERRED = ["gemini-2.5-flash-image", "gemini-2.5-flash-image-preview", "gemini-3.1-flash-image", "gemini-3-pro-image"];

class GenError extends Error {
  constructor(message, status, retryable, code) { super(message); this.status = status || 502; this.retryable = !!retryable; this.code = code || "upstream"; }
}

const cfg = () => ({
  key: (process.env.GEMINI_API_KEY || "").trim(),
  model: (process.env.GEMINI_IMAGE_MODEL || "").trim(),
  concurrency: Math.max(1, Number(process.env.IMAGE_CONCURRENCY) || 3),
  dailyLimit: Number(process.env.IMAGE_DAILY_LIMIT) || 100
});
const redact = (s) => { const k = cfg().key; return k ? String(s).split(k).join("***") : String(s); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const enabled = () => !!cfg().key;
const known = (key) => SLOTS.some((s) => s.key === key);
const fileFor = (key) => path.join(OUT, key + ".jpg");
const exists = (key) => known(key) && fs.existsSync(fileFor(key));
const urlFor = (key) => { let v = ""; try { v = "?v=" + Math.round(fs.statSync(fileFor(key)).mtimeMs); } catch (e) { /* not there yet */ } return "assets/img/photos/" + key + ".jpg" + v; };
function available() { const out = {}; SLOTS.forEach((s) => { if (exists(s.key)) out[s.key] = urlFor(s.key); }); return out; }

async function api(pathname, body) {
  const res = await fetch(BASE + pathname, {
    method: body ? "POST" : "GET",
    headers: Object.assign({ "x-goog-api-key": cfg().key }, body ? { "Content-Type": "application/json" } : {}),
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(120000)
  });
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch (e) { /* not JSON */ }
  return { status: res.status, json, text };
}
const upstreamMessage = (r) => redact((r.json && r.json.error && r.json.error.message) || r.text || "").slice(0, 300);

/* ── model: Nano Banana when the key can use it ── */
let modelName = "", modelPromise = null;
async function resolveModel() {
  const c = cfg(); if (c.model) return (modelName = c.model);
  if (modelName) return modelName;
  if (!modelPromise) {
    modelPromise = (async () => {
      let r; try { r = await api("/models?pageSize=200"); } catch (e) { return PREFERRED[0]; } /* listing failed: just try the default */
      if (r.status === 401 || r.status === 403) { block("The Gemini API key was rejected (" + r.status + "). Check GEMINI_API_KEY in .env.", "auth"); throw blocked; }
      if (r.status !== 200 || !r.json || !r.json.models) return PREFERRED[0];
      const names = r.json.models.filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name.replace("models/", ""));
      const hit = PREFERRED.find((n) => names.includes(n)) || names.find((n) => /flash-image/.test(n) && !/lite/.test(n)) || names.find((n) => /image/.test(n) && !/lite/.test(n));
      if (!hit) { block("This Gemini key has no access to an image model (Nano Banana).", "no_model"); throw blocked; }
      return hit;
    })();
  }
  try { return (modelName = await modelPromise); } finally { modelPromise = null; }
}
async function listImageModels() {
  const r = await api("/models?pageSize=200");
  if (r.status !== 200 || !r.json) throw new GenError("Could not list models (" + r.status + "): " + upstreamMessage(r), 502, false, "upstream");
  return r.json.models.filter((m) => /image/i.test(m.name) && (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name.replace("models/", ""));
}

/* account-level problems (no quota, bad key) would fail every image the same way, so remember them for a few
   minutes and answer at once instead of calling Gemini again for each picture */
let blocked = null, blockedUntil = 0;
function block(message, code) { blocked = new GenError(message, 503, false, code); blockedUntil = Date.now() + 5 * 60 * 1000; }
const problem = () => (blocked && Date.now() < blockedUntil ? { code: blocked.code, message: blocked.message } : null);
function clearProblem() { blocked = null; blockedUntil = 0; }

/* ── one Gemini call, with a couple of automatic retries for temporary errors ── */
async function callGemini(model, slot) {
  const body = {
    contents: [{ parts: [{ text: slot.prompt + " " + STYLE }] }],
    generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: slot.ratio } }
  };
  let last;
  for (let attempt = 1; attempt <= 3; attempt++) {
    let r;
    try { r = await api("/models/" + model + ":generateContent", body); }
    catch (e) { last = new GenError("Could not reach Gemini (" + redact(e.message) + ").", 502, true, "network"); if (attempt < 3) { await sleep(attempt * 3000); continue; } throw last; }
    if (r.status === 200 && r.json) {
      const parts = (((r.json.candidates || [])[0] || {}).content || {}).parts || [];
      const img = parts.map((p) => p.inlineData || p.inline_data).find((d) => d && d.data);
      if (img) return Buffer.from(img.data, "base64");
      const why = ((r.json.candidates || [])[0] || {}).finishReason || (r.json.promptFeedback || {}).blockReason || "no image returned";
      throw new GenError("Gemini did not return an image (" + why + ").", 422, true, "no_image");
    }
    const msg = upstreamMessage(r), full = redact((r.json && r.json.error && r.json.error.message) || r.text || "");
    if (r.status === 429 && /limit:\s*0/.test(full)) { block("This Gemini key is on the free tier, which has no quota for image generation. Turn on billing for the key's project in Google AI Studio.", "no_quota"); throw blocked; }
    if (r.status === 401 || r.status === 403) { block("The Gemini API key was rejected (" + r.status + "). Check GEMINI_API_KEY in .env.", "auth"); throw blocked; }
    if (r.status === 429 || r.status >= 500) { last = new GenError("Gemini is busy (" + r.status + "). " + msg, 502, true, "busy"); if (attempt < 3) { await sleep(attempt * 5000); continue; } throw last; }
    if (r.status === 404) { modelName = ""; throw new GenError("Gemini model '" + model + "' was not found for this key.", 502, false, "no_model"); }
    throw new GenError("Gemini rejected the request (" + r.status + "): " + msg, 502, false, "rejected");
  }
  throw last;
}

async function toJpeg(buf) {
  let sharp; try { sharp = require("sharp"); } catch (e) { throw new GenError("The 'sharp' package is missing. Run: npm install", 500, false, "server"); }
  return sharp(buf).resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}

/* ── queue (at most IMAGE_CONCURRENCY at a time), de-duplication and a daily spending cap ── */
let running = 0; const waiting = [];
function schedule(fn) {
  return new Promise((resolve, reject) => {
    const run = () => { running++; fn().then(resolve, reject).finally(() => { running--; const next = waiting.shift(); if (next) next(); }); };
    if (running < cfg().concurrency) run(); else waiting.push(run);
  });
}
const inflight = new Map();
let day = "", spent = 0;
function spend() { const d = new Date().toISOString().slice(0, 10); if (d !== day) { day = d; spent = 0; } if (spent >= cfg().dailyLimit) return false; spent++; return true; }

/* Returns { url, cached }. Generates the picture only if it does not exist yet (or force is set). */
function ensure(key, opts) {
  const force = !!(opts && opts.force);
  if (!known(key)) return Promise.reject(new GenError("Unknown image.", 400, false, "unknown"));
  if (!force && exists(key)) return Promise.resolve({ url: urlFor(key), cached: true });
  if (!enabled()) return Promise.reject(new GenError("Image generation is not configured on this server.", 503, false, "not_configured"));
  if (problem()) return Promise.reject(blocked);
  if (inflight.has(key)) return inflight.get(key);
  const slot = SLOTS.find((s) => s.key === key);
  const p = schedule(async () => {
    if (!spend()) throw new GenError("The daily image generation limit has been reached. Try again tomorrow.", 429, false, "daily_limit");
    if (problem()) throw blocked;
    const model = await resolveModel();
    const jpg = await toJpeg(await callGemini(model, slot));
    clearProblem();
    await fs.promises.mkdir(OUT, { recursive: true });
    const tmp = fileFor(key) + ".tmp"; await fs.promises.writeFile(tmp, jpg); await fs.promises.rename(tmp, fileFor(key));
    return { url: urlFor(key), cached: false, model };
  });
  inflight.set(key, p);
  p.finally(() => inflight.delete(key)).catch(() => {});
  return p;
}

/* "retry now" from the page: forget a remembered account-level problem so the next request tries Gemini again */
module.exports = { GenError, SLOTS, enabled, known, exists, available, ensure, resolveModel, listImageModels, problem, clearProblem, currentModel: () => cfg().model || modelName, redact };
