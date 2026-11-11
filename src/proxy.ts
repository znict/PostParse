import { NextResponse, type NextRequest } from "next/server";

// A forgeable demo cookie gates the preview only; Phase 3 must replace it with verified Auth.js sessions.
export function proxy(request: NextRequest) {
  if (request.cookies.get("postparse_demo")?.value !== "1") {
    const url = new URL("/signin", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/app/:path*"] };
