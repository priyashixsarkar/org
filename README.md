# ORG India website

The official website of **ORG India** (Operations Research Guild India Private Limited), a market and social research institution founded in 1962 and re-established in 2004. The site presents who ORG India is, what research services it offers, the work it has done, news and insights, careers, and a way to contact the team.

**Live site:** https://orgindia.pulsefe.org
**Code:** https://github.com/priyashixsarkar/org (branch `main`)

## At a glance

| | |
|---|---|
| What it is | A 10-page marketing website with an enquiry form, a newsletter sign-up and a small form back end |
| Built with | HTML, CSS and plain JavaScript in the browser; Node.js (Express) on the server. No front-end framework and no build step |
| Content from | The *ORG India Website Designer Brief* (11 Dec 2026) and https://orgindia.com |
| Design | Modelled on https://tolunacorporate.com, in ORG India's brand colours |
| Hosted on | A DigitalOcean server (Ubuntu) with nginx, pm2 and a free HTTPS certificate (Let's Encrypt) |
| Needs | Node.js 20.12 or newer |

## Contents

1. [What visitors can do](#what-visitors-can-do)
2. [Pages](#pages)
3. [Features](#features)
4. [Design](#design)
5. [How it works](#how-it-works)
6. [Folder structure](#folder-structure)
7. [Editing the content](#editing-the-content)
8. [Run it on your computer](#run-it-on-your-computer)
9. [Settings (.env)](#settings-env)
10. [Forms, email and the API](#forms-email-and-the-api)
11. [Security](#security)
12. [Checks and tests](#checks-and-tests)
13. [Making pictures with Gemini](#making-pictures-with-gemini-optional-tool)
14. [Publishing the site](#publishing-the-site)
15. [Updating the live site](#updating-the-live-site)
16. [Troubleshooting](#troubleshooting)
17. [Content that needs ORG India sign-off](#content-that-needs-org-india-sign-off)
18. [Ownership and access](#ownership-and-access)

## What visitors can do

- Learn who ORG India is: its history since 1962, values, approach, leadership team and certifications (ISO 9001:2015, MRSI, ESOMAR).
- Explore the research services: retail, social, consumer and B2B research, the methods used, and the field-to-insight workflow.
- Browse 14 signature projects, filter them by sector and method, and open a short case summary for each.
- Read updates, insights, leadership perspectives and press coverage, and subscribe to the CXO newsletter.
- See open positions and apply.
- Send an enquiry from the home page or the contact page. The enquiry is emailed to the ORG India team.
- Search the whole site from the magnifier in the header.

## Pages

| Page | File | What is on it |
|---|---|---|
| Home | `index.html` | Three-frame photo hero with a "What's new" panel, intro band, leadership cards, the animated Solutions circle and four flip cards, comparison of research approaches, reach map (51 field centres), testimonials and trust logos, signature projects, resources, enquiry form |
| About | `about.html` | Who we are, journey timeline (6 milestones), vision and values, approach, team (18 profiles with pop-ups), certifications with logos |
| Services | `services.html` | Four service lines, 14 research methods, five-step workflow, technology, quality and the ReVIEW computer-vision product |
| Our Work | `work.html` | Impact numbers, spotlight carousel, filterable project gallery, seven sectors, clients |
| Case summary | `case.html?id=...` | One project in detail (client, scale, method, question, outcome) |
| Events & Media | `events-media.html` | Featured story, insights archive, leadership perspectives, press, CXO newsletter sign-up |
| Updates | `updates.html` | All updates, filtered by year and sector |
| Update | `update.html?id=...` | One update in full |
| Careers | `careers.html` | Why join, open positions; Apply Now opens the contact page with that role already selected |
| Contact | `contact.html` | Enquiry form, registered office, phone, email, branches |

Every page shares the same header (utility bar, logo, four mega-menus, search, Contact button) and footer. They are built by `assets/js/main.js`.

## Features

- **Mega-menus** with descriptions and a promo box, working with mouse, touch and keyboard.
- **Site search** pop-up (header magnifier, closes with Esc) that finds pages, services, projects, updates and board members.
- **Home hero** that changes every 7.5 seconds, with dots, a pause button and a "What's new" panel.
- **Solutions circle** that rotates, and four **flip cards** (hover on desktop, tap on touch screens).
- **Counters** that count up when they scroll into view.
- **Carousels** for projects and resources, with arrow buttons.
- **Filters** on the project gallery (sector, method) and the updates archive (year, sector).
- **Whole-card links:** a card with one link opens it when clicked anywhere on the card, not only on the small link.
- **Team profiles** open in a pop-up with biography and credentials.
- **Motion:** content fades and slides in while scrolling, cards lift and shine on hover, and a thin progress bar shows how far down the page you are. All of it is switched off for visitors who ask their device for reduced motion.
- **Forms** with validation, spam protection, a thank-you message and a "write to us by email" fallback if the server is not reachable.
- **Print styles** so pages print cleanly.

## Design

- **Colours** follow the brand brief ("Our preferred colour scheme"):
  - blue `#000297` for content boxes, their borders and buttons
  - green `#48AE88` for dividers and borders
  - orange `#F5741E` only for highlighted text, used very sparingly
  The roles are defined in section 23 ("Colour roles") at the end of `assets/css/styles.css`. The basic colours are variables at the top of the same file.
- **Fonts:** Figtree for headings and Raleway for body text, loaded from Google Fonts. (Toluna's own heading font is proprietary; Figtree is the closest free match.)
- **Pictures:** the hero and card pictures were generated with Gemini (see the optional tool below). They are made without logos or text. Team portraits and the world map are real artwork, not generated pictures.
- **Logos:** the ISO 9001:2015, MRSI and ESOMAR logos are shown on the About page (certifications), the home page (trust strip) and the Services page.
- **Responsive:** laid out for desktop, tablet and phone.
- **Accessibility:** a "skip to content" link, labelled controls, keyboard-friendly menus and pop-ups, alt text on images, focus outlines, a pause button for the moving hero, and reduced-motion support.

## How it works

```
Visitor's browser
   |  asks for a page, e.g. https://orgindia.pulsefe.org/about
   v
nginx (the public front door, adds HTTPS)
   |
   v
Node.js + Express  (server.js, kept running by pm2)
   |-- serves the HTML pages and the assets/ folder
   |-- POST /api/enquiry     <- home and contact forms
   |-- POST /api/newsletter  <- newsletter sign-up
   |      each submission is:  saved to data/submissions.jsonl
   |                           emailed to MAIL_TO (SMTP)
   |                           optionally forwarded to FORM_ENDPOINT (CRM, Zapier)
   `-- GET  /api/health      <- "is the server up?" check
```

- The pages are plain `.html` files. They contain the fixed headings and paragraphs.
- `assets/js/data.js` holds the changeable content (projects, updates, team, roles and so on). `assets/js/main.js` reads it and fills the pages, so you can change the content without touching the page layout.
- On the server, `server.js` only hands out the pages and `assets/`. It never serves `server.js`, `package.json`, `.env`, `data/` or `.git`.

## Folder structure

```
org/
├── index.html, about.html, services.html, work.html, case.html,
│   events-media.html, updates.html, update.html, careers.html, contact.html   the 10 pages
├── assets/
│   ├── css/styles.css        all the styling (one file, 24 numbered sections)
│   ├── js/data.js            the content: projects, updates, team, roles, contact details
│   ├── js/main.js            header, footer, menus, search, slider, filters, forms, animation
│   └── img/                  pictures, logos, team portraits, world map
├── server.js                 the Node.js (Express) server and form API
├── package.json              scripts and the two dependencies (express, nodemailer)
├── scripts/
│   ├── check.js              checks the site for mistakes   (npm test)
│   ├── check-mail.js         tests the email login          (npm run mail:test)
│   ├── generate_images.py    optional Gemini picture maker
│   └── style-refs/           four sample pictures that set the style for generate_images.py
├── deploy/droplet-setup.sh   one-time setup of a DigitalOcean server
├── DEPLOY.md                 step-by-step publishing guide
├── .vscode/                  VS Code tasks to start the site
└── data/                     created at run time: saved enquiries (not in Git)
```

Every code file starts with a map of its sections, and each section carries a comment saying what it does and how to change it.

## Editing the content

| I want to change... | Edit |
|---|---|
| Contact details, projects, updates, blogs, team, open positions, timeline, clients | `assets/js/data.js` (text only, no code) |
| Headings and fixed paragraphs of a page | that page's `.html` file (a "PAGE GUIDE" comment at the top of `<body>` lists its sections) |
| Menu items and the boxes inside the menus | `MENUS` in `assets/js/main.js`, section 3 |
| Brand colours, fonts, page width, header height | `assets/css/styles.css`, section 1 (variables at the top) |
| Which colour is used for boxes, dividers, highlights | `assets/css/styles.css`, section 23 "Colour roles" |
| The look of one part (header, hero, cards, footer ...) | the numbered section for that part in `assets/css/styles.css` (map at the top) |
| Slider speed, card animation, forms behaviour | `assets/js/main.js` (sections 5, 7 and 9) |
| Pictures | replace the file in `assets/img/` and keep the same name |
| Form rules, spam limit, where enquiries go | `server.js` and `.env` |
| Port, admin token, mail account, recipient | `.env` (see "Settings") |

After editing pages or content, run `npm test` (see "Checks and tests").

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.12 or newer.

```powershell
npm install
npm start
```

Open http://localhost:3000. If the port is busy: `$env:PORT=3001; npm start`. `npm run dev` restarts the server whenever `server.js` changes.

On Windows PowerShell, if `npm` is blocked from running scripts, use `npm.cmd` instead of `npm`.

## Settings (.env)

Settings live in a file called `.env` in the project folder. It is **never** uploaded to GitHub and the browser can never read it. Create it as a plain text file with one `NAME=value` per line, using the table below. Real environment variables take priority over `.env`.

| Setting | What it does | Default |
|---|---|---|
| `PORT` | Port the site runs on | `3000` |
| `HOST` | `127.0.0.1` = only this computer; `0.0.0.0` = reachable from outside | `127.0.0.1` |
| `TRUST_PROXY` | How many reverse proxies (nginx, a host platform) sit in front. Set `1` when published so the spam limit counts each visitor separately | none |
| `MAIL_TO` | Who receives the enquiry emails (several: separate with commas) | `orgindia@orgindia.com` |
| `MAIL_FROM` | Who the emails appear to come from (usually leave empty) | the mail account |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | The mail account the site logs in to in order to send those emails. Leave `SMTP_HOST` empty to switch email off | off |
| `ADMIN_TOKEN` | A long random text. If set, it unlocks `GET /api/submissions` | off |
| `FORM_ENDPOINT`, `FORM_API_KEY` | Also forward every submission to this URL as JSON (CRM, Zapier) | off |
| `GEMINI_API_KEY` | Used only by the optional picture tool, never by the website | none |

Mail example: Gmail or Google Workspace uses `smtp.gmail.com`, port `465`, and a 16-letter **App Password** (not the normal password). Any other mail provider works with its own SMTP host, port, user and password.

## Forms, email and the API

There are two forms: the **enquiry form** (home page and contact page) and the **CXO newsletter** sign-up (Events & Media).

1. The browser checks the fields (name, a valid email, a message), then sends them to the server.
2. The server checks them again, ignores obvious bots (a hidden "honeypot" field) and allows at most **6 submissions per 10 minutes per visitor**.
3. It saves the submission to `data/submissions.jsonl` (one JSON record per line), then emails it to `MAIL_TO`, and forwards it to `FORM_ENDPOINT` if one is set. Replying to the email replies to the visitor.
4. The visitor sees a thank-you message. If the server cannot be reached at all (for example on a static host), the form opens the visitor's own email app addressed to the contact email instead.

If the mail server is down, the enquiry is still saved and the problem is written to the server log.

| Endpoint | Purpose |
|---|---|
| `POST /api/enquiry` | Enquiry form. Needs name, a valid email and a message |
| `POST /api/newsletter` | Newsletter sign-up (valid email) |
| `GET /api/health` | Returns `{"ok":true}` when the server is up (used for monitoring) |
| `GET /api/submissions` | Lists saved submissions. Only works when `ADMIN_TOKEN` is set, sent as `Authorization: Bearer <token>` |

Note: on some hosts the disk is wiped when the site is updated, so the email (not the saved file) is the permanent record.

## Security

- Only the pages and `assets/` are public. Source files, `.env`, `data/` and `.git` return 404.
- Secrets live only in `.env` and never in the code, the pages or Git (`.env` and `.env.*` are ignored).
- Security headers are sent on every response (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), and the server hides that it runs Express.
- Form input is limited in size, cleaned of control characters and rate-limited. The admin token is compared in a way that cannot be guessed from response timing.
- In production the site is served only over HTTPS, and the firewall allows just SSH and web traffic.
- Never paste passwords, API keys or the contents of `.env` into chat, tickets or screenshots. If a secret was shared, delete it and create a new one.

## Checks and tests

| Command | What it does |
|---|---|
| `npm test` | Checks all pages and `data.js` for mistakes: duplicate ids, missing titles, descriptions or `lang`, images without alt text, form fields without labels, links to missing files, `#anchors` that point nowhere, projects with an unknown sector or method, missing team photos, missing icons |
| `npm run mail:test` | Logs in to the mail account from `.env` and says whether it works, without sending anything |
| `npm run mail:test -- --send` | Same, and also sends one short test email to `MAIL_TO` |

Run `npm test` before every update.

## Making pictures with Gemini (optional tool)

`scripts/generate_images.py` creates new pictures with the Gemini image model and keeps logos out of them. It is a stand-alone helper: it writes files to `generated_images/` (not tracked by Git) and never edits the site. Copy the pictures you want into `assets/img/` yourself.

1. Put `GEMINI_API_KEY=...` in `.env`. Image models need billing enabled on the key's Google project.
2. Preview the prompts (sends nothing): `python scripts/generate_images.py --dry-run`
3. Generate: `python scripts/generate_images.py`, or choose some: `--only hero-about,hero-work`, redo with `--force`, or make one new one: `--name x --prompt "..." --aspect 4:3`.

**Same look as the site:** every prompt follows the style of the site's hero pictures (dark navy and blue, cinematic, glowing light), and the four sample pictures in `scripts/style-refs/` are sent with each request as style references (`--no-style-ref` turns that off).

**No logos:** every prompt carries strict "no logos, text, brand names, signage or watermarks" rules, and each finished picture is checked by a Gemini vision model. A picture with any mark is regenerated up to 3 times. One that still fails is saved as `<name>.NEEDS-REVIEW.png` so it cannot be used by mistake. The list of pictures is `IMAGES` at the top of the script. It needs Python 3.8+ and nothing else to install.

## Publishing the site

The live site runs on a **DigitalOcean Droplet** (a small Ubuntu server) at https://orgindia.pulsefe.org.

**What is installed on the server:** Node.js (runs the site), **pm2** (keeps it running and restarts it after a reboot), **nginx** (receives visitors and passes them to the site), **certbot** (free HTTPS certificate from Let's Encrypt, renewed automatically) and the **ufw** firewall. The site runs as a normal user called `org`, not as `root`.

**Setting up a new server**, either way works:

- **Automatic:** on a fresh Ubuntu Droplet, as `root`, run `deploy/droplet-setup.sh` with your domain and email. It does everything above. See the comments at the top of the script.
- **By hand with an SSH program such as Termius:** the steps are in [DEPLOY.md](DEPLOY.md), including the settings file and the nginx configuration.

Either way you then fill in `/home/org/org/.env` (or `/var/www/org/.env` when the script was used) with at least these lines, and restart:

```
HOST=127.0.0.1
PORT=3000
TRUST_PROXY=1
NODE_ENV=production
MAIL_TO=the address that receives enquiries
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=the mailbox that sends the emails
SMTP_PASS=its App Password
```

**Before the domain works,** its DNS **A record** must point to the server's IP address.

**Other places it can run:** any host that runs Node.js (DigitalOcean App Platform, Render, Railway, Azure App Service). Use `npm install`, `npm start`, `HOST=0.0.0.0` and the host's `PORT`. DEPLOY.md has the App Platform steps. The pages are also plain static files, so they work on GitHub Pages (Settings, Pages, `main` / `(root)`), but without the Node server the forms fall back to opening the visitor's email app.

**Note about email on servers:** some hosts block outgoing email ports. After publishing, always send a test with `npm run mail:test -- --send` and submit the form once.

## Updating the live site

1. Change the code on your computer and test it (`npm test`, `npm start`).
2. Save it to GitHub:

```powershell
git add -A
git commit -m "what you changed"
git push
```

3. On the server (SSH or Termius), as `root`:

```bash
su - org -c "cd ~/org && git pull && npm ci --omit=dev && pm2 restart org"
```

`git pull` asks for the GitHub username and a personal access token (read-only access to this repository is enough) because the repository is private.

## Troubleshooting

| Problem | What to do |
|---|---|
| `Port 3000 is busy` | An older copy is still running. Stop it, or use another port: `$env:PORT=3001; npm start` |
| The site opens locally but not from outside | Set `HOST=0.0.0.0` (when not using nginx on the same machine), and check the firewall and DNS |
| Enquiry thank-you shows but no email arrives | Run `npm run mail:test`. Check the spam folder. Read the server log for a line starting `Email notification failed` |
| `Username and Password not accepted` (Gmail) | Gmail needs a 16-letter **App Password**. Create one at https://myaccount.google.com/apppasswords (2-Step Verification must be on) |
| Email login times out | The host may block outgoing email ports. Ask the host to unblock them, or send through a mail service that works over HTTPS |
| Page looks old after an update | Press `Ctrl+F5` to reload without the browser's cache |
| `.env` changes have no effect | Restart the site (`Ctrl+C`, `npm start`; on the server `pm2 restart org`). `.env` is read only at start-up |
| An editor shows an old `.env` and saving breaks the settings | Close the tab without saving, reopen the file from disk. Never choose "Overwrite" |
| `npm` is blocked in PowerShell | Use `npm.cmd` |
| Check the live server | `pm2 status`, `pm2 logs org`, `curl http://127.0.0.1:3000/api/health` |

## Content that needs ORG India sign-off

Taken from the brief's own flags and from gaps found while building:

- **Sector count:** the brief's hero says 6 (draft) but the directory lists 7. The site shows **7**.
- **Projects:** the brief says 14 supplied projects but only gives details for some. The rest were taken from orgindia.com (Clients & Projects). Sector and method tags and the "research question" lines are editorial and should be verified.
- **Updates:** "Expands Digital Transformation Initiatives" and "Launches Sustainability Program for Airports" are sample headlines from the brief. Their body copy is placeholder (`sample: true` in `data.js`).
- **Team:** photos in the brief are samples, so initials avatars are used where no portrait exists. Names and credentials come from orgindia.com. **Abhik Gupta** appears in the brief but not on the live site, so his profile copy is pending.
- **Featured story (Livemint, Sept 2026)** is marked "illustrative attribution" in the brief. The Rajya Sabha TV clip is not embedded; confirm clip usage first.
- **Testimonials:** only the HelpAge India quote is shown. Two placeholder slots in the brief were left out until real quotes exist.
- **Open positions** are design samples. Confirm vacancies before publishing.
- **Footer phone:** the brief's footer has a placeholder mobile number. The site uses the registered-office landline from orgindia.com: +91 33 2283 0663 / 0742.
- **Client logos:** text lists are used. Replace with approved logo artwork.
- **Airports figure:** the brief says 58 airports. The current orgindia.com says 61. The site follows the brief.

## Ownership and access

**Who looks after the site**

| | |
|---|---|
| Maintainer | Priyashi Sarkar |
| Owner of the content | ORG India (Operations Research Guild India Private Limited) |
| Public contact shown on the site | orgindia@orgindia.com, +91 33 2283 0663 / 0742 |
| Where enquiries are sent | The address set as `MAIL_TO` in the server's `.env` |

**Who needs access to what** (ask the maintainer; never share logins in chat, email or Git)

| System | What it is used for |
|---|---|
| GitHub: `priyashixsarkar/org` (private repository) | The code. Pushing to `main` is how changes are saved |
| DigitalOcean | The Droplet (server) that runs the site, reached over SSH, for example with Termius |
| DNS for `pulsefe.org` (Amazon Route 53) | The `orgindia` address that points to the server's IP. Needed only to change the address or the server |
| The sending mailbox (Gmail / Google Workspace) | Sends the enquiry emails. It uses a 16-letter App Password stored only in the server's `.env` |
| Let's Encrypt | The HTTPS certificate. Renews by itself, and no login is needed |

**If something is lost or shared by mistake:** delete the old password, token or key at its provider, create a new one, put it in the server's `.env`, and run `pm2 restart org`. Nothing secret is ever stored in Git.

**If the site is down:** log in to the server, run `pm2 status` and `pm2 logs org`, and see "Troubleshooting" above.

## Licence and ownership

The code, text, pictures and logos in this repository are for ORG India's website. They are not open source and may not be copied or reused without ORG India's permission. The ISO, MRSI and ESOMAR logos belong to those organisations.

## Credits

Built for ORG India with Node.js and Express, with email through Nodemailer, fonts from Google Fonts, and hero and card pictures generated with Google Gemini. Layout and interaction patterns are modelled on tolunacorporate.com. All ORG India names, logos, certifications and text belong to their respective owners.
