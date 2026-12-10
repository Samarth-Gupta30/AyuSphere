import { Request, Response } from "express";
import { sendEmail } from "../services/gmail.service.js";

export async function sendTestEmail(
  req: Request,
  res: Response
) {
  try {
    const { to } = req.body;

    if (!to || typeof to !== "string") {
      res.status(400).json({
        message: "Recipient email is required",
      });

      return;
    }

    const result = await sendEmail({
      to,
      subject:
        "AIIA CTMS - Gmail API Test",

      html: `
        <div
          style="
            font-family: Arial, sans-serif;
            line-height: 1.6;
          "
        >
          <h2>AIIA Clinical Trial Management System</h2>

          <p>
            This is a test email sent using the
            Gmail API and Google OAuth 2.0.
          </p>

          <p>
            If you received this email,
            the Gmail API integration is working
            correctly.
          </p>

          <hr />

          <p>
            <strong>Technology:</strong>
            Google OAuth 2.0 + Gmail API
          </p>
        </div>
      `,
    });

    res.status(200).json({
      message: "Test email sent successfully",
      messageId: result.id,
    });
  } catch (error) {
    console.error(
      "Test email error:",
      error
    );

    res.status(500).json({
      message: "Failed to send test email",
    });
  }
}