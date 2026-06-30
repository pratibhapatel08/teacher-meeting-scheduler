import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getRoleFromToken, isTokenExpired } from "./lib/auth/jwt";

const PROTECTED_PATHS = [
  "/dashboard",
  "/meetings",
  "/candidates",
  "/attendance",
  "/reports",
  "/notifications",
];
const PUBLIC_AUTH_PATHS = ["/login"];
const TEACHER_ONLY_PATHS = ["/meetings", "/candidates", "/reports"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("tms_token")?.value;

  const isProtected = PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
  const isPublicAuth = PUBLIC_AUTH_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
  const isTeacherOnly = TEACHER_ONLY_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );

  if (token && isTokenExpired(token)) {
    const response = NextResponse.redirect(new URL("/login?reason=expired", request.url));
    response.cookies.delete("tms_token");
    return response;
  }

  if (isProtected && !token) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("returnUrl", pathname);
    return NextResponse.redirect(url);
  }

  if (isTeacherOnly && token) {
    const role = getRoleFromToken(token);
    if (role && role !== "Teacher") {
      const url = request.nextUrl.clone();
      url.pathname = "/unauthorized";
      return NextResponse.redirect(url);
    }
  }

  if (isPublicAuth && token) {
    const returnUrl = request.nextUrl.searchParams.get("returnUrl");
    const url = request.nextUrl.clone();
    url.pathname = returnUrl?.startsWith("/") ? returnUrl : "/dashboard";
    url.searchParams.delete("returnUrl");
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/meetings/:path*",
    "/candidates/:path*",
    "/attendance/:path*",
    "/reports/:path*",
    "/notifications/:path*",
    "/login",
    "/unauthorized",
  ],
};
