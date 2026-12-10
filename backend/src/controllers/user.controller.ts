import { Response } from "express";

import { AuthRequest } from "../middleware/auth.middleware.js";
import prisma from "../utils/prisma.js";

import {
  getUsers,
  setUserActiveStatus,
  UserRole,
} from "../services/user.service.js";

export async function getUsersController(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    const search =
      typeof req.query.search === "string"
        ? req.query.search
        : undefined;

    const roleParam =
      typeof req.query.role === "string"
        ? req.query.role
        : undefined;

    let role: UserRole | undefined;

    if (roleParam) {
      if (
        !["ADMIN", "COORDINATOR", "MONITOR"].includes(
          roleParam
        )
      ) {
        res.status(400).json({
          message: "Invalid user role",
        });
        return;
      }

      role = roleParam as UserRole;
    }

    const users = await getUsers({
      search,
      role,
    });

    res.status(200).json({
      users,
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

export async function disableUserController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { userId } = req.params;

    if (!userId || Array.isArray(userId)) {
      res.status(400).json({
        message: "User ID is required",
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!user) {
      res.status(404).json({
        message: "User not found",
      });
      return;
    }

    const updatedUser = await setUserActiveStatus(userId, false);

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

    res.status(200).json({
      message: "User disabled successfully",
      user: {
        id: updatedUser.id,
        isActive: updatedUser.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to disable user",
    });
  }
}

export async function enableUserController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { userId } = req.params;

    if (!userId || Array.isArray(userId)) {
      res.status(400).json({
        message: "User ID is required",
      });
      return;
    }

    const updatedUser = await setUserActiveStatus(userId, true);

    res.status(200).json({
      message: "User enabled successfully",
      user: {
        id: updatedUser.id,
        isActive: updatedUser.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to enable user",
    });
  }
}
