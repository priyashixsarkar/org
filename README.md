# ORG India website

The website for ORG India (Operations Research Guild India Pvt. Ltd.), built as a **Node.js (Express) app**: `server.js` serves the pages and provides the form API. The front end is plain HTML, CSS and JavaScript.

- **Content:** the *ORG India Website Designer Brief* (11 Dec 2026) and https://orgindia.com
- **Design:** modelled on https://tolunacorporate.com — navy utility bar, white sticky header with mega-menus, search and pill CTA, photographic hero with a frosted "What's new" panel, radial-gradient intro band, colour-header cards, dark solutions diagram, comparison panel, reasons-to-believe band, image resource carousel, bright-blue contact form band, navy footer, and photo-hero inner pages
- **Brand colours (from the brief) mapped to Toluna's roles:** Toluna pink CTA -> ORG orange `#F5741E`; cyan -> ORG green `#48AE88`; bright blue -> ORG blue `#000297`. Change them in the `:root` variables at the top of `assets/css/styles.css`.
- **Fonts:** Figtree (headings) and Raleway (body) from Google Fonts. Toluna's heading face, Sharp Sans, is proprietary, so Figtree is the closest free match.
- **Colours:** follow the brand brief ("Our preferred colour scheme"): blue `#000297` for content boxes, their borders and buttons; green `#48ae88` for dividers and borders; orange `#f5741e` only for highlighted text, used very sparingly. The roles are defined in the "Colour roles" block at the end of `assets/css/styles.css`.
- **Page motion:** on load the page fades in, the header slides down and hero text rises line by line; on scroll every heading, paragraph, button, image, list item, form field and footer item animates in; on hover buttons lift, menu items get a sliding underline, images zoom and icons pop; a thin progress bar tracks scrolling. Code: `pageMotion()` in `assets/js/main.js`, styles in section 22b of `assets/css/styles.css`. Switched off for visitors who prefer reduced motion.
- **Card motion:** every card fades up in turn as it scrolls into view and, on hover, lifts, gets a light sheen that follows the cursor and an accent bar. The four Solutions cards flip. All of it is switched off for visitors who prefer reduced motion. Code: `cardMotion()` in `assets/js/main.js`, styles at the end of `assets/css/styles.css`.

## Where to change what

Every file starts with a map of its sections, and each section is labelled with a comment saying what it does and how to change it.

| I want to change... | Edit |
|---|---|
| Brand colours, fonts, page width, header height | `assets/css/styles.css`, section 1 (the variables at the top) |
| Which colour is used for boxes, dividers, highlights | `assets/css/styles.css`, section 23 "Colour roles" (end of the file) |
| Look of one part (header, hero, cards, footer...) | `assets/css/styles.css`, the numbered section for that part (map at the top) |
| Contact details, projects, updates, team, careers roles, timeline, clients | `assets/js/data.js` (text only, no code) |
| Menu items and the boxes inside the menus | `MENUS` in `assets/js/main.js`, section 3 |
| Slider speed, card animation, forms behaviour | `assets/js/main.js` (sections 5, 7 and 9) |
| Headings and fixed paragraphs of a page | that page's `.html` file (a "PAGE GUIDE" comment at the top of `<body>` lists its sections) |
| Form rules, spam limit, where submissions go | `server.js` and `.env` |
| Port, admin token, mail account | `.env` (copy `.env.example`) |
| Check for mistakes after editing pages or data | run `npm test` (finds broken links and anchors, duplicate ids, missing alt text, bad data) |

## Run locally

