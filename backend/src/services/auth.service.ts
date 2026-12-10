import bcrypt from "bcrypt";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import prisma from "../utils/prisma.js";

const SALT_ROUNDS = 12;
const JWT_SECRET = process.env.JWT_SECRET as string;

const ACCESS_TOKEN_EXPIRES_IN = "10m";

const REFRESH_TOKEN_TTL_MS =
  1000 * 60 * 60 * 24 * 7;

// Password reset token is valid for 30 minutes.
const PASSWORD_RESET_TOKEN_TTL_MS =
  1000 * 60 * 30;

/* =========================================================
   PASSWORD
========================================================= */

export async function hashPassword(
  plainPassword: string
): Promise<string> {
  return bcrypt.hash(
    plainPassword,
    SALT_ROUNDS
  );
}

export async function comparePassword(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(
    plainPassword,
    hashedPassword
  );
}

/* =========================================================
   ACCESS TOKEN
========================================================= */

export function generateAccessToken(payload: {
  userId: string;
  role: string;
}): string {
  return jwt.sign(
    payload,
    JWT_SECRET,
    {
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    }
  );
}

/* =========================================================
   REFRESH TOKEN
========================================================= */

/**
 * Generates the secret portion of the refresh token.
 *
 * Final refresh token:
 *
 * sessionId.secret
 */
export function generateRefreshTokenSecret(): string {
  return crypto.randomBytes(32).toString("hex");
}

export async function hashRefreshToken(
  token: string
): Promise<string> {
  return bcrypt.hash(
    token,
    SALT_ROUNDS
  );
}

export async function compareRefreshToken(
  rawRefreshToken: string,
  hashedRefreshToken: string
): Promise<boolean> {
  return bcrypt.compare(
    rawRefreshToken,
    hashedRefreshToken
  );
}

export function getRefreshTokenExpiresAt(): Date {
  return new Date(
    Date.now() + REFRESH_TOKEN_TTL_MS
  );
}

/**
 * Creates a refresh session.
 *
 * Only the secret portion is stored
 * in hashed form.
 */
export async function createRefreshSession(
  userId: string
): Promise<string> {
  const secret =
    generateRefreshTokenSecret();

  const session =
    await prisma.session.create({
      data: {
        userId,

        hashedRefreshToken:
          await hashRefreshToken(secret),

        valid: true,

        expiresAt:
          getRefreshTokenExpiresAt(),
      },
    });

  return `${session.id}.${secret}`;
}

/**
 * Invalidates all active refresh sessions
 * belonging to a user.
 */
export async function revokeUserSessions(
  userId: string
) {
  await prisma.session.updateMany({
    where: {
      userId,
      valid: true,
    },

    data: {
      valid: false,
      updatedAt: new Date(),
    },
  });
}

/* =========================================================
   PASSWORD RESET TOKEN
========================================================= */

/**
 * Generates a cryptographically secure
 * password-reset token.
 *
 * The raw token is sent only through email.
 *
 * The raw token is NEVER stored in the database.
 */
export function generatePasswordResetToken(): string {
  return crypto
    .randomBytes(32)
    .toString("hex");
}

/**
 * Hashes the password-reset token using SHA-256.
 *
 * Only this hash is stored in PostgreSQL.
 */
