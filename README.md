# ORG India website

A static, dependency-free website for ORG India (Operations Research Guild India Pvt. Ltd.).

- **Content:** the *ORG India Website Designer Brief* (11 Dec 2026) and https://orgindia.com
- **Design:** modelled on https://tolunacorporate.com — navy utility bar, white sticky header with mega-menus, search and pill CTA, photographic hero with a frosted "What's new" panel, radial-gradient intro band, colour-header cards, dark solutions diagram, comparison panel, reasons-to-believe band, image resource carousel, bright-blue contact form band, navy footer, and photo-hero inner pages
- **Brand colours (from the brief) mapped to Toluna's roles:** Toluna pink CTA -> ORG orange `#F5741E`; cyan -> ORG green `#48AE88`; bright blue -> ORG blue `#000297`. Change them in the `:root` variables at the top of `assets/css/styles.css`.
- **Fonts:** Figtree (headings) and Raleway (body) from Google Fonts. Toluna's heading face, Sharp Sans, is proprietary, so Figtree is the closest free match.
- **Photos:** all images come from orgindia.com (home slider images, team portraits, world map, logo). Team members without a published photo show initials.

## Run locally

Needs [Node.js](https://nodejs.org) 18 or newer. There is nothing to install, because `server.js` uses only Node's built-in modules.

```powershell
npm start
```

Then open http://localhost:3000. To use another port: `$env:PORT=8080; npm start`.

`server.js` serves only the site's pages and `assets/` folder (never `server.js`, `package.json`, `.env` or `.git`) and turns caching off so edits show on refresh. The site itself is still plain static files, so it also works on GitHub Pages or by opening `index.html` directly.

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

## Publishing on GitHub Pages

Repository **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.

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

GitHub Pages has no server, so the enquiry and newsletter forms validate in the browser and then open the visitor's email app addressed to `orgindia@orgindia.com`. To capture submissions properly, connect a form service (e.g. Formspree, Netlify Forms) or an API endpoint in `contact()` in `assets/js/main.js`.
