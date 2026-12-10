import { Request, Response } from "express";
import { getAuditLogsService } from "../services/auditLog.service.js";

export async function getAuditLogsController(
  req: Request,
  res: Response
) {
  try {
    const {
      trialId,
      studyId,
      action,
      performedById,
    } = req.query;

    const auditLogs = await getAuditLogsService({
      trialId: trialId as string | undefined,
      studyId: studyId as string | undefined,
      action: action as string | undefined,
      performedById: performedById as string | undefined,
    });

    return res.status(200).json(auditLogs);
  } catch (error) {
    console.error("Get audit logs error:", error);

    return res.status(500).json({
      message: "Failed to fetch audit logs.",
    });
  }
}