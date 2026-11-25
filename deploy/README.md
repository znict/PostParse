# Deploying PostParse on a Namecheap VPS

Target: Ubuntu 22.04/24.04 VPS, Node 24, Nginx reverse proxy, systemd service, Certbot TLS.
The database stays on Neon; only hosting and file storage move to the VPS.

## 1. Server prerequisites

```bash
sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx rsync
corepack enable
corepack prepare pnpm@10.34.9 --activate
```

## 2. Service user and directories

```bash
sudo adduser --system --group --home /srv/postparse postparse
sudo mkdir -p /srv/postparse /var/lib/postparse/uploads /etc/postparse
sudo chown -R postparse:postparse /srv/postparse /var/lib/postparse
sudo chmod 700 /var/lib/postparse/uploads
```

## 3. Environment file

Create `/etc/postparse/postparse.env` from `.env.example`. Required changes from local dev:

- `UPLOAD_DIR=/var/lib/postparse/uploads`
- `APP_URL=https://your-domain.example`
- `AUTH_SECRET`, `CRON_SECRET`, Stripe, Resend, LLM, PostHog and Sentry values as in production.

```bash
sudo install -m 640 -o root -g postparse .env /etc/postparse/postparse.env
```

## 4. Build and release

Run from the repository checkout on the server (or copy a CI build):

```bash
pnpm install --frozen-lockfile
pnpm prisma migrate deploy
pnpm build
sudo systemctl restart postparse
```

The service runs `next start` directly from `/srv/postparse`, so `node_modules` must stay in place. Do not copy only `.next/`.

## 5. systemd

```bash
sudo cp deploy/postparse.service /etc/systemd/system/postparse.service
sudo systemctl daemon-reload
sudo systemctl enable --now postparse
sudo systemctl status postparse
journalctl -u postparse -f
```

The unit binds to `127.0.0.1:3000`, so the app is only reachable through Nginx.

## 6. Nginx and TLS

Replace `postparse.example.com` in `deploy/nginx-postparse.conf` with your domain, then:

```bash
sudo cp deploy/nginx-postparse.conf /etc/nginx/sites-available/postparse
sudo ln -s /etc/nginx/sites-available/postparse /etc/nginx/sites-enabled/postparse
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d postparse.example.com
```

Certbot rewrites the server block to listen on 443 and redirect port 80.

## 7. Deadline reminders

`/api/reminders/cron` needs a bearer secret. Add a root crontab entry (hourly):

```bash
sudo crontab -e
```

```cron
5 * * * * . /etc/postparse/postparse.env && curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" https://postparse.example.com/api/reminders/cron >/dev/null
```

## 8. Backups

Documents live in `/var/lib/postparse/uploads`; back up that directory and the Neon database on a schedule. The uploads directory must never be served by Nginx directly.
