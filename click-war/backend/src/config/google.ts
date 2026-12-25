import { OAuth2Client } from "google-auth-library";

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const redirectUri = process.env.AUTH_REDIRECT_URI;

if (!clientId || !clientSecret || !redirectUri) {
  throw new Error("Missing Google OAuth environment variables");
}

export const googleClient = new OAuth2Client(
  clientId,
  clientSecret,
  redirectUri
);

export const googleConfig = {
  clientId,
  redirectUri,

  scopes: [
    "openid",
    "email",
    "profile",
  ],
};