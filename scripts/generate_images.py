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

# Appended to EVERY prompt. This is layer 1 of the no-logo protection.
STYLE = (
    "Photorealistic editorial photograph, natural lighting, shallow depth of field, rich colour, "
    "authentic Indian setting, candid and unposed."
)
NO_LOGO_RULES = (
    "STRICT RULES: the image must contain NO logos, NO brand marks, NO emblems, NO trademarks, NO company or product names, "
    "NO text of any kind, NO letters, NO numbers, NO signage, NO captions, NO labels, NO watermarks and NO UI with readable words. "
    "Clothing, vehicles, packaging, walls, buildings, screens and documents must be plain and unbranded: blank, abstract or out of focus, "
    "never carrying any printed mark. Do not add any border, frame or signature."
)

# ════════════════════════════════════════════════════════════════════════════════
# 2. THE IMAGES  (name = output file name, aspect = "16:9" wide banners / "4:3" cards, prompt = what to show)
#    Edit, add or delete entries. These match the pictures the ORG India pages use.
# ════════════════════════════════════════════════════════════════════════════════
IMAGES = [
    # home page hero slides
    {"name": "hero-home-1", "aspect": "16:9", "prompt": "A market research field executive holding a tablet, interviewing a shopkeeper in a lively Indian neighbourhood market, warm morning light, both people engaged in conversation."},
    {"name": "hero-home-2", "aspect": "16:9", "prompt": "Wide aerial view over India at golden hour: a dense city, farmland, a river and small towns, with a faint network of thin glowing lines and dots linking the places together, cinematic."},
    {"name": "hero-home-3", "aspect": "16:9", "prompt": "A small team of data analysts in a bright modern office reviewing charts and dashboards on large screens, a heritage colonial-era building visible through the tall window behind them."},
    # inner page banners
    {"name": "hero-about", "aspect": "16:9", "prompt": "A group of experienced researchers around a table in a Kolkata office with books, papers and laptops, a sense of six decades of accumulated expertise, warm window light."},
    {"name": "hero-services", "aspect": "16:9", "prompt": "A researcher scanning shelves in a retail store with a smartphone for an audit, rows of plain unbranded products on the shelves, bright store lighting."},
    {"name": "hero-work", "aspect": "16:9", "prompt": "A field team conducting a household survey in a village courtyard, a surveyor with a tablet and a family seated outside their home, soft afternoon light."},
    {"name": "hero-events", "aspect": "16:9", "prompt": "A conference audience in a modern hall watching a speaker present data on a large screen, seen from behind, dim room with the stage softly lit, the screen showing abstract charts only."},
    {"name": "hero-careers", "aspect": "16:9", "prompt": "Young Indian professionals collaborating around a whiteboard of sticky notes in a sunlit open-plan office, smiling and engaged."},
    {"name": "hero-contact", "aspect": "16:9", "prompt": "A friendly client meeting in a bright meeting room: two professionals shaking hands across a table with a laptop and notebooks, city skyline softly visible outside."},
    {"name": "hero-updates", "aspect": "16:9", "prompt": "A newsroom-style desk with a laptop showing abstract graphs, a notebook, a cup of tea and a window overlooking an Indian city at dusk."},
    # topic images (cards)
    {"name": "topic-airport", "aspect": "4:3", "prompt": "Passengers being interviewed by a surveyor with a tablet in a modern Indian airport terminal, bright interior, travellers with luggage."},
    {"name": "topic-digital", "aspect": "4:3", "prompt": "A data scientist at a desk with several monitors showing abstract glowing visualisations, a quiet modern office at night."},
    {"name": "topic-sustain", "aspect": "4:3", "prompt": "Solar panels and green planting beside an airport runway at sunrise, clean and calm, long soft shadows."},
    {"name": "topic-ev-bus", "aspect": "4:3", "prompt": "A modern electric city bus with plain unbranded white bodywork at a bus stop in an Indian city, passengers boarding, morning light."},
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
def build_prompt(text):
    return "%s %s\n\n%s" % (text.strip(), STYLE, NO_LOGO_RULES)


def generate(model, prompt, aspect):
    def one(modalities):
        body = {"contents": [{"parts": [{"text": prompt}]}],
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


def make_one(item, model, out_dir, tries, do_check, to_jpg):
    name, aspect = item["name"], item.get("aspect", "16:9")
    prompt = build_prompt(item["prompt"])
    last = None
    for attempt in range(1, tries + 1):
        say("  [%s] generating (try %d/%d, %s)..." % (name, attempt, tries, aspect))
        image, mime = generate(model, prompt, aspect)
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
            say("[%s]  %s  (%s)\n%s\n" % (i["name"], i.get("aspect", "16:9"), "exists, would skip" if exists(out_dir, i["name"]) and not a.force else "to generate", build_prompt(i["prompt"])))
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
                _, clean = make_one(item, model, out_dir, max(1, a.tries), not a.no_check, a.jpg)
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
