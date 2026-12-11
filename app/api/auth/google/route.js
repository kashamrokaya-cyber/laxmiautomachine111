import { getBaseUrl, oauthErrorRedirect, startOAuthRedirect } from "@/lib/oauth";

export async function GET(req) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return oauthErrorRedirect(req, "oauth_not_configured");
  }

  const redirectUri = `${getBaseUrl(req)}/api/auth/callback/google`;
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("prompt", "select_account");

  return startOAuthRedirect(url.toString());
}
