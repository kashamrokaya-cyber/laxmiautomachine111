import {
  completeOAuthLogin,
  getBaseUrl,
  oauthErrorRedirect,
  verifyOAuthState,
} from "@/lib/oauth";

export async function GET(req) {
  const errorParam = req.nextUrl.searchParams.get("error");
  if (errorParam) {
    return oauthErrorRedirect(req, "oauth_cancelled");
  }

  const code = req.nextUrl.searchParams.get("code");
  if (!code || !verifyOAuthState(req)) {
    return oauthErrorRedirect(req, "oauth_failed");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return oauthErrorRedirect(req, "oauth_not_configured");
  }

  try {
    const redirectUri = `${getBaseUrl(req)}/api/auth/callback/google`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return oauthErrorRedirect(req, "oauth_failed");
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await profileRes.json();
    if (!profileRes.ok || !profile.id) {
      return oauthErrorRedirect(req, "oauth_failed");
    }

    return await completeOAuthLogin(req, {
      provider: "google",
      providerId: String(profile.id),
      email: profile.email,
      name: profile.name,
      avatar: profile.picture || "",
    });
  } catch {
    return oauthErrorRedirect(req, "oauth_failed");
  }
}