export function hashPasswordResetToken(
  token: string
): string {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

/**
 * Returns the expiry time for a password-reset token.
 *
 * Token lifetime:
 *
 * 30 minutes
 */
export function getPasswordResetTokenExpiry(): Date {
  return new Date(
    Date.now() +
      PASSWORD_RESET_TOKEN_TTL_MS
  );
}

/**
 * Creates and stores a password-reset token.
 *
 * Returns the raw token to the controller
 * so it can be included in the reset email.
 */
export async function requestPasswordReset(
  email: string
) {
  const user =
    await prisma.user.findUnique({
      where: {
        email,
      },
    });

  /**
   * Do not reveal whether the account exists.
   */
  if (!user) {
    return undefined;
  }

  const resetToken =
    generatePasswordResetToken();

  const resetTokenHash =
    hashPasswordResetToken(
      resetToken
    );

  const resetTokenExpiry =
    getPasswordResetTokenExpiry();

  await prisma.user.update({
    where: {
      id: user.id,
    },

    data: {
      passwordResetTokenHash:
        resetTokenHash,

      passwordResetTokenExpiry:
        resetTokenExpiry,
    },
  });

  return {
    user,
    resetToken,
  };
}

/**
 * Resets the user's password using a valid
 * password-reset token.
 *
 * This operation:
 *
 * 1. Hashes the supplied token
 * 2. Finds the matching user
 * 3. Checks token expiry
 * 4. Hashes the new password
 * 5. Updates the password
 * 6. Clears the reset token
 * 7. Invalidates all existing sessions
 *
 * The password update and session invalidation
 * are performed inside one database transaction.
 */
export async function resetUserPassword(
  token: string,
  newPassword: string
) {
  const tokenHash =
    hashPasswordResetToken(token);

  const user =
    await prisma.user.findFirst({
      where: {
        passwordResetTokenHash:
          tokenHash,
      },
    });

  if (!user) {
    throw new Error(
      "Invalid or expired password reset token"
    );
  }

  if (
    !user.passwordResetTokenExpiry ||
    user.passwordResetTokenExpiry <=
      new Date()
  ) {
    throw new Error(
      "Invalid or expired password reset token"
    );
  }

  if (!user.isActive) {
    throw new Error(
      "Your account is disabled. Please contact support."
    );
  }

  const hashedPassword =
    await hashPassword(
      newPassword
    );

  /**
   * Keep password update, reset-token cleanup,
   * and session invalidation atomic.
   */
  await prisma.$transaction(
    async (tx) => {
      await tx.user.update({
        where: {
          id: user.id,
        },

        data: {
          password:
            hashedPassword,

          passwordResetTokenHash:
            null,

          passwordResetTokenExpiry:
            null,
        },
      });

      await tx.session.updateMany({
        where: {
          userId: user.id,
          valid: true,
        },

        data: {
          valid: false,
          updatedAt: new Date(),
        },
      });
    }
  );

  return {
    success: true,
  };
}

/* =========================================================
   REGISTER
========================================================= */

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role:
    | "ADMIN"
    | "COORDINATOR"
    | "MONITOR";
}

export async function registerUser(
  input: RegisterInput
) {
  const existingUser =
    await prisma.user.findUnique({
      where: {
        email: input.email,
      },
    });

  if (existingUser) {
    throw new Error(
      "Email already registered"
    );
  }

  const hashedPassword =
    await hashPassword(
      input.password
    );

  const user =
    await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        password: hashedPassword,
        role: input.role,
        isActive: true,
      },
    });

  const accessToken =
    generateAccessToken({
      userId: user.id,
      role: user.role,
    });

  const refreshToken =
    await createRefreshSession(
      user.id
    );

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    },

    token: accessToken,

    accessToken,

    refreshToken,
  };
}

/* =========================================================
   LOGIN
========================================================= */

interface LoginInput {
  email: string;
  password: string;
}

export async function loginUser(
  input: LoginInput
) {
  const user =
    await prisma.user.findUnique({
      where: {
        email: input.email,
      },
    });

  if (!user) {
    throw new Error(
      "Invalid email or password"
    );
  }

  if (!user.isActive) {
    throw new Error(
      "Your account is disabled. Please contact support."
    );
  }

  const passwordMatch =
    await comparePassword(
      input.password,
      user.password
    );

  if (!passwordMatch) {
    throw new Error(
      "Invalid email or password"
    );
  }

  const accessToken =
    generateAccessToken({
      userId: user.id,
      role: user.role,
    });

  const refreshToken =
    await createRefreshSession(
      user.id
    );

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    },

    token: accessToken,

    accessToken,

    refreshToken,
  };
}