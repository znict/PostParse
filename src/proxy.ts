import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export default auth((request) => {
  if (request.auth) return NextResponse.next();

  const url = new URL("/signin", request.nextUrl.origin);
  url.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(url);
});

export const config = { matcher: ["/app/:path*"] };
