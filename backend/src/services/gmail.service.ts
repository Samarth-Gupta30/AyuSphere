import { google } from "googleapis";
import { googleOAuthClient } from "./googleOAuth.service.js";

const GMAIL_USER = process.env.GOOGLE_GMAIL_USER;

if (!GMAIL_USER) {
  throw new Error(
    "GOOGLE_GMAIL_USER environment variable is missing"
  );
}

/**
 * Creates the Gmail API client.
 *
 * googleOAuthClient automatically uses the OAuth
 * credentials obtained during the Google OAuth flow.
 */
function getGmailClient() {
  return google.gmail({
    version: "v1",
    auth: googleOAuthClient,
  });
}

/**
 * Converts a normal string into the Base64URL format
 * required by Gmail API.
 */
function encodeMessage(message: string): string {
  return Buffer.from(message)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * Sends an email using Gmail API.
 */
export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const gmail = getGmailClient();

  const message = [
    `From: ${GMAIL_USER}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=UTF-8",
    "",
    html,
  ].join("\r\n");

  const rawMessage = encodeMessage(message);

  const response = await gmail.users.messages.send({
    userId: "me",
    requestBody: {
      raw: rawMessage,
    },
  });

  return response.data;
}