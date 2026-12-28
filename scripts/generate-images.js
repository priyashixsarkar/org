/* Pre-generates the site's photos with the Gemini API (Nano Banana), so visitors never wait.
   The website also generates any missing photo on demand through POST /api/generate-image.
   Both use lib/gemini-images.js and the key in .env (GEMINI_API_KEY).

   npm run images                                   generate every photo that does not exist yet
   npm run images -- --force                        regenerate everything
   npm run images -- --only hero-about,topic-airport --force
   npm run images -- --list-models                  image models this key can use */
"use strict";
const path = require("path");
try { process.loadEnvFile(path.join(__dirname, "..", ".env")); } catch (e) { /* no .env: rely on the real environment */ }
const g = require("../lib/gemini-images");

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const only = (args.find((a, i) => args[i - 1] === "--only") || "").split(",").filter(Boolean);

(async () => {
  if (!g.enabled()) { console.error("GEMINI_API_KEY is not set. Add it to .env (get one at https://aistudio.google.com/apikey)."); process.exit(1); }
  if (args.includes("--list-models")) { (await g.listImageModels()).forEach((m) => console.log(m)); return; }

  const unknown = only.filter((k) => !g.known(k));
  if (unknown.length) { console.error("Unknown key(s): " + unknown.join(", ")); process.exit(1); }
  const todo = g.SLOTS.filter((s) => (!only.length || only.includes(s.key)) && (FORCE || !g.exists(s.key)));
  if (!todo.length) { console.log("Nothing to do: all " + g.SLOTS.length + " photos exist. Use --force to regenerate."); return; }

  console.log("Model: " + (await g.resolveModel()) + " | generating " + todo.length + " of " + g.SLOTS.length + " photos\n");
  let ok = 0, failed = 0, stop = false;
  await Promise.all(todo.map(async (slot) => {
    try {
      if (stop) throw new Error("skipped");
      const r = await g.ensure(slot.key, { force: FORCE });
      console.log("  " + slot.key.padEnd(24) + "ok"); ok++; return r;
    } catch (e) {
      failed++; if (e.message !== "skipped") console.log("  " + slot.key.padEnd(24) + "FAILED: " + g.redact(e.message));
      if (e.retryable === false && e.code !== "daily_limit" && e.code !== "unknown") stop = true; /* e.g. no quota or bad key: every image would fail the same way */
    }
  }));
  console.log("\nDone: " + ok + " generated, " + failed + " failed.");
  if (failed) process.exit(1);
})().catch((e) => { console.error(g.redact(e.message)); process.exit(1); });
