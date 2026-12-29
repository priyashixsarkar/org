#!/usr/bin/env python3
"""
Generate images with the Google Gemini API ("Nano Banana" = gemini-2.5-flash-image) with NO logos in them.

This is a stand-alone helper. It does not touch the website: it only writes new picture files into the
output folder (default: generated_images/ in the project root). Copy the ones you like into assets/img/
yourself, or point the pages at them.

SETUP (once)
  1. Python 3.8+ is all you need. There is nothing to install (standard library only).
  2. Put your key in the project's .env file (it is git-ignored):      GEMINI_API_KEY=your-key
     or set it for the current terminal:   PowerShell:  $env:GEMINI_API_KEY="your-key"
     The key is never written into this file, never printed and never sent anywhere except Google.
  3. Image models need BILLING enabled on the key's Google project. A free-tier key answers
     "limit: 0" for every image model (the script stops and tells you if that happens).

RUN (from the project folder)
  python scripts/generate_images.py --dry-run             show every prompt that would be sent, no key needed
  python scripts/generate_images.py                       generate every image in IMAGES below that is missing
  python scripts/generate_images.py --only hero-about,hero-work
  python scripts/generate_images.py --force               regenerate even if the file already exists
  python scripts/generate_images.py --name my-pic --prompt "A field researcher interviewing a farmer" --aspect 4:3
  python scripts/generate_images.py --prompts-file my_prompts.json
        (a JSON list like [{"name": "pic-1", "aspect": "16:9", "prompt": "..."}])
  python scripts/generate_images.py --list-models         show which image models your key can use

SAME LOOK AS THE SITE: the prompts follow the idea of the site's current hero pictures (cinematic, dark navy and blue, glowing
network / light concepts), and the four sample pictures in scripts/style-refs/ (the site's earlier hero images) are attached to each request as style references.
Use --no-style-ref to turn the references off.

HOW "NO LOGO" IS ENFORCED (two layers)
  1. Every prompt gets strict "no logos / no text / no brand names / no signage / no watermark" rules appended.
  2. Each finished picture is inspected by a Gemini vision model ("is there any logo, text or watermark?").
     If anything is found the picture is thrown away and regenerated (up to --tries times). A picture that
     still fails is saved as <name>.NEEDS-REVIEW.<ext> instead of <name>.<ext>, so it can never slip into the
     site by accident. Use --no-check to skip layer 2 (faster, cheaper, but unverified).
"""
import argparse
import base64
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

# ════════════════════════════════════════════════════════════════════════════════
# 1. SETTINGS (change these)
# ════════════════════════════════════════════════════════════════════════════════
ROOT = Path(__file__).resolve().parent.parent              # project folder (one level above scripts/)
DEFAULT_OUT = ROOT / "generated_images"                      # where pictures are written
BASE = os.environ.get("GEMINI_API_BASE", "https://generativelanguage.googleapis.com/v1beta").rstrip("/")

# Image models, best first. "Nano Banana" is gemini-2.5-flash-image. The first one your key can use is taken.
IMAGE_MODELS = ["gemini-2.5-flash-image", "gemini-2.5-flash-image-preview", "gemini-3.1-flash-image", "gemini-3-pro-image"]
# Vision models used to check that a picture has no logo / text (layer 2), best first. Google retires models from time
# to time, so if one answers "not found" the next is tried automatically ("-latest" always points at a current one).
CHECK_MODELS = ["gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-2.5-flash"]

# Look of the pictures. It is matched to the site's earlier hero images (scripts/style-refs/): cinematic, conceptual,
# dark navy / deep blue with a cool glow and a few warm accents. Appended to EVERY prompt.
STYLE = (
    "Cinematic conceptual photograph in the same visual style as the reference pictures: dark navy and deep blue palette, "
    "cool cyan-white glowing light with small warm amber accents, moody low-key lighting, shallow depth of field, "
    "sharp detail, futuristic yet photorealistic, premium corporate-technology look, wide cinematic composition."
)
# Pictures from the site that are attached to every request as style references (set to [] to turn this off, or use --no-style-ref).
STYLE_REFS = ["hero-network.jpg", "hero-idea.jpg", "hero-touch.jpg", "hero-spiral.jpg"]
STYLE_REF_NOTE = (
    "The attached reference pictures are the visual style to follow: match their colour, mood, lighting and cinematic feel, "
    "but create a NEW composition for the subject below. Do not copy their layouts, and do not copy any text-like glyphs or marks that appear in them."
)
NO_LOGO_RULES = (
    "STRICT RULES: the image must contain NO logos, NO brand marks, NO emblems, NO trademarks, NO company or product names, "
    "NO text of any kind, NO letters, NO numbers, NO signage, NO captions, NO labels, NO watermarks and NO UI with readable words. "
    "Clothing, vehicles, packaging, walls, buildings, screens and documents must be plain and unbranded: blank, abstract or out of focus, "
    "never carrying any printed mark. Screens and holograms may show only abstract light, lines, dots and shapes, never characters. "
    "Do not add any border, frame or signature."
)

