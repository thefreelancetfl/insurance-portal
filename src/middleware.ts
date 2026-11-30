import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "bima_portal_super_secure_jwt_secret_key_2026_cloud_free"
);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isProtectedDashboard = pathname.startsWith("/dashboard");
  const isProtectedAdmin = pathname.startsWith("/admin");
  const isProtectedPending = pathname.startsWith("/pending-approval");

  if (!isProtectedDashboard && !isProtectedAdmin && !isProtectedPending) {
    return NextResponse.next();
  }

  const token = req.cookies.get("bima_token")?.value;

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
  matcher: ["/dashboard/:path*", "/admin/:path*", "/pending-approval/:path*"],
};
