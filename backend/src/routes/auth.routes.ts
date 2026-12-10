import { Router } from "express";

import {
  register,
  login,
  refresh,
  logout,
  getMe,
} from "../controllers/auth.controller.js";

import {
  startGoogleOAuth,
  googleOAuthCallback,
} from "../controllers/googleOAuth.controller.js";

import {
  forgotPassword,
  resetPassword,
} from "../controllers/passwordReset.controller.js";

import {
  forgotPasswordRateLimiter,
} from "../middleware/rateLimit.middleware.js";

import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

/* =========================================================
   AUTH
========================================================= */

router.post(
  "/register",
  register
);

router.post(
  "/login",
  login
);

router.post(
  "/refresh",
  refresh
);

router.post(
  "/logout",
  logout
);

router.get(
  "/me",
  authenticate,
  getMe
);

/* =========================================================
   GOOGLE OAUTH
========================================================= */

router.get(
  "/google",
  startGoogleOAuth
);

router.get(
  "/google/callback",
  googleOAuthCallback
);

/* =========================================================
   PASSWORD RESET
========================================================= */

router.post(
  "/forgot-password",
  forgotPasswordRateLimiter,
  forgotPassword
);

router.post(
  "/reset-password",
  resetPassword
);

export default router;