import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware.js";
import prisma from "../utils/prisma.js";

export async function checkTrialAccess(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const user = req.user!;

    // ADMIN has full system-wide access
    if (user.role === "ADMIN") {
      next();
      return;
    }

    let trialId: string | undefined;

    const { siteId, trialId: paramTrialId } = req.params;
    const queryTrialId = req.query.trialId;

    // 1. URL parameter has highest priority
    if (
      paramTrialId &&
      !Array.isArray(paramTrialId)
    ) {
      trialId = paramTrialId;
    }

    // 2. Site-based routes
    else if (
      siteId &&
      !Array.isArray(siteId)
    ) {
      const site = await prisma.site.findUnique({
        where: {
          id: siteId,
        },
        select: {
          trialId: true,
        },
      });

      if (!site) {
        res.status(404).json({
          success: false,
          message: "Site not found.",
        });
        return;
      }

      trialId = site.trialId;
    }

    // 3. Query parameter
    else if (typeof queryTrialId === "string") {
      trialId = queryTrialId;
    }

    // 4. Body parameter
    else if (req.body?.trialId) {
      trialId = req.body.trialId;
    }

    if (!trialId) {
      res.status(400).json({
        success: false,
        message: "Trial ID is required.",
      });
      return;
    }

    // Check whether the user is a member of this trial
    const membership = await prisma.trialMember.findUnique({
      where: {
        trialId_userId: {
          trialId,
          userId: user.userId,
        },
      },
    });

    if (!membership) {
      res.status(403).json({
        success: false,
        message: "You are not a member of this trial.",
      });
      return;
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to verify trial access.",
    });
  }
}