# ════════════════════════════════════════════════════════════════════════════════
# 2. THE IMAGES  (name = output file name, aspect = "16:9" wide banners / "4:3" cards, prompt = what to show)
#    Edit, add or delete entries. Each one is a concept in the same spirit as the site's current pictures
#    (glowing network + city silhouettes, spiral architecture, hand on a holographic interface, glowing light bulb).
# ════════════════════════════════════════════════════════════════════════════════
IMAGES = [
    # home page hero slides
    {"name": "hero-home-1", "aspect": "16:9", "prompt": "Silhouettes of a few researchers standing inside a curved glass observation hall at night, looking up at a huge glowing constellation of connected nodes floating above a vast Indian city skyline, glossy reflective floor."},
    {"name": "hero-home-2", "aspect": "16:9", "prompt": "Night aerial view over the Indian subcontinent: clusters of warm city lights linked by fine glowing blue lines into one connected network, thin atmosphere glowing at the horizon, deep navy sky."},
    {"name": "hero-home-3", "aspect": "16:9", "prompt": "A glowing filament light bulb on a dark wooden desk beside a stack of old leather ledgers, thin streams of luminous blue data particles rising from the ledgers into the bulb, dark moody background."},
    # inner page banners
    {"name": "hero-about", "aspect": "16:9", "prompt": "Looking straight up the circular atrium of a heritage building, concentric balconies spiralling toward a glowing glass dome and blue sky, six decades of history meeting modern glass and light."},
    {"name": "hero-services", "aspect": "16:9", "prompt": "A hand in a dark suit sleeve touching a floating transparent holographic dashboard made of abstract glowing circles, lines and bars, blurred dark control room behind."},
    {"name": "hero-work", "aspect": "16:9", "prompt": "Silhouettes of field researchers with tablets standing on a hill at dusk, below them villages and small towns whose lights are joined by glowing blue lines into a network that rises into the sky."},
    {"name": "hero-events", "aspect": "16:9", "prompt": "A dark auditorium seen from the back, silhouetted audience facing a vast blank stage lit by sweeping beams of blue and white light and drifting particles, cinematic atmosphere."},
    {"name": "hero-careers", "aspect": "16:9", "prompt": "Silhouettes of young professionals climbing a glowing glass spiral staircase that curves upward into a bright blue skylight, motion and ambition, dark surroundings lit by the stair edges."},
    {"name": "hero-contact", "aspect": "16:9", "prompt": "Two hands reaching toward each other across a dark space, a bright thread of cyan light connecting their fingertips and branching into a delicate network of glowing nodes."},
    {"name": "hero-updates", "aspect": "16:9", "prompt": "A dark modern newsroom corridor with a river of glowing blue data streams flowing along the floor and walls toward a bright window at the end, lone silhouette walking toward the light."},
    # topic images (cards)
    {"name": "topic-airport", "aspect": "4:3", "prompt": "A modern airport terminal at dusk with a tall glass facade, glowing arcs of light tracing flight paths across the sky outside, a few traveller silhouettes in the foreground."},
    {"name": "topic-digital", "aspect": "4:3", "prompt": "A luminous abstract neural network of glowing blue nodes and fine lines forming the shape of a human head in profile against a dark navy background."},
    {"name": "topic-sustain", "aspect": "4:3", "prompt": "Rows of solar panels at dusk reflecting a deep blue sky with a glowing green-white horizon, a thin network of light lines arcing above them."},
    {"name": "topic-ev-bus", "aspect": "4:3", "prompt": "A sleek plain unbranded electric bus gliding along a night road through a city, long streaks of blue and white light trails, wet road reflections, cinematic motion blur."},
]

# ════════════════════════════════════════════════════════════════════════════════
# 3. SMALL HELPERS
# ════════════════════════════════════════════════════════════════════════════════
for _s in (sys.stdout, sys.stderr):  # never crash on odd characters in a Windows console
    try:
        _s.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

_KEY = ""
_check_ok = ""  # the vision model that worked for the logo check


def say(msg=""):
    print(msg, flush=True)


