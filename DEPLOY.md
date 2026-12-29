# Putting the ORG India website live on DigitalOcean

The site is a small Node.js app (`npm start`). The easiest way to host it is **DigitalOcean App Platform**: it takes the code from GitHub, installs it, runs it, gives it a web address with HTTPS, and redeploys every time you push to GitHub. You do not manage a server.

(The other option is a Droplet, a server you look after yourself. See "Droplet instead" at the bottom. App Platform is recommended.)

## Before you start

- A DigitalOcean account with a payment method (https://cloud.digitalocean.com).
- The code on GitHub: https://github.com/priyashixsarkar/org (branch `main`). Already there.
- Your mail settings from `.env` (the `SMTP_` lines). **`.env` is never uploaded**: you type these values into DigitalOcean instead (step 3).
- Optional: a domain name (for example `orgindia.in`) if you want your own address. Without one you get a free `something.ondigitalocean.app` address.

## 1. Create the app

1. DigitalOcean control panel → **Create** → **App Platform**.
2. Choose **GitHub**, allow DigitalOcean to read your repositories, pick `priyashixsarkar/org`, branch `main`.
3. Leave **Autodeploy** ticked (every push to `main` goes live by itself).
4. DigitalOcean detects Node.js. Keep the type as **Web Service**. If it asks:
   - Build command: leave empty (it runs `npm install` itself)
   - **Run command: `npm start`**
   - HTTP port: leave the default (the site reads the port DigitalOcean gives it)
5. Choose the smallest plan to begin with (the cheapest "Basic" size is enough for this site; check the price shown on screen). Region: **Bangalore** if listed, otherwise the nearest.

## 2. Health check

In the web service settings → **Health Checks** → HTTP path: `/api/health`.

## 3. Environment variables

Web service → **Settings** → **App-Level Environment Variables** (or "Environment Variables"). Add these. Tick **Encrypt** for the secrets.

| Name | Value | Secret? |
|---|---|---|
| `HOST` | `0.0.0.0` | no (**required**: without it the site is unreachable) |
| `TRUST_PROXY` | `1` | no (so the spam limit counts each visitor separately) |
| `NODE_ENV` | `production` | no |
| `MAIL_TO` | the address that should receive enquiries (several: separate with commas) | no |
| `SMTP_HOST` | for example `smtp.gmail.com` | no |
| `SMTP_PORT` | for example `465` | no |
| `SMTP_USER` | the mailbox the site logs in to | no |
| `SMTP_PASS` | its App Password (16 letters, no spaces) | **yes** |
| `ADMIN_TOKEN` | optional: a long random text, only if you want the `/api/submissions` list | **yes** |

Do not set `PORT`: DigitalOcean sets it. Do not add `GEMINI_API_KEY`: the website does not use it (only the picture script on your own computer does).

Press **Save**. The app builds and deploys (a few minutes). When it says **Live**, open the address shown at the top.

## 4. Test email on the live site (important)

DigitalOcean restricts outgoing email ports on many of its services (see the note below). So test it as soon as the app is live:

1. Open the live site, fill in the form at the bottom of the home page and press **Submit**.
2. Check the inbox (and spam) of the `MAIL_TO` address.
3. If nothing arrives, open the app → **Runtime Logs**. A line starting `Email notification failed` gives the reason. A timeout or "connection refused" means the port is blocked.

You can also run the check from the app's **Console** tab: `npm run mail:test -- --send`.

**If the port is blocked:** the enquiry is still saved, but no email is sent. The fix is to send through a mail service that works over HTTPS or on port 2525 (for example SendGrid, Mailgun, Postmark or Resend). Tell Claude Code which one and it will add it to `server.js`.

## 5. Your own domain and HTTPS

App → **Settings** → **Domains** → **Add Domain**. DigitalOcean shows the DNS records to create at the place where you bought the domain (usually a `CNAME` for `www`, and either DigitalOcean nameservers or an `ALIAS`/`A` record for the bare domain). HTTPS is added automatically once the DNS has updated (minutes to a few hours).

After that, put the real address into your content: the site uses `SITE_URL` only in `.env` for local tooling, so nothing on the pages needs changing.

## 6. Updating the live site

Change the code, then:

```
git add -A
git commit -m "what you changed"
git push
```

App Platform notices the push and redeploys by itself. To roll back, open the app → **Activity** → pick an earlier deployment → **Rollback**.

## Things to know

- **Saved enquiries do not survive a redeploy.** The site writes each enquiry to `data/submissions.jsonl`, but App Platform's disk is wiped on every deploy. The **email** is the permanent record, so make sure email works (step 4). If you also want a stored copy, connect `FORM_ENDPOINT` to a form service or a database later.
- **One copy only.** Keep the instance count at 1 (the spam limit and the saved list are kept in memory).
- **Secrets.** Never commit `.env`. If a password or key was pasted into chat or any public place, delete it and create a new one before going live.
- **Contact address shown on the pages** comes from `assets/js/data.js` and the pages, not from `MAIL_TO`.

## Droplet instead (server you manage yourself)

Only choose this if you want full control. Outbound email ports (25, 465, 587) are blocked on Droplets by default, so you would need to send email through a provider that uses HTTPS or port 2525, or ask DigitalOcean support to unblock them.

1. Create a Droplet: Ubuntu LTS, the smallest size, Bangalore region, add your SSH key.
2. Log in, then install Node 20+, git and nginx: `apt update && apt install -y nginx git` and Node from NodeSource.
3. `git clone https://github.com/priyashixsarkar/org.git /var/www/org && cd /var/www/org && npm ci --omit=dev`
4. Create `/var/www/org/.env` with the same values as the table above (use `HOST=127.0.0.1`, `PORT=3000`, `TRUST_PROXY=1`).
5. Keep it running: `npm i -g pm2 && pm2 start server.js --name org && pm2 save && pm2 startup`.
6. nginx: proxy `http://127.0.0.1:3000` for your domain, then `apt install -y certbot python3-certbot-nginx && certbot --nginx -d yourdomain` for HTTPS.
7. To update: `cd /var/www/org && git pull && npm ci --omit=dev && pm2 restart org`.
