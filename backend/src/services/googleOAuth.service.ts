import { google } from "googleapis";

const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID;

const GOOGLE_CLIENT_SECRET =
  process.env.GOOGLE_CLIENT_SECRET;

const GOOGLE_REDIRECT_URI =
  process.env.GOOGLE_REDIRECT_URI;

const GOOGLE_REFRESH_TOKEN =
  process.env.GOOGLE_REFRESH_TOKEN;

if (
  !GOOGLE_CLIENT_ID ||
  !GOOGLE_CLIENT_SECRET ||
  !GOOGLE_REDIRECT_URI
) {
  throw new Error(
    "Google OAuth environment variables are missing"
  );
}

export const googleOAuthClient =
  new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI
  );

/**
 * If a Google refresh token has already been
 * configured, attach it to the OAuth client.
 *
 * This allows googleapis to automatically obtain
 * a new access token when the current one expires.
 */
if (GOOGLE_REFRESH_TOKEN) {
  googleOAuthClient.setCredentials({
    refresh_token: GOOGLE_REFRESH_TOKEN,
  });
}

export const generateGoogleAuthUrl = (): string => {
  return googleOAuthClient.generateAuthUrl({
    access_type: "offline",

    scope: [
      "https://www.googleapis.com/auth/gmail.send",
    ],

    include_granted_scopes: true,

    prompt: "consent",
  });
};

export const exchangeCodeForTokens = async (
  code: string
) => {
  const { tokens } =
    await googleOAuthClient.getToken(code);

  return tokens;
};