#!/usr/bin/env bash
# ════════════════════════════════════════════════════════════════════════════
# ORG India website: one-time setup for a fresh DigitalOcean Droplet (Ubuntu 22.04 / 24.04)
#
# Run it ON THE DROPLET, as root:
#     curl -fsSL https://raw.githubusercontent.com/priyashixsarkar/org/main/deploy/droplet-setup.sh -o setup.sh
#     sudo bash setup.sh  your.domain.name  you@example.com
#         1st value = the website address (the DNS A record must already point to this Droplet)
#         2nd value = your email, used only by Let's Encrypt for certificate expiry notices
#
# What it does: installs Node 20, nginx, pm2 and certbot; downloads the site from GitHub into /var/www/org;
# runs it as a normal user ("org") that restarts by itself; puts nginx in front; turns on HTTPS; switches the firewall on.
# Safe to run again: it updates the code and keeps your .env.
# After it finishes, fill in /var/www/org/.env (mail settings) and run:  sudo -u org pm2 restart org
# ════════════════════════════════════════════════════════════════════════════
set -euo pipefail

DOMAIN="${1:-}"; EMAIL="${2:-}"
if [ -z "$DOMAIN" ] || [ -z "$EMAIL" ]; then echo "Usage: sudo bash setup.sh <domain> <your-email>"; exit 1; fi
if [ "$(id -u)" -ne 0 ]; then echo "Run this as root (use sudo)."; exit 1; fi

REPO="https://github.com/priyashixsarkar/org.git"
APP_DIR="/var/www/org"
APP_USER="org"

echo "==> 1/7 System packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y nginx git curl ca-certificates ufw certbot python3-certbot-nginx

echo "==> 2/7 Node.js 20"
NODE_MAJOR=0
if command -v node >/dev/null 2>&1; then NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"; fi
if [ "$NODE_MAJOR" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
node -v
npm -v
command -v pm2 >/dev/null 2>&1 || npm install -g pm2

echo "==> 3/7 App user and code"
id "$APP_USER" >/dev/null 2>&1 || useradd --system --create-home --shell /bin/bash "$APP_USER"
mkdir -p /var/www
if [ -d "$APP_DIR/.git" ]; then
  git config --global --add safe.directory "$APP_DIR"
  git -C "$APP_DIR" fetch --all --quiet
  git -C "$APP_DIR" reset --hard origin/main
else
  git clone "$REPO" "$APP_DIR"
fi
chown -R "$APP_USER":"$APP_USER" "$APP_DIR"
sudo -u "$APP_USER" bash -c "cd '$APP_DIR' && npm ci --omit=dev"

echo "==> 4/7 Settings file (.env)"
if [ ! -f "$APP_DIR/.env" ]; then
  cat > "$APP_DIR/.env" <<ENVEOF
# ORG India website settings. Never commit or share this file.
PORT=3000
HOST=127.0.0.1
TRUST_PROXY=1
NODE_ENV=production

# Who receives the enquiries (several: separate with commas)
MAIL_TO=

# The mail account the website logs in to, to send those emails
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=
SMTP_PASS=
ENVEOF
  chown "$APP_USER":"$APP_USER" "$APP_DIR/.env"
  chmod 600 "$APP_DIR/.env"
  echo "    Created $APP_DIR/.env. Fill in MAIL_TO and the SMTP_ lines (nano $APP_DIR/.env) then: sudo -u $APP_USER pm2 restart org"
else
  echo "    Kept your existing $APP_DIR/.env"
fi

echo "==> 5/7 Start the site and keep it running"
sudo -u "$APP_USER" bash -c "cd '$APP_DIR' && (pm2 describe org >/dev/null 2>&1 && pm2 restart org --update-env || pm2 start server.js --name org) && pm2 save"
env PATH="$PATH:/usr/bin" pm2 startup systemd -u "$APP_USER" --hp "/home/$APP_USER" >/dev/null
sleep 2
curl -fsS http://127.0.0.1:3000/api/health && echo "    (site answers locally)"

echo "==> 6/7 nginx (the public front door)"
cat > /etc/nginx/sites-available/org <<NGINXEOF
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;
    client_max_body_size 2m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
NGINXEOF
ln -sf /etc/nginx/sites-available/org /etc/nginx/sites-enabled/org
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl enable --now nginx
systemctl reload nginx

echo "==> 7/7 Firewall and HTTPS"
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable
if certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "$EMAIL" --redirect; then
  echo "    HTTPS is on: https://$DOMAIN"
else
  echo "    HTTPS was NOT set up. Usually the DNS record for $DOMAIN does not point to this server yet."
  echo "    When it does, run:  sudo certbot --nginx -d $DOMAIN -m $EMAIL --agree-tos --redirect"
fi

echo
echo "Done. The site is at http://$DOMAIN (https once the certificate is issued)."
echo "Next: fill in $APP_DIR/.env, then  sudo -u $APP_USER pm2 restart org"
echo "Test email:  cd $APP_DIR && sudo -u $APP_USER npm run mail:test -- --send"
echo "Update later:  sudo bash setup.sh $DOMAIN $EMAIL   (pulls the newest code from GitHub)"
