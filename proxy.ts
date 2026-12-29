import { NextRequest, NextResponse } from "next/server";

const AUTH_PAGES = ["/login", "/forgot", "/otp", "/reset"];

// only decides which page to show; the API checks the token on every call
export function proxy(req: NextRequest) {
  const signedIn = req.cookies.has("genb_admin");
  const isAuthPage = AUTH_PAGES.includes(req.nextUrl.pathname);
  if (!signedIn && !isAuthPage) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (signedIn && req.nextUrl.pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/|files/|_next/|favicon.ico|.*\\.(?:png|svg|jpg|webp)$).*)"],
};
