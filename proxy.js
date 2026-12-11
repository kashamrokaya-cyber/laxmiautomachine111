import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function proxy(req) {
  const { pathname, search } = req.nextUrl;

  if (pathname.startsWith("/admin") || pathname.startsWith("/packages")) {
    const token = req.cookies.get("token")?.value;
    const payload = token ? await verifyToken(token) : null;

    if (!payload) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("redirect", `${pathname}${search}`);
      if (pathname.startsWith("/packages")) {
        loginUrl.searchParams.set("error", "login_required");
      }
      return NextResponse.redirect(loginUrl);
    }

    if (pathname.startsWith("/admin") && payload.role !== "admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/packages/:path*"],
};
