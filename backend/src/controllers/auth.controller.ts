import { Request, Response } from "express";
import prisma from "../utils/prisma.js";
import {
  compareRefreshToken,
  createRefreshSession,
  generateAccessToken,
  loginUser,
  registerUser,
} from "../services/auth.service.js";
import { AuthRequest } from "../middleware/auth.middleware.js";

function getCookieValue(
  req: Request,
  key: string
): string | undefined {
  const cookieHeader = req.headers.cookie;

  if (!cookieHeader) {
    return undefined;
  }

  const cookies = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim());

  const match = cookies.find(
    (cookie) => cookie.startsWith(`${key}=`)
  );

  if (!match) {
    return undefined;
  }

  return decodeURIComponent(match.split("=")[1]);
}

function setRefreshCookie(
  res: Response,
  refreshToken: string
) {
  res.cookie("refresh_token", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie("refresh_token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

/**
 * Refresh token format:
 *
 * sessionId.secret
 *
 * Returns both parts safely.
 */
function parseRefreshToken(
  refreshToken: string
): {
  sessionId: string;
  secret: string;
} | null {
  const separatorIndex = refreshToken.indexOf(".");

  if (separatorIndex === -1) {
    return null;
  }

  const sessionId = refreshToken.substring(
    0,
    separatorIndex
  );

  const secret = refreshToken.substring(
    separatorIndex + 1
  );

  if (!sessionId || !secret) {
    return null;
  }

  return {
    sessionId,
    secret,
  };
}

export async function register(
  req: AuthRequest,
  res: Response
) {
  try {
    const { name, email, password, role } = req.body;

    const result = await registerUser({
      name,
      email,
      password,
      role,
    });

    setRefreshCookie(res, result.refreshToken);

    res.status(201).json({
      message: "User registered successfully",
      user: result.user,
      token: result.token,
      accessToken: result.accessToken,
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        message: error.message,
      });

      return;
    }

    res.status(500).json({
      message: "Something went wrong",
    });
  }
}

export async function login(
  req: AuthRequest,
  res: Response
) {
  try {
    const { email, password } = req.body;

    const result = await loginUser({
      email,
      password,
    });

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      message: "Login successful",
      user: result.user,
      token: result.token,
      accessToken: result.accessToken,
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({
        message: error.message,
      });

      return;
    }

    res.status(500).json({
      message: "Something went wrong",
    });
  }
}

export async function refresh(
  req: AuthRequest,
  res: Response
) {
  try {
    const refreshToken = getCookieValue(
      req,
      "refresh_token"
    );

    if (!refreshToken) {
      res.status(401).json({
        message: "Refresh token required",
      });

      return;
    }

    const parsedToken =
      parseRefreshToken(refreshToken);

    if (!parsedToken) {
      res.status(401).json({
        message: "Invalid refresh token",
      });

      return;
    }

    /**
     * Direct lookup by Session.id.
     *
     * Before:
     *   findMany() + bcrypt against every session
     *
     * Now:
     *   findUnique() + one bcrypt comparison
     */
    const session = await prisma.session.findUnique({
      where: {
        id: parsedToken.sessionId,
      },
      include: {
        user: true,
      },
    });

    if (!session) {
      res.status(401).json({
        message: "Invalid refresh token",
      });

      return;
    }

    if (!session.valid) {
      res.status(401).json({
        message: "Refresh session is no longer valid",
      });

      return;
    }

    if (session.expiresAt <= new Date()) {
      res.status(401).json({
        message: "Refresh token expired",
      });

      return;
    }

    const matches = await compareRefreshToken(
      parsedToken.secret,
      session.hashedRefreshToken
    );

    if (!matches) {
      res.status(401).json({
        message: "Invalid refresh token",
      });

      return;
    }

    const newAccessToken = generateAccessToken({
      userId: session.user.id,
      role: session.user.role,
    });

    /**
     * Invalidate the old refresh session.
     */
    await prisma.session.update({
      where: {
        id: session.id,
      },
      data: {
        valid: false,
        updatedAt: new Date(),
      },
    });

    /**
     * Create a completely new refresh session.
     */
    const newRefreshToken =
      await createRefreshSession(session.user.id);

    setRefreshCookie(res, newRefreshToken);

    res.status(200).json({
      message: "Token refreshed successfully",
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
        isActive: session.user.isActive,
      },
      token: newAccessToken,
      accessToken: newAccessToken,
    });
  } catch (error) {
    res.status(401).json({
      message: "Invalid or expired refresh token",
    });
  }
}

export async function logout(
  req: AuthRequest,
  res: Response
) {
  try {
    const refreshToken = getCookieValue(
      req,
      "refresh_token"
    );

    if (!refreshToken) {
      clearRefreshCookie(res);

      res.status(200).json({
        message: "Logged out",
      });

      return;
    }

    const parsedToken =
      parseRefreshToken(refreshToken);

    if (!parsedToken) {
      clearRefreshCookie(res);

      res.status(200).json({
        message: "Logged out successfully",
      });

      return;
    }

    /**
     * Directly locate the session.
     *
     * This replaces:
     *
     * findMany()
     * +
     * bcrypt.compare() for every session
     */
    const session = await prisma.session.findUnique({
      where: {
        id: parsedToken.sessionId,
      },
    });

    if (session && session.valid) {
      const matches = await compareRefreshToken(
        parsedToken.secret,
        session.hashedRefreshToken
      );

      if (matches) {
        await prisma.session.update({
          where: {
            id: session.id,
          },
          data: {
            valid: false,
            updatedAt: new Date(),
          },
        });
      }
    }

    clearRefreshCookie(res);

    res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (error) {
    clearRefreshCookie(res);

    res.status(200).json({
      message: "Logged out successfully",
    });
  }
}

export async function getMe(
  req: AuthRequest,
  res: Response
) {
  res.status(200).json({
    user: req.user,
  });
}