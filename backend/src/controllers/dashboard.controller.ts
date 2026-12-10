import { Response } from "express";
import { getTrialDashboardService } from "../services/dashboard.service.js";
import { AuthRequest } from "../middleware/auth.middleware.js";

export const getTrialDashboard = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { trialId } = req.params as { trialId: string };

    if (!trialId) {
      return res.status(400).json({
        message: "Trial ID is required",
      });
    }

    const dashboard = await getTrialDashboardService(trialId);

    return res.status(200).json(dashboard);
  } catch (error) {
    console.error("Dashboard error:", error);

    if (
      error instanceof Error &&
      error.message === "Trial not found"
    ) {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to fetch trial dashboard",
    });
  }
};

