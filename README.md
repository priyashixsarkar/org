# ORG India website

## What is this site, and where is it live?

The official website of **ORG India** (Operations Research Guild India Private Limited), a market and social research institution founded in 1962 and re-established in 2004. It presents who ORG India is, the research services it offers, the work it has done, news and insights, careers, and a way to contact the team.

**Live site:** https://orgindia.pulsefe.org
**Code:** https://github.com/priyashixsarkar/org (private repository, branch `main`)

### At a glance

| | |
|---|---|
| What it is | A 10-page website with an enquiry form, a newsletter sign-up and a small form back end |
| Built with | HTML, CSS and plain JavaScript in the browser; Node.js (Express) on the server. No front-end framework, no build step |
| Content from | The *ORG India Website Designer Brief* (11 Dec 2026) and https://orgindia.com |
| Design | Modelled on https://tolunacorporate.com, in ORG India's brand colours |
| Hosted on | A DigitalOcean server (Ubuntu) with nginx, pm2 and a free HTTPS certificate (Let's Encrypt) |
| Needs | Node.js 20.12 or newer |
| Maintainer | Priyashi Sarkar |
| Content owner | ORG India. The code, text, pictures and logos are for ORG India's website and may not be reused without permission. The ISO, MRSI and ESOMAR logos belong to those organisations |

## What can visitors do?

- Learn who ORG India is: its history since 1962, values, approach, leadership team and certifications (ISO 9001:2015, MRSI, ESOMAR).
- Explore the research services: retail, social, consumer and B2B research, the methods used, and the field-to-insight workflow.
- Browse 14 signature projects, filter them by sector and method, and open a short case summary for each.
- Read updates, insights, leadership perspectives and press coverage, and subscribe to the CXO newsletter.
- See open positions and apply.
- Send an enquiry from the home page or the contact page. It is emailed to the ORG India team.
- Search the whole site from the magnifier in the header.

### Pages

| Page | File | What is on it |
|---|---|---|
| Home | `index.html` | Three-frame photo hero with a "What's new" panel, intro band, leadership cards, the animated Solutions circle and four flip cards, comparison of research approaches, reach map (51 field locations), testimonials and trust logos, signature projects, resources, enquiry form |
| About | `about.html` | Who we are, journey timeline (6 milestones), vision and values, approach, team (18 profiles with pop-ups), certifications with logos |
| Services | `services.html` | Four service lines, 14 research methods, five-step workflow, technology, quality and the ReVIEW shelf-measurement product |
| Our Work | `work.html` | Impact numbers, spotlight carousel, filterable project gallery, seven sectors, clients |
| Case summary | `case.html?id=...` | One project in detail |
| Events & Media | `events-media.html` | Featured story, insights, leadership perspectives, press, CXO newsletter sign-up |
| Updates | `updates.html` | All updates, filtered by year and sector |
| Update | `update.html?id=...` | One update in full |
| Careers | `careers.html` | Why join, open positions; Apply Now opens the contact page with that role selected |
| Contact | `contact.html` | Enquiry form, registered office, phone, email, branches |

Every page shares the same header (utility bar, logo, four mega-menus, search, Contact button) and footer, both built by `assets/js/main.js`.

### Features

- **Mega-menus** with descriptions and a promo box, for mouse, touch and keyboard.
- **Site search** pop-up that finds pages, services, projects, updates and board members.
- **Home hero** that changes every 7.5 seconds, with dots and a pause button.
- **Solutions circle** that rotates, and four **flip cards** (hover on desktop, tap on touch screens).
- **Counters**, **carousels** and **filters** (project gallery by sector and method; updates by year and sector).
- **Whole-card links:** a card with one link opens it when clicked anywhere on the card.
- **Motion:** content fades in while scrolling, cards lift on hover, a thin progress bar shows scroll position. Switched off for visitors who ask for reduced motion.
- **Accessibility and print:** a "skip to content" link, labelled controls, keyboard-friendly menus and pop-ups, alt text on all images, and print styles.
- **Design:** blue `#000297` for boxes and buttons, green `#48AE88` for dividers, orange `#F5741E` only for highlighted text. Fonts are Figtree (headings) and Raleway (body) from Google Fonts. Hero and card pictures were generated with Gemini without logos or text.

## How is it built?

### How it works

```
Visitor's browser
   |  asks for a page, e.g. https://orgindia.pulsefe.org/about
   v
nginx (public front door, adds HTTPS)
   v
Node.js + Express  (server.js, kept running by pm2)
   |-- serves the HTML pages and the assets/ folder
   |-- POST /api/enquiry     <- home and contact forms
   |-- POST /api/newsletter  <- newsletter sign-up
   |      each submission is saved to data/submissions.jsonl,
   |      emailed to MAIL_TO, and optionally sent to FORM_ENDPOINT
   `-- GET  /api/health      <- "is the server up?" check
```

- The pages are plain `.html` files holding the fixed headings and paragraphs.
- `assets/js/data.js` holds the changeable content (projects, updates, team, roles, contact details). `assets/js/main.js` reads it and fills the pages.
- The server hands out only the pages and `assets/`. It never serves `server.js`, `package.json`, `.env`, `data/` or `.git`.

### Folder structure

```
org/
├── index.html, about.html, services.html, work.html, case.html,
│   events-media.html, updates.html, update.html, careers.html, contact.html
├── assets/
│   ├── css/styles.css        all styling (24 numbered sections)
│   ├── js/data.js            the content: projects, updates, team, roles, contact details
│   ├── js/main.js            header, footer, menus, search, slider, filters, forms, animation
│   └── img/                  pictures, logos, team portraits, world map
├── server.js                 Node.js (Express) server and form API
├── package.json              scripts and the two dependencies (express, nodemailer)
├── scripts/
│   ├── check.js              checks the site for mistakes   (npm test)
│   ├── check-mail.js         tests the email login          (npm run mail:test)
│   ├── generate_images.py    optional Gemini picture maker
│   └── style-refs/           sample pictures that set the style for generate_images.py
├── deploy/droplet-setup.sh   one-time setup of a DigitalOcean server
├── DEPLOY.md                 step-by-step publishing guide
├── .vscode/                  VS Code task to start the site
└── data/                     created at run time: saved enquiries (not in Git)
```

Every code file starts with a map of its sections, and each section has a comment saying what it does and how to change it.

## How do I change the text, pictures or colours?

### Editing the content

| I want to change... | Edit |
|---|---|
| Contact details, projects, updates, blogs, team, open positions, timeline, clients | `assets/js/data.js` (text only, no code) |
| Headings and fixed paragraphs of a page | that page's `.html` file (a "PAGE GUIDE" comment at the top of `<body>` lists its sections) |
| Menu items and the boxes inside the menus | `MENUS` in `assets/js/main.js`, section 3 |
| Brand colours, fonts, page width | `assets/css/styles.css`, section 1 (variables at the top) |
| Which colour is used for boxes, dividers, highlights | `assets/css/styles.css`, section 23 "Colour roles" (end of file) |
| The look of one part (header, hero, cards, footer ...) | its numbered section in `assets/css/styles.css` (map at the top) |
| Slider speed, card animation, form behaviour | `assets/js/main.js` (sections 5, 7 and 9) |
| A picture | replace the file in `assets/img/`, keeping the same name |
| Form rules, spam limit, where enquiries go | `server.js` and `.env` |

To make new pictures, `scripts/generate_images.py` uses the Gemini image model (needs `GEMINI_API_KEY` in `.env` and billing on the key's Google project). Preview with `python scripts/generate_images.py --dry-run`, generate with `python scripts/generate_images.py`. Every prompt forbids logos, text and watermarks, and each result is checked and redone if it shows one. Results go to `generated_images/` (not in Git); copy the ones you want into `assets/img/`.

## How do I run it on my computer?

You need [Node.js](https://nodejs.org) 20.12 or newer.

```powershell
npm install
npm start
```

Open http://localhost:3000. If the port is busy: `$env:PORT=3001; npm start`. `npm run dev` restarts the server when `server.js` changes. If PowerShell blocks `npm`, use `npm.cmd`.

## What settings does it need?

### Settings (.env)

Settings live in a plain text file called `.env` in the project folder, one `NAME=value` per line. It is never uploaded to Git and the browser cannot read it. Real environment variables take priority. The file is read only at start-up, so restart after changing it.

| Setting | What it does | Default |
|---|---|---|
| `PORT` | Port the site runs on | `3000` |
| `HOST` | `127.0.0.1` = this computer only; `0.0.0.0` = reachable from outside | `127.0.0.1` |
| `TRUST_PROXY` | Number of proxies (nginx) in front. Set `1` when published so the spam limit counts each visitor separately | none |
| `NODE_ENV` | Set `production` on the server | none |
| `MAIL_TO` | Who receives enquiry emails (several: separate with commas) | `orgindia@orgindia.com` |
| `MAIL_FROM` | Sender shown on the emails (usually leave empty) | the mail account |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | The mail account used to send them. Empty `SMTP_HOST` switches email off | off |
| `ADMIN_TOKEN` | A long random text that unlocks `GET /api/submissions` | off |
| `FORM_ENDPOINT`, `FORM_API_KEY` | Also forward every submission to this URL (CRM, Zapier) | off |
| `GEMINI_API_KEY` | Used only by the optional picture tool | none |

Gmail or Google Workspace: `smtp.gmail.com`, port `465`, and a 16-letter **App Password** (not the normal password).

## How do enquiries and email work?

### Forms, email and the API

1. The browser checks the form (name, valid email, message) and sends it to the server.
2. The server checks it again, ignores bots (a hidden field) and allows at most **6 submissions per 10 minutes per visitor**.
3. It saves the submission to `data/submissions.jsonl`, emails it to `MAIL_TO` (replying goes to the visitor), and forwards it to `FORM_ENDPOINT` if set.
4. The visitor sees a thank-you message. If the server cannot be reached, the form opens the visitor's own email app instead.

If the mail server is down the enquiry is still saved and the problem is written to the log. On some hosts the disk is wiped on update, so the email is the permanent record.

| Endpoint | Purpose |
|---|---|
| `POST /api/enquiry` | Enquiry form |
| `POST /api/newsletter` | Newsletter sign-up |
| `GET /api/health` | Returns `{"ok":true}` when the server is up |
| `GET /api/submissions` | Lists saved submissions. Works only when `ADMIN_TOKEN` is set, sent as `Authorization: Bearer <token>` |

## Is it safe?

### Security

- Only the pages and `assets/` are public. `server.js`, `.env`, `data/` and `.git` return 404.
- Secrets live only in `.env`, never in the code, the pages or Git.
- Security headers are sent on every response, and the server hides that it runs Express.
- Form input is size-limited, cleaned and rate-limited. The admin token is compared in constant time.
- The live site is HTTPS only, and the server firewall allows just SSH and web traffic.
- Never paste passwords, API keys or the contents of `.env` into chat, tickets or screenshots. If a secret is shared, delete it at its provider and create a new one.

## How do I check it for mistakes?

### Checks and tests

| Command | What it does |
|---|---|
| `npm test` | Checks every page and `data.js`: duplicate ids, missing titles or alt text, unlabelled form fields, links to missing files, broken `#anchors`, unknown sectors or methods, missing team photos or icons |
| `npm run mail:test` | Logs in to the mail account from `.env` and reports whether it works |
| `npm run mail:test -- --send` | Same, and sends one test email to `MAIL_TO` |

Run `npm test` before every update.

## How do I publish and update it?

### Publishing the site

The live site runs on a **DigitalOcean Droplet** (small Ubuntu server) at https://orgindia.pulsefe.org. Installed on it: Node.js, **pm2** (keeps the site running, restarts it after a reboot), **nginx** (receives visitors), **certbot** (free HTTPS certificate, renews itself) and the **ufw** firewall. The site runs as a normal user called `org`, not `root`.

Set up a new server either way:
- **Automatic:** on a fresh Ubuntu Droplet, as `root`, run `deploy/droplet-setup.sh <domain> <your-email>`.
- **By hand with an SSH program such as Termius:** follow [DEPLOY.md](DEPLOY.md).

Then put these settings in the server's `.env` and restart:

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

The domain's DNS **A record** must point to the server's IP address first. After publishing, run `npm run mail:test -- --send` on the server and submit the form once, because some hosts block outgoing email ports. Other hosts that run Node.js also work (DigitalOcean App Platform, Render and similar): use `npm start` with `HOST=0.0.0.0`.

### Updating the live site

1. Change the code on your computer and test it (`npm test`, `npm start`).
2. Save it to GitHub:

```powershell
git add -A
git commit -m "what you changed"
git push
```

3. On the server, as `root`:

```bash
su - org -c "cd ~/org && git pull && npm ci --omit=dev && pm2 restart org"
```

`git pull` asks for the GitHub username and a personal access token (read-only access to this repository is enough).

## What do I do when it breaks?

### Troubleshooting

| Problem | What to do |
|---|---|
| `Port 3000 is busy` | An older copy is still running. Stop it, or use another port: `$env:PORT=3001; npm start` |
| Works locally but not from outside | Check `HOST`, the firewall and the DNS record |
| Thank-you shows but no email arrives | Run `npm run mail:test`, check spam, and read the log for `Email notification failed` |
| `Username and Password not accepted` (Gmail) | Gmail needs a 16-letter **App Password**: https://myaccount.google.com/apppasswords (2-Step Verification must be on) |
| Email login times out | The host may block outgoing email ports. Ask the host to unblock them or use a mail service that works over HTTPS |
| Page looks old after an update | Press `Ctrl+F5` |
| `.env` changes have no effect | Restart: `pm2 restart org` on the server, or `Ctrl+C` then `npm start` locally |
| An editor shows an old `.env` and saving breaks the settings | Close the tab without saving, reopen the file, never choose "Overwrite" |
| Site is down | On the server: `pm2 status`, `pm2 logs org`, `curl http://127.0.0.1:3000/api/health` |

## What is still unconfirmed?

### Content that needs ORG India sign-off

- **Sector count:** the brief's hero says 6 (draft) but the directory lists 7. The site shows **7**.
- **Projects:** the brief says 14 supplied projects but details only some. The rest come from orgindia.com. Sector and method tags and the "research question" lines are editorial and should be verified.
- **Updates:** "Expands Digital Transformation Initiatives" and "Launches Sustainability Program for Airports" are sample headlines. Their body copy is placeholder (`sample: true` in `data.js`).
- **Team:** names and credentials come from orgindia.com. **Abhik Gupta** appears in the brief but not on the live site, so his profile is pending.
- **Featured story (Livemint, Sept 2026)** is marked "illustrative attribution" in the brief. The Rajya Sabha TV clip is not embedded; confirm clip usage first.
- **Testimonials:** only the HelpAge India quote is shown until real quotes exist.
- **Open positions** are design samples. Confirm vacancies before publishing.
- **Footer phone:** the site uses the registered-office landline from orgindia.com (+91 33 2283 0663 / 0742), not the brief's placeholder mobile number.
- **Client logos:** text lists are used. Replace with approved logo artwork.
- **Airports figure:** the brief says 58 airports, the current orgindia.com says 61. The site follows the brief.
