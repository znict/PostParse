// Returns the client IP as seen by the first trusted reverse proxy.
//
// Apache (ProxyAddHeaders) and nginx ($proxy_add_x_forwarded_for) both APPEND
// the address of the peer they accepted the connection from. Anything to the
// left of the last entry was supplied by the caller and can be forged, so the
// last entry is the only value this server can trust. Never read the first one.
export function clientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded
      .split(",")
      .map((hop) => hop.trim())
      .filter(Boolean);
    const last = hops[hops.length - 1];
    if (last) return last;
  }

  return headers.get("x-real-ip")?.trim() || "unknown";
}