def redact(text):
    """Remove the API key from anything that is printed."""
    text = str(text)
    return text.replace(_KEY, "***") if _KEY else text


def load_key():
    """GEMINI_API_KEY from the environment, else from .env (project folder or current folder)."""
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    for env_file in (ROOT / ".env", Path.cwd() / ".env"):
        try:
            for line in env_file.read_text(encoding="utf-8").splitlines():
                m = re.match(r"\s*GEMINI_API_KEY\s*=\s*(.*)\s*$", line)
                if m:
                    return m.group(1).strip().strip('"').strip("'")
        except OSError:
            pass
    return ""


class GeminiError(Exception):
    def __init__(self, message, status=0, retryable=False, code=""):
        super().__init__(message)
        self.status, self.retryable, self.code = status, retryable, code


def call(path, payload=None, timeout=180):
    """One HTTPS call to the Gemini REST API. The key goes in a header, never in the URL."""
    url = BASE + "/" + path
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, method="POST" if payload is not None else "GET",
                                 headers={"Content-Type": "application/json", "x-goog-api-key": _KEY})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")
        try:
            msg = json.loads(body)["error"]["message"]
        except Exception:
            msg = body[:300]
        msg = redact(msg)
        if e.code == 429 and re.search(r"limit:\s*0", msg):
            raise GeminiError("This key has no quota for image generation (free tier). Turn on billing for the key's "
                              "project in Google AI Studio / Cloud, then run the script again.", e.code, False, "no_quota")
        if e.code in (401, 403):
            raise GeminiError("Google rejected the API key (%d). Check GEMINI_API_KEY." % e.code, e.code, False, "auth")
        raise GeminiError("HTTP %d: %s" % (e.code, msg[:240]), e.code, e.code in (408, 429, 500, 502, 503, 504))
    except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
        raise GeminiError("Network problem: " + redact(getattr(e, "reason", e)), 0, True)


def with_retries(fn, attempts=4):
    """Run fn(); retry temporary errors (429 busy, 5xx, network) with growing waits."""
    for n in range(1, attempts + 1):
        try:
            return fn()
        except GeminiError as e:
            if not e.retryable or n == attempts:
                raise
            wait = 4 * n
            say("      temporary problem (%s). Waiting %ds, then trying again (%d/%d)..." % (e, wait, n + 1, attempts))
            time.sleep(wait)


def pick_part(resp):
    """First inline image in a response, as (bytes, mime). Raises a clear error if there is none."""
    cands = resp.get("candidates") or []
    for c in cands:
        for p in (c.get("content") or {}).get("parts") or []:
            d = p.get("inlineData") or p.get("inline_data")
            if d and d.get("data"):
                return base64.b64decode(d["data"]), d.get("mimeType") or d.get("mime_type") or "image/png"
    why = (resp.get("promptFeedback") or {}).get("blockReason") or (cands[0].get("finishReason") if cands else "") or "no image returned"
    raise GeminiError("Gemini returned no image (%s)." % why, 422, True, "no_image")


# ════════════════════════════════════════════════════════════════════════════════
# 4. GENERATE + CHECK
# ════════════════════════════════════════════════════════════════════════════════
def build_prompt(text, refs=False):
    note = (STYLE_REF_NOTE + "\n\n") if refs else ""
    return "%s%s %s\n\n%s" % (note, text.strip(), STYLE, NO_LOGO_RULES)


_ref_parts = None


def style_ref_parts(enabled):
    """The site's own hero pictures, as inline image parts, attached to every request as style references."""
    global _ref_parts
    if not enabled or not STYLE_REFS:
        return []
    if _ref_parts is None:
        _ref_parts = []
        for f in STYLE_REFS:
            path = ROOT / "scripts" / "style-refs" / f
            if path.exists():
                mime = "image/png" if path.suffix.lower() == ".png" else "image/jpeg"
                _ref_parts.append({"inlineData": {"mimeType": mime, "data": base64.b64encode(path.read_bytes()).decode("ascii")}})
        if not _ref_parts:
            say("      (no style reference pictures found in scripts/style-refs, using the written style only)")
    return _ref_parts


def generate(model, prompt, aspect, refs=()):
    def one(modalities):
        body = {"contents": [{"parts": [{"text": prompt}] + list(refs)}],
                "generationConfig": {"responseModalities": modalities, "imageConfig": {"aspectRatio": aspect}}}
        return pick_part(call("models/%s:generateContent" % model, body))
    try:
        return with_retries(lambda: one(["IMAGE"]))
    except GeminiError as e:
        if e.status == 400 and "modalit" in str(e).lower():  # some models insist on TEXT + IMAGE
            return with_retries(lambda: one(["TEXT", "IMAGE"]))
        raise


