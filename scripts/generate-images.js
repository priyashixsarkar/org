/* Generates the site's photos with the Gemini API (see scripts/image-manifest.js).

   Setup:   put your key in .env   ->   GEMINI_API_KEY=...      (get one at https://aistudio.google.com/apikey)
   Run:     npm run images                       generate every photo that does not exist yet
            npm run images -- --force            regenerate everything
            npm run images -- --only hero-about,topic-airport --force
            npm run images -- --list-models      show the image models your key can use
   Model:   GEMINI_IMAGE_MODEL in .env (default gemini-2.5-flash-image). Image models are paid-tier on most accounts.

   Images are saved as assets/img/photos/<key>.jpg (max 1600px wide, via sharp).
   The key is read from .env or the environment only; it is never printed or written anywhere. */
"use strict";
const fs = require("fs");
const path = require("path");
const { STYLE, SLOTS } = require("./image-manifest");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "assets", "img", "photos");
try { process.loadEnvFile(path.join(ROOT, ".env")); } catch (e) { /* no .env: rely on the real environment */ }

const KEY = (process.env.GEMINI_API_KEY || "").trim();
const MODEL = (process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image").trim();
const BASE = "https://generativelanguage.googleapis.com/v1beta";
const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const only = (args.find((a, i) => args[i - 1] === "--only") || "").split(",").filter(Boolean);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const redact = (s) => String(s).split(KEY).join("***");

async function api(url, body) {
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: Object.assign({ "x-goog-api-key": KEY }, body ? { "Content-Type": "application/json" } : {}),
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(120000)
  });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch (e) { json = null; }
  return { status: res.status, json, text };
}

async function generate(slot) {
  const body = {
    contents: [{ parts: [{ text: slot.prompt + " " + STYLE }] }],
    generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: slot.ratio } }
  };
  for (let attempt = 1; attempt <= 4; attempt++) {
    const r = await api(BASE + "/models/" + MODEL + ":generateContent", body);
    if (r.status === 200 && r.json) {
      const parts = (((r.json.candidates || [])[0] || {}).content || {}).parts || [];
      const img = parts.map((p) => p.inlineData || p.inline_data).find((d) => d && d.data);
      if (img) return Buffer.from(img.data, "base64");
      const why = ((r.json.candidates || [])[0] || {}).finishReason || (r.json.promptFeedback || {}).blockReason || "no image returned";
      throw new Error("Gemini returned no image (" + why + "). Try rewording the prompt in scripts/image-manifest.js.");
    }
    const msg = redact((r.json && r.json.error && r.json.error.message) || r.text).slice(0, 300);
    if ((r.status === 429 || r.status >= 500) && attempt < 4 && !/limit:\s*0/.test(msg)) { await sleep(attempt * 8000); continue; }
    if (r.status === 429 && /limit:\s*0/.test(msg)) throw new Error("Your Gemini key has no quota for image generation (free tier does not include it). Enable billing in Google AI Studio, or pick another model with --list-models.\n  " + msg);
    if (r.status === 404) throw new Error("Model '" + MODEL + "' was not found for this key. Run: npm run images -- --list-models   then set GEMINI_IMAGE_MODEL in .env.\n  " + msg);
    if (r.status === 400 || r.status === 403) throw new Error("Gemini rejected the request (" + r.status + "): " + msg);
    throw new Error("Gemini error " + r.status + ": " + msg);
  }
}

async function toJpeg(buf) {
  let sharp; try { sharp = require("sharp"); } catch (e) { throw new Error("The 'sharp' package is missing. Run: npm install"); }
  return sharp(buf).resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}

(async () => {
  if (!KEY) { console.error("GEMINI_API_KEY is not set. Add this line to .env and run again:\n  GEMINI_API_KEY=your-key-here\nGet a key at https://aistudio.google.com/apikey"); process.exit(1); }

  if (args.includes("--list-models")) {
    const r = await api(BASE + "/models?pageSize=200");
    if (r.status !== 200) { console.error("Could not list models (" + r.status + "): " + redact((r.json && r.json.error && r.json.error.message) || r.text).slice(0, 300)); process.exit(1); }
    r.json.models.filter((m) => /image/i.test(m.name) && (m.supportedGenerationMethods || []).includes("generateContent")).forEach((m) => console.log(m.name.replace("models/", "")));
    return;
  }

  fs.mkdirSync(OUT, { recursive: true });
  const todo = SLOTS.filter((s) => (!only.length || only.includes(s.key)) && (FORCE || !fs.existsSync(path.join(OUT, s.key + ".jpg"))));
  const unknown = only.filter((k) => !SLOTS.some((s) => s.key === k));
  if (unknown.length) { console.error("Unknown key(s): " + unknown.join(", ")); process.exit(1); }
  if (!todo.length) { console.log("Nothing to do: all " + SLOTS.length + " photos exist. Use --force to regenerate."); return; }

  console.log("Model: " + MODEL + " | generating " + todo.length + " of " + SLOTS.length + " photos\n");
  let ok = 0, failed = 0;
  for (const slot of todo) {
    process.stdout.write("  " + slot.key.padEnd(24) + " ");
    try {
      const jpg = await toJpeg(await generate(slot));
      fs.writeFileSync(path.join(OUT, slot.key + ".jpg"), jpg);
      console.log("ok (" + Math.round(jpg.length / 1024) + " KB)"); ok++;
    } catch (e) {
      console.log("FAILED\n    " + redact(e.message)); failed++;
      if (/no quota|was not found|rejected/.test(e.message)) { console.error("\nStopping: this problem will affect every image."); break; }
    }
    await sleep(1500);
  }
  console.log("\nDone: " + ok + " generated, " + failed + " failed.");
  if (failed) process.exit(1);
})().catch((e) => { console.error(redact(e.message)); process.exit(1); });
