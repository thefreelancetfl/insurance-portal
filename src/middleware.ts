import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "bima_portal_super_secure_jwt_secret_key_2026_cloud_free"
);

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  const isPublicEntry = pathname === "/" || pathname === "/login" || pathname === "/signup";
  const isProtectedDashboard = pathname.startsWith("/dashboard");
  const isProtectedAdmin = pathname.startsWith("/admin");
  const isProtectedPending = pathname.startsWith("/pending-approval");

  const token = req.cookies.get("bima_token")?.value;

  // Smart Workspace Routing: If already authenticated and visiting /, /login, or /signup
  // (unless explicitly requesting ?preview=public on /), route directly to their workspace!
  if (isPublicEntry) {
    if (!token) {
      return NextResponse.next();
    }
    if (pathname === "/" && searchParams.get("preview") === "public") {
      return NextResponse.next();
    }
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      const role = payload.role as string;
      const status = payload.status as string;
      const target =
        role === "SUPER_ADMIN"
          ? "/admin"
          : status === "APPROVED"
          ? "/dashboard"
          : "/pending-approval";
      return NextResponse.redirect(new URL(target, req.url));
    } catch {
      return NextResponse.next();
    }
  }

  if (!isProtectedDashboard && !isProtectedAdmin && !isProtectedPending) {
    return NextResponse.next();
  }

  if (!token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const role = payload.role as string;
    const status = payload.status as string;

    // Strict Admin route guard
    if (isProtectedAdmin) {
      if (role !== "SUPER_ADMIN") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    // Strict Agent Dashboard route guard
    if (isProtectedDashboard) {
      if (role === "AGENT" && status !== "APPROVED") {
        return NextResponse.redirect(new URL("/pending-approval", req.url));
      }
    }

    return NextResponse.next();
  } catch {
    const response = NextResponse.redirect(new URL("/login", req.url));
    response.cookies.delete("bima_token");
    return response;
  }
}

export const config = {
  matcher: ["/", "/login", "/signup", "/dashboard/:path*", "/admin/:path*", "/pending-approval/:path*"],
};