def check_clean(image, mime):
    """Layer 2: ask a vision model whether the picture shows any logo / text / watermark. True = clean."""
    body = {"contents": [{"parts": [
        {"inlineData": {"mimeType": mime, "data": base64.b64encode(image).decode("ascii")}},
        {"text": "Inspect this image carefully. Does it contain ANY logo, brand mark, emblem, company or product name, readable "
                 "text, letters, numbers, signage, caption or watermark anywhere, even small or blurred? "
                 "Answer with exactly one word: CLEAN if there is none, FOUND if there is any."}]}],
        "generationConfig": {"temperature": 0}}
    global _check_ok
    resp = None
    for m in ([_check_ok] if _check_ok else CHECK_MODELS):
        try:
            resp = with_retries(lambda: call("models/%s:generateContent" % m, body))
            _check_ok = m
            break
        except GeminiError as e:
            if e.status != 404 or _check_ok:  # only "model not found" moves on to the next candidate
                raise
    if resp is None:
        raise GeminiError("No vision model is available for the logo check (tried %s)." % ", ".join(CHECK_MODELS), 404)
    text = ""
    for c in resp.get("candidates") or []:
        for p in (c.get("content") or {}).get("parts") or []:
            text += p.get("text", "")
    return text.strip().upper().startswith("CLEAN")


def resolve_model(wanted):
    """The model to use: --model if given, else the first of IMAGE_MODELS that this key can see."""
    if wanted:
        return wanted
    try:
        names = {m["name"].split("/")[-1] for m in call("models?pageSize=200").get("models", [])}
    except GeminiError:
        return IMAGE_MODELS[0]
    for m in IMAGE_MODELS:
        if m in names:
            return m
    found = sorted(n for n in names if "image" in n)
    if found:
        return found[0]
    raise GeminiError("This key can see no image model. Enable the Gemini API (and billing) for its project.", 0, False, "no_model")


def ext_for(mime):
    return {"image/png": "png", "image/jpeg": "jpg", "image/jpg": "jpg", "image/webp": "webp"}.get(mime.lower(), "png")


def make_one(item, model, out_dir, tries, do_check, to_jpg, use_refs=True):
    name, aspect = item["name"], item.get("aspect", "16:9")
    refs = style_ref_parts(use_refs)
    prompt = build_prompt(item["prompt"], bool(refs))
    last = None
    for attempt in range(1, tries + 1):
        say("  [%s] generating (try %d/%d, %s)..." % (name, attempt, tries, aspect))
        image, mime = generate(model, prompt, aspect, refs)
        ok = True
        if do_check:
            try:
                ok = check_clean(image, mime)
            except GeminiError as e:
                if e.code in ("no_quota", "auth"):
                    raise
                say("      could not run the logo check (%s); keeping the picture, please look at it yourself." % e)
        last = (image, mime)
        if ok:
            path = save(out_dir, name, image, mime, to_jpg)
            say("  [%s] OK  -> %s%s" % (name, path, "" if do_check else "   (not checked for logos)"))
            return path, True
        say("      logo / text / watermark found, discarding and trying again")
    path = save(out_dir, name + ".NEEDS-REVIEW", last[0], last[1], to_jpg)
    say("  [%s] STILL HAS A MARK after %d tries -> saved as %s for you to check" % (name, tries, path.name))
    return path, False


def save(out_dir, name, image, mime, to_jpg):
    out_dir.mkdir(parents=True, exist_ok=True)
    ext = ext_for(mime)
    if to_jpg and ext != "jpg":
        try:
            from io import BytesIO
            from PIL import Image  # optional: pip install pillow
            buf = BytesIO()
            Image.open(BytesIO(image)).convert("RGB").save(buf, "JPEG", quality=85)
            image, ext = buf.getvalue(), "jpg"
        except ImportError:
            say("      (Pillow is not installed, so the picture is kept as %s. Install it with: pip install pillow)" % ext)
    path = out_dir / ("%s.%s" % (name, ext))
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_bytes(image)
    tmp.replace(path)
    return path


# ════════════════════════════════════════════════════════════════════════════════
# 5. COMMAND LINE
# ════════════════════════════════════════════════════════════════════════════════
def exists(out_dir, name):
    return any((out_dir / ("%s.%s" % (name, e))).exists() for e in ("png", "jpg", "webp"))


