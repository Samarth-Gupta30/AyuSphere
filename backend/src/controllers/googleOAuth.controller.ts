import { Request, Response } from "express";
import {
  exchangeCodeForTokens,
  generateGoogleAuthUrl,
} from "../services/googleOAuth.service.js";

export function startGoogleOAuth(
  req: Request,
  res: Response
) {
  try {
    const authUrl = generateGoogleAuthUrl();

    res.redirect(authUrl);
  } catch (error) {
    console.error("Google OAuth start error:", error);

    res.status(500).json({
      message: "Unable to start Google OAuth",
    });
  }
}

export async function googleOAuthCallback(
  req: Request,
  res: Response
) {
  try {
    const { code } = req.query;

    if (!code || typeof code !== "string") {
      res.status(400).json({
        message: "Authorization code is missing",
      });

      return;
    }

    const tokens = await exchangeCodeForTokens(code);

    console.log("\nGoogle OAuth tokens received:\n");

    console.log("Access token:", Boolean(tokens.access_token));

    console.log(
      "Refresh token:",
      Boolean(tokens.refresh_token)
    );

    console.log("Expiry date:", tokens.expiry_date);

    console.log("Scope:", tokens.scope);


    res.status(200).json({
      message: "Google OAuth authorization successful",

      hasAccessToken: Boolean(
        tokens.access_token
      ),

      hasRefreshToken: Boolean(
        tokens.refresh_token
      ),
    });
  } catch (error) {
    console.error(
      "Google OAuth callback error:",
      error
    );

    res.status(500).json({
      message:
        "Google OAuth authorization failed",
    });
  }
}