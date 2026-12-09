#!/usr/bin/env bash
set -euo pipefail

# Restrict public HTTPS to Cloudflare's edge so nobody can reach the origin
# directly and spoof CF-Connecting-IP. The ranges mirror deploy/apache.conf;
# refresh both from https://www.cloudflare.com/ips/ when Cloudflare changes them.
#
# Run on the VPS after Apache + mod_remoteip are live:
#   sudo ./deploy/cloudflare-ufw.sh
#
# This script only touches port 443. SSH (22) is left alone. The broad 443
# allow rule is removed LAST, after every Cloudflare range is allowed, so the
# site stays reachable throughout.

if [[ ${EUID:-0} -ne 0 ]]; then
  echo "Run with sudo." >&2
  exit 1
fi

RANGES=(
  173.245.48.0/20
  103.21.244.0/22
  103.22.200.0/22
  103.31.4.0/22
  141.101.64.0/18
  108.162.192.0/18
  190.93.240.0/20
  188.114.96.0/20
  197.234.240.0/22
  198.41.128.0/17
  162.158.0.0/15
  104.16.0.0/13
  104.24.0.0/14
  172.64.0.0/13
  131.0.72.0/22
  2400:cb00::/32
  2606:4700::/32
  2803:f800::/32
  2405:b500::/32
  2405:8100::/32
  2a06:98c0::/29
  2c0f:f248::/32
)

echo "Allowing 443/tcp from Cloudflare ranges..."
for range in "${RANGES[@]}"; do
  ufw allow proto tcp from "${range}" to any port 443 comment 'Cloudflare' >/dev/null
done

echo "Removing broad 443/tcp allow rules (site stays reachable via Cloudflare)..."
ufw delete allow 443/tcp >/dev/null 2>&1 || true
ufw delete allow proto tcp from any to any port 443 >/dev/null 2>&1 || true

ufw reload
echo
ufw status numbered
echo
echo "Now verify:"
echo "  1. https://<domain> loads through Cloudflare"
echo "  2. sudo tail -n 20 /var/log/apache2/postparse-access.log shows VISITOR IPs,"
echo "     not Cloudflare edge IPs"
echo "  3. A direct request to the origin IP over 443 times out from off-VPS"
