import crypto from "crypto";
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { attachSessionCookie } from "@/lib/auth";

export const OAUTH_STATE_COOKIE = "oauth_state";

/** Resolve the application base URL from the incoming request origin (with NEXTAUTH_URL fallback). */
export function getBaseUrl(req) {
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  if (forwardedHost) {
    const forwardedProto =
      req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
      (forwardedHost.startsWith("localhost") || forwardedHost.startsWith("127.0.0.1")
        ? "http"
        : "https");
    return `${forwardedProto}://${forwardedHost}`;
  }

  if (req.nextUrl?.origin && req.nextUrl.origin !== "null") {
    return req.nextUrl.origin;
  }

  const envUrl = process.env.NEXTAUTH_URL?.trim();
  if (envUrl) return envUrl.replace(/\/$/, "");
  return "";
}

/** Create a redirect response to an OAuth provider and store a CSRF state cookie. */
export function startOAuthRedirect(authUrl) {
  const state = crypto.randomBytes(24).toString("hex");
  const url = new URL(authUrl);
  url.searchParams.set("state", state);

  const response = NextResponse.redirect(url.toString());
  response.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 10,
    path: "/",
  });
  return response;
}

/** Redirect back to /login with an error code and clear any leftover OAuth state cookie. */
export function oauthErrorRedirect(req, errorCode) {
  const url = new URL(`/login?error=${encodeURIComponent(errorCode)}`, getBaseUrl(req));
  const response = NextResponse.redirect(url);
  response.cookies.set(OAUTH_STATE_COOKIE, "", { maxAge: 0, path: "/" });
  return response;
}

/** Validate the OAuth callback state parameter against the stored CSRF state cookie. */
export function verifyOAuthState(req) {
  const stateParam = req.nextUrl.searchParams.get("state");
  const stateCookie = req.cookies.get(OAUTH_STATE_COOKIE)?.value;
  if (!stateParam || !stateCookie) return false;
  if (stateParam.length !== stateCookie.length) return false;
  return crypto.timingSafeEqual(Buffer.from(stateParam), Buffer.from(stateCookie));
}

/** Find or create an OAuth user, issue a session cookie, and redirect to the right page. */
export async function completeOAuthLogin(req, { provider, providerId, email, name, avatar }) {
  if (!email) {
    return oauthErrorRedirect(req, "oauth_no_email");
  }

  await dbConnect();
  const normalizedEmail = email.trim().toLowerCase();

  let user = await User.findOne({
    $or: [{ email: normalizedEmail }, { provider, providerId }],
  });

  if (user) {
    if (user.isBlocked) {
      return oauthErrorRedirect(req, "account_blocked");
    }
    let changed = false;
    if (!user.providerId) {
      user.providerId = providerId;
      changed = true;
    }
    if (!user.avatar && avatar) {
      user.avatar = avatar;
      changed = true;
    }
    if (changed) await user.save();
  } else {
    const userCount = await User.countDocuments();
    const role = userCount === 0 ? "admin" : "user";
    user = await User.create({
      name: name?.trim() || normalizedEmail.split("@")[0],
      email: normalizedEmail,
      password: "",
      avatar: avatar || "",
      provider,
      providerId,
      role,
    });
  }

  const target = user.role === "admin" ? "/admin" : "/";
  const response = NextResponse.redirect(new URL(target, getBaseUrl(req)));
  response.cookies.set(OAUTH_STATE_COOKIE, "", { maxAge: 0, path: "/" });
  return await attachSessionCookie(response, user);
}
