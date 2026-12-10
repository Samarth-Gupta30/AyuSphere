import { Request, Response } from "express";
import { getRecruitmentSummary } from "../services/recruitment.service.js";

export async function getRecruitmentSummaryController(
  req: Request,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };
    
    const summary = await getRecruitmentSummary(trialId);

    return res.status(200).json(summary);
  } catch (error) {
    console.error("Get recruitment summary error:", error);

    if (error instanceof Error && error.message === "Trial not found") {
      return res.status(404).json({
        message: "Trial not found",
      });
    }

    return res.status(500).json({
      message: "Failed to fetch recruitment summary",
    });
  }
}