def main():
    global _KEY
    ap = argparse.ArgumentParser(description="Generate logo-free images with the Gemini API (Nano Banana).")
    ap.add_argument("--only", help="comma-separated names from the list, e.g. hero-about,hero-work")
    ap.add_argument("--name", help="name for one custom picture (use with --prompt)")
    ap.add_argument("--prompt", help="prompt for one custom picture")
    ap.add_argument("--aspect", default="16:9", help="aspect ratio for --prompt (16:9, 4:3, 1:1, 3:4, 9:16 ...)")
    ap.add_argument("--prompts-file", help="JSON file: a list of {name, aspect, prompt}")
    ap.add_argument("--out", default=str(DEFAULT_OUT), help="output folder (default: generated_images/)")
    ap.add_argument("--model", help="force a model (default: Nano Banana, gemini-2.5-flash-image)")
    ap.add_argument("--tries", type=int, default=3, help="regenerations allowed when a logo/text is found (default 3)")
    ap.add_argument("--no-style-ref", action="store_true", help="do not attach the site's hero pictures as style references")
    ap.add_argument("--no-check", action="store_true", help="skip the logo inspection (faster, but unverified)")
    ap.add_argument("--jpg", action="store_true", help="save as .jpg (needs: pip install pillow)")
    ap.add_argument("--force", action="store_true", help="regenerate pictures that already exist")
    ap.add_argument("--delay", type=float, default=1.0, help="seconds to wait between pictures (default 1)")
    ap.add_argument("--dry-run", action="store_true", help="print the prompts only; no key needed, nothing is sent")
    ap.add_argument("--list-models", action="store_true", help="list the image models this key can use")
    a = ap.parse_args()

    if a.prompt:
        items = [{"name": a.name or "custom-image", "aspect": a.aspect, "prompt": a.prompt}]
    elif a.prompts_file:
        items = json.loads(Path(a.prompts_file).read_text(encoding="utf-8"))
    else:
        items = IMAGES
    if a.only:
        want = {x.strip() for x in a.only.split(",") if x.strip()}
        unknown = want - {i["name"] for i in items}
        if unknown:
            say("Unknown name(s): %s\nAvailable: %s" % (", ".join(sorted(unknown)), ", ".join(i["name"] for i in items)))
            return 1
        items = [i for i in items if i["name"] in want]
    for i in items:
        if not re.match(r"^[\w.-]+$", i["name"]):
            say("Bad name %r: use letters, numbers, - and _ only." % i["name"])
            return 1
    out_dir = Path(a.out)

    if a.dry_run:
        say("DRY RUN: nothing is sent. Output folder would be: %s\n" % out_dir)
        for i in items:
            say("[%s]  %s  (%s)\n%s\n" % (i["name"], i.get("aspect", "16:9"), "exists, would skip" if exists(out_dir, i["name"]) and not a.force else "to generate", build_prompt(i["prompt"], not a.no_style_ref and bool(STYLE_REFS))))
        return 0

    _KEY = load_key()
    if not _KEY:
        say("No API key found.\nPut it in the .env file in the project folder as  GEMINI_API_KEY=your-key\n"
            'or set it in this terminal first (PowerShell):  $env:GEMINI_API_KEY="your-key"')
        return 1

    try:
        if a.list_models:
            for m in call("models?pageSize=200").get("models", []):
                n = m["name"].split("/")[-1]
                if "image" in n:
                    say(n)
            return 0
        model = resolve_model(a.model)
        todo = [i for i in items if a.force or not exists(out_dir, i["name"])]
        say("Model: %s%s | pictures to make: %d (skipping %d that already exist) | folder: %s\n"
            % (model, "  (Nano Banana)" if model.startswith("gemini-2.5-flash-image") else "", len(todo), len(items) - len(todo), out_dir))
        made = review = failed = 0
        for n, item in enumerate(todo):
            if n:
                time.sleep(a.delay)
            try:
                _, clean = make_one(item, model, out_dir, max(1, a.tries), not a.no_check, a.jpg, not a.no_style_ref)
                made += clean
                review += not clean
            except GeminiError as e:
                if e.code in ("no_quota", "auth", "no_model"):
                    raise
                failed += 1
                say("  [%s] FAILED: %s" % (item["name"], e))
        say("\nDone. %d ready, %d need your review (.NEEDS-REVIEW), %d failed." % (made, review, failed))
        return 0 if not failed else 3
    except GeminiError as e:
        say("\nSTOPPED: %s" % e)
        return 2
    except KeyboardInterrupt:
        say("\nStopped.")
        return 130


if __name__ == "__main__":
    sys.exit(main())
