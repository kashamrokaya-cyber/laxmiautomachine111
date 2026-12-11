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

  const clientId = process.env.FACEBOOK_CLIENT_ID;
  const clientSecret = process.env.FACEBOOK_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return oauthErrorRedirect(req, "oauth_not_configured");
  }

  try {
    const redirectUri = `${getBaseUrl(req)}/api/auth/callback/facebook`;
    const tokenUrl = new URL("https://graph.facebook.com/v19.0/oauth/access_token");
    tokenUrl.searchParams.set("client_id", clientId);
    tokenUrl.searchParams.set("client_secret", clientSecret);
    tokenUrl.searchParams.set("redirect_uri", redirectUri);
    tokenUrl.searchParams.set("code", code);

    const tokenRes = await fetch(tokenUrl.toString());
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return oauthErrorRedirect(req, "oauth_failed");
    }

    const profileUrl = new URL("https://graph.facebook.com/v19.0/me");
    profileUrl.searchParams.set("fields", "id,name,email,picture.type(large)");
    profileUrl.searchParams.set("access_token", tokenData.access_token);

    const profileRes = await fetch(profileUrl.toString());
    const profile = await profileRes.json();
    if (!profileRes.ok || !profile.id) {
      return oauthErrorRedirect(req, "oauth_failed");
    }

    return await completeOAuthLogin(req, {
      provider: "facebook",
      providerId: String(profile.id),
      email: profile.email,
      name: profile.name,
      avatar: profile.picture?.data?.url || "",
    });
  } catch {
    return oauthErrorRedirect(req, "oauth_failed");
  }
}
