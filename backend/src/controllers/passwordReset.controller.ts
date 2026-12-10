import { Request, Response } from "express";

import {
  requestPasswordReset,
  resetUserPassword,
} from "../services/auth.service.js";

import {
  sendEmail,
} from "../services/gmail.service.js";

const FRONTEND_URL =
  process.env.FRONTEND_URL;

if (!FRONTEND_URL) {
  throw new Error(
    "FRONTEND_URL environment variable is missing"
  );
}



function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
/* =========================================================
   FORGOT PASSWORD
========================================================= */

export async function forgotPassword(
  req: Request,
  res: Response
) {
  try {
    const { email } = req.body;

    if (
      !email ||
      typeof email !== "string"
    ) {
      res.status(400).json({
        message: "Email is required",
      });

      return;
    }

    const normalizedEmail =
      email.trim().toLowerCase();

    const result =
      await requestPasswordReset(
        normalizedEmail
      );

    /**
     * Always return the same response,
     * whether the account exists or not.
     *
     * This prevents account enumeration.
     */
    if (!result) {
      res.status(200).json({
        message:
          "If an account exists with this email, a password reset link has been sent.",
      });

      return;
    }
    const safeUserName =
  escapeHtml(result.user.name);

    const resetUrl =
      `${FRONTEND_URL}/reset-password/${result.resetToken}`;


console.log("Password reset email:");
console.log("Recipient:", result.user.email);
console.log("Sender:", process.env.GOOGLE_GMAIL_USER);



    await sendEmail({
      to: result.user.email,

      subject:
        "AIIA CTMS - Reset Your Password",

      html: `
        <div
          style="
            font-family: Arial, sans-serif;
            line-height: 1.6;
            max-width: 600px;
            margin: 0 auto;
          "
        >
          <h2>
            AIIA Clinical Trial Management System
          </h2>

          <p>
            Hello ${safeUserName},
          </p>

          <p>
            We received a request to reset the
            password for your AIIA CTMS account.
          </p>

          <p>
            Click the button below to create a
            new password:
          </p>

          <p>
            <a
              href="${resetUrl}"
              style="
                display: inline-block;
                padding: 12px 20px;
                background: #0f766e;
                color: white;
                text-decoration: none;
                border-radius: 6px;
              "
            >
              Reset Password
            </a>
          </p>

          <p>
            This link will expire in
            <strong>30 minutes</strong>.
          </p>

          <p>
            If you did not request a password reset,
            you can safely ignore this email.
          </p>

          <hr />

          <p
            style="
              color: #666;
              font-size: 13px;
            "
          >
            AIIA Clinical Trial Management System
          </p>
        </div>
      `,
    });

    res.status(200).json({
      message:
        "If an account exists with this email, a password reset link has been sent.",
    });
  } catch (error) {
    console.error(
      "Forgot password error:",
      error
    );

    res.status(500).json({
      message:
        "Unable to process password reset request",
    });
  }
}

/* =========================================================
   RESET PASSWORD
========================================================= */

export async function resetPassword(
  req: Request,
  res: Response
) {
  try {
    const {
      token,
      newPassword,
    } = req.body;

    /* -----------------------------------------------------
       VALIDATION
    ----------------------------------------------------- */

    if (
      !token ||
      typeof token !== "string"
    ) {
      res.status(400).json({
        message:
          "Password reset token is required",
      });

      return;
    }

    if (
      !newPassword ||
      typeof newPassword !== "string"
    ) {
      res.status(400).json({
        message:
          "New password is required",
      });

      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({
        message:
          "Password must be at least 8 characters long",
      });

      return;
    }

    /* -----------------------------------------------------
       RESET PASSWORD
    ----------------------------------------------------- */

    await resetUserPassword(
      token,
      newPassword
    );

    res.status(200).json({
      message:
        "Password reset successful. Please log in with your new password.",
    });
  } catch (error) {
    console.error(
      "Reset password error:",
      error
    );

    if (
      error instanceof Error &&
      error.message ===
        "Invalid or expired password reset token"
    ) {
      res.status(400).json({
        message:
          "Invalid or expired password reset token",
      });

      return;
    }

    if (
      error instanceof Error &&
      error.message ===
        "Your account is disabled. Please contact support."
    ) {
      res.status(403).json({
        message:
          "Your account is disabled. Please contact support.",
      });

      return;
    }

    res.status(500).json({
      message:
        "Unable to reset password",
    });
  }
}