import { apiSuccess, createRequestId } from "@/lib/api";

export const runtime = "nodejs";

// Uptime checks only. No auth, no rate limit, no database access — Cloudflare
// must exclude this path from rate-limit rules so probes never trip them.
export async function GET() {
  return apiSuccess(
    { status: "ok", time: new Date().toISOString() },
    createRequestId(),
  );
}
