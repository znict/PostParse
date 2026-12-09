# Deploying PostParse on a Namecheap VPS

Target: Ubuntu 22.04/24.04 VPS, Node 24, Apache reverse proxy, systemd service, Certbot TLS.
The database stays on Neon; only hosting and file storage live on the VPS.
Cloudflare proxies the domain (DNS + TLS at the edge) and Apache restores real visitor IPs.

`deploy/nginx-postparse.conf` is a legacy artifact from the first scaffold — the VPS runs
Apache, as described below. Do not install Nginx on this box.

## 1. Server prerequisites

```bash
sudo apt update && sudo apt install -y apache2 certbot python3-certbot-apache rsync
sudo a2enmod proxy proxy_http headers deflate ssl rewrite remoteip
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
- `AUTH_URL=https://your-domain.example` and `AUTH_TRUST_HOST=true` (Auth.js behind the proxy)
- `AUTH_SECRET`, `CRON_SECRET`, Stripe, Resend, RevenueCat, LLM, PostHog and Sentry values as in production.

```bash
sudo install -m 640 -o root -g postparse .env /etc/postparse/postparse.env
```

## 4. Build and release

Run from the repository checkout on the server:

```bash
git pull
pnpm install --frozen-lockfile
pnpm prisma migrate deploy
pnpm build
sudo systemctl restart postparse
```

The restart is not optional: a build without a restart keeps serving the old chunk
hashes from memory, which is how the site "loses" its CSS. The service runs the
Next.js server from `/srv/postparse`, so `node_modules` must stay in place.

## 5. systemd

```bash
sudo cp deploy/postparse.service /etc/systemd/system/postparse.service
sudo systemctl daemon-reload
sudo systemctl enable --now postparse
sudo systemctl status postparse
journalctl -u postparse -f
```

The unit binds to `127.0.0.1:3000`, so the app is only reachable through Apache.

## 6. Apache and TLS

Issue the certificate first, then install the vhost (the certificate paths in
`deploy/apache.conf` must exist before Apache reloads):

```bash
sudo certbot --apache -d your-domain.example
sudo cp deploy/apache.conf /etc/apache2/sites-available/postparse.conf
sudo sed -i 's/postparse\.thedominion\.life/your-domain.example/g' /etc/apache2/sites-available/postparse.conf
sudo a2ensite postparse
sudo rm -f /etc/apache2/sites-enabled/default   # keep 000-default off if it grabs :80
sudo apache2ctl configtest && sudo systemctl reload apache2
```

`apache.conf` carries the 5-minute facts: 15 MB body limit, gzip, HTTP→HTTPS redirect,
`X-Real-IP` from the verified `REMOTE_ADDR`, and the mod_remoteip block described below.
Logs land in `/var/log/apache2/postparse-access.log` and `postparse-error.log`.

## 7. Cloudflare (real visitor IPs)

Cloudflare proxies the domain, so every TCP peer Apache sees is a Cloudflare edge
address. Rate limits key on the visitor IP, so we restore it with mod_remoteip.

1. **Apache side (in `deploy/apache.conf`).** `RemoteIPHeader CF-Connecting-IP` plus
   `RemoteIPTrustedProxy` for every Cloudflare range. Apache only honors the header
   when the TCP peer is one of those ranges, so a direct origin hit cannot spoof it.
   Refresh the list from https://www.cloudflare.com/ips/ and keep it identical in
   `deploy/cloudflare-ufw.sh`.

2. **Firewall side.** Close port 443 to everyone except Cloudflare, so nobody can
   bypass the edge and hand Apache a forged `CF-Connecting-IP`:

   ```bash
   sudo ./deploy/cloudflare-ufw.sh
   ```

   The script only touches 443; SSH stays as-is. It adds every Cloudflare range first,
   then removes the broad 443 allow, so the site never drops during the change.

3. **Cloudflare dashboard.**

   - Cache rule: **bypass cache for `URL path matches /api/*`**. A cached authenticated
     API response is a data leak. Also bypass `/_next/` HTML if you see stale shells.
   - WAF/rate limiting: **exclude `/api/health`** from any rate-limit rule. Uptime checks
     hit it constantly and must never trip a limiter. The route itself has no auth, no DB
     access and no rate limit by design.
   - SSL mode: **Full (strict)** — the origin certificate is a valid Let's Encrypt cert.

4. **Verify (run after deploy, from the VPS).**

   ```bash
   # Apache log should show visitor IPs, not 172.6x/104.1x Cloudflare edge IPs
   sudo tail -n 20 -f /var/log/apache2/postparse-access.log

   # Compare: request through Cloudflare vs direct-to-origin
   curl -s -o /dev/null -w '%{http_code}\n' https://your-domain.example/api/health
   curl -s --max-time 5 -o /dev/null -w '%{http_code}\n' https://<origin-ip>/api/health --resolve your-domain.example:443:<origin-ip>
   ```

   The first request must appear in the log with your own public IP; the second should
   time out (ufw drops it). If the log shows Cloudflare ranges instead, mod_remoteip is
   not loaded — check `sudo apache2ctl -M | grep remoteip`.

## 8. Deadline reminders

`/api/reminders/cron` needs a bearer secret. Add a crontab entry (2 AM America/New_York):

```bash
sudo crontab -e
```

```cron
0 2 * * * . /etc/postparse/postparse.env && curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" https://your-domain.example/api/reminders/cron >/dev/null
```

## 9. Backups

Documents live in `/var/lib/postparse/uploads`; back up that directory and rely on Neon
point-in-time restore for the database. The uploads directory must never be served
directly by Apache — originals only leave the server through `GET /api/documents/[id]`.
Account deletion must purge backups within 30 days, so keep backup retention at or
under 30 days.
