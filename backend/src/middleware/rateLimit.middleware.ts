import rateLimit from "express-rate-limit";

export const forgotPasswordRateLimiter =
  rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: true,
    legacyHeaders: false,

    message: {
      message:
        "Too many password reset requests. Please try again later.",
    },
  });