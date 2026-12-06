import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { verifyMobileToken } from "@/lib/mobile-token";

export default auth(async (request) => {
  if (request.auth) return NextResponse.next();

  const header = request.headers.get("authorization");
  const token = header?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  if (token && (await verifyMobileToken(token))) {
    return NextResponse.next();
  }

  const url = new URL("/signin", request.nextUrl.origin);
  url.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(url);
});

export const config = { matcher: ["/app/:path*"] };
