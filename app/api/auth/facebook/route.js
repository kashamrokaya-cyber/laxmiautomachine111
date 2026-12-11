import { getBaseUrl, oauthErrorRedirect, startOAuthRedirect } from "@/lib/oauth";

export async function GET(req) {
  const clientId = process.env.FACEBOOK_CLIENT_ID;
  if (!clientId) {
    return oauthErrorRedirect(req, "oauth_not_configured");
  }

  const redirectUri = `${getBaseUrl(req)}/api/auth/callback/facebook`;
  const url = new URL("https://www.facebook.com/v19.0/dialog/oauth");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "email,public_profile");

  return startOAuthRedirect(url.toString());
}