Needs [Node.js](https://nodejs.org) 20.12 or newer.

```powershell
npm install
npm start
```

Then open http://localhost:3000. To use another port: `$env:PORT=8080; npm start`. `npm run dev` restarts the server when `server.js` changes.

Optional settings go in a `.env` file (copy `.env.example`).

| Part | What it does |
|---|---|
| `server.js` | Express app. Serves only the pages (`/about` and `/about.html` both work) and `assets/`, never `server.js`, `package.json`, `.env`, `data/` or `.git`. Caching is off, so edits show on refresh. |
| `POST /api/enquiry` | Contact and home enquiry forms. Needs name, a valid email and a message. Has a hidden spam field and a limit of 6 submissions per 10 minutes per visitor. |
| `POST /api/newsletter` | CXO newsletter sign-up (valid email). |
| `GET /api/submissions` | Lists stored submissions. Only works when `ADMIN_TOKEN` is set, sent as `Authorization: Bearer <token>`. |
| `data/submissions.jsonl` | Where submissions are stored, one JSON record per line. Git-ignored. |

If `FORM_ENDPOINT` is set, each submission is also forwarded there as JSON (with `FORM_API_KEY` as a bearer token if given), for example to a CRM or Zapier webhook.

## Generating images (Python + Gemini / Nano Banana)

`scripts/generate_images.py` makes new pictures with the Gemini API and keeps logos out of them. It is a stand-alone helper: it only writes files to `generated_images/` and never edits the site. Copy the ones you want into `assets/img/` yourself.

1. Put your key in `.env` (git-ignored): `GEMINI_API_KEY=your-key`. Image models need billing enabled on the key's Google project (a free-tier key answers "limit 0").
2. Preview the prompts without a key: `python scripts/generate_images.py --dry-run`
3. Generate: `python scripts/generate_images.py` (or `--only hero-about,hero-work`, `--force`, or `--name x --prompt "..." --aspect 4:3`)

**No logos:** every prompt gets strict "no logos, text, brand names, signage or watermarks" rules, and each finished picture is inspected by a Gemini vision model. A picture with any mark is regenerated (up to 3 tries); one that still fails is saved as `<name>.NEEDS-REVIEW.png` so it cannot be used by mistake. The list of pictures and their prompts is `IMAGES` at the top of the script. Python 3.8+ is enough, nothing to install.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home: hero (3 frames), credibility bar, updates, legacy, 4 pillars, signature projects, reach, testimonials, blogs, enquiry banner |
| `about.html` | About, journey timeline, vision & values, approach, team (accordion + profile pop-up), certifications |
| `services.html` | Four service lines, methodologies, field-to-insight workflow, technology & quality |
| `work.html` / `case.html?id=` | Impact stats, spotlight carousel, filterable gallery, sectors, clients, case summaries |
| `events-media.html` | Featured story, insights, leadership perspectives, press, CXO newsletter |
| `updates.html` / `update.html?id=` | Updates archive (year/sector filters) and individual update |
| `careers.html` | Why join, open positions with Apply Now |
| `contact.html` | Enquiry form, registered office, locations |

All editable content (projects, updates, blogs, team, roles, sectors) lives in [`assets/js/data.js`](assets/js/data.js). Header and footer are in [`assets/js/main.js`](assets/js/main.js). Styles are in [`assets/css/styles.css`](assets/css/styles.css).

## Deploying

Run it anywhere that runs Node.js (a VPS, Render, Railway, Azure App Service and similar): `npm install`, then `npm start`, with `HOST=0.0.0.0` and the host's `PORT`. Keep `data/` on persistent storage, or set `FORM_ENDPOINT` so submissions are also sent elsewhere.

The pages are still plain static files, so they can also go on GitHub Pages (**Settings → Pages → `main` / `(root)`**). Pages has no Node server, so there the forms fall back to opening the visitor's email app.

## Content status: needs ORG India sign-off

Taken from the brief's own flags and from gaps found while building:

- **Sector count:** the brief's hero says 6 (draft) but the directory lists 7. The site shows **7**.
- **Projects:** the brief says 14 supplied projects but only gives the details for some. The remaining entries were taken from orgindia.com (Clients & Projects). Sector/method tags and "research question" lines are editorial and should be verified.
- **Updates:** "Expands Digital Transformation Initiatives" and "Launches Sustainability Program for Airports" are sample headlines from the brief; their body copy is placeholder (`sample: true` in `data.js`).
- **Team:** photos in the brief are samples, so initials avatars are used. Names and credentials come from orgindia.com. **Abhik Gupta** appears in the brief but not on the live site; his profile copy is pending.
- **Featured story (Livemint, Sept 2026)** is marked "illustrative attribution" in the brief. The Rajya Sabha TV clip is not embedded; confirm clip usage first.
- **Testimonials:** only the HelpAge India quote is shown. Two placeholder slots in the brief were left out until real quotes exist.
- **Open positions** are design samples; confirm vacancies before publishing.
- **Footer phone:** the brief's footer has a placeholder mobile number. The site uses the registered-office landline from orgindia.com: +91 33 2283 0663 / 0742.
- **Client logos:** text lists are used; replace with approved logo artwork.
- **Airports figure:** the brief says 58 airports; the current orgindia.com says 61. The site follows the brief.

## Forms

The enquiry and newsletter forms validate in the browser, then send to the Node API above and show a thank-you message. If there is no API (GitHub Pages, or `index.html` opened directly), they open the visitor's email app addressed to `orgindia@orgindia.com` instead. **Where enquiries go:** the server saves each one to `data/submissions.jsonl` on the machine running `npm start` (one JSON line per enquiry, folder is git-ignored). Set `FORM_ENDPOINT` in `.env` to also forward each one to a CRM / Zapier URL. Email: add your mail account in `.env` (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, see `.env.example`) and every enquiry and newsletter sign-up is also emailed to `MAIL_TO` (default `orgindia@orgindia.com`); replying to that email replies to the visitor. The console shows "Enquiry emails: on" when it is active. If the mail server is down the enquiry is still saved and the problem is printed in the console. The form code is `bindEnquiry()` and the newsletter handler in `assets/js/main.js`; the server side is in `server.js`.
