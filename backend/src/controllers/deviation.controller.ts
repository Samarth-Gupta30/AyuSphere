import { Response } from "express";
import { createProtocolDeviationService, getAllProtocolDeviationsService, getProtocolDeviationByIdService, updateProtocolDeviationService, changeProtocolDeviationStatusService } from "../services/deviation.service.js";
import { ProtocolDeviationSeverity, ProtocolDeviationStatus } from "@prisma/client";
import { AuthRequest } from "../middleware/auth.middleware.js";


export async function createProtocolDeviation(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };

    const {
      siteId,
      participantId,
      title,
      description,
      severity,
      occurredAt,
    } = req.body;

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    if (
      !siteId ||
      !title ||
      !description ||
      !occurredAt
    ) {
      return res.status(400).json({
        message:
          "siteId, title, description and occurredAt are required.",
      });
    }

    const deviation = await createProtocolDeviationService({
      trialId,
      siteId,
      participantId,
      reportedById: req.user.userId,
      title,
      description,
      severity,
      occurredAt: new Date(occurredAt),
    });

    return res.status(201).json(deviation);
  } catch (error) {
    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to create protocol deviation.",
    });
  }
}

export async function getAllProtocolDeviations(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };

    const deviations =
      await getAllProtocolDeviationsService(trialId);

    return res.status(200).json(deviations);
  } catch (error) {
    return res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch protocol deviations.",
    });
  }
}

export async function getProtocolDeviationById(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, deviationId } = req.params as { trialId: string; deviationId: string };

    const deviation =
      await getProtocolDeviationByIdService(
        trialId,
        deviationId
      );

    return res.status(200).json(deviation);
  } catch (error) {
    return res.status(404).json({
      message:
        error instanceof Error
          ? error.message
          : "Protocol deviation not found.",
    });
  }
}

export async function updateProtocolDeviation(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, deviationId } = req.params as { trialId: string; deviationId: string };

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    const {
      title,
      description,
      severity,
      occurredAt,
      resolutionNotes,
    } = req.body;

    if (
      severity &&
      !Object.values(ProtocolDeviationSeverity).includes(
        severity
      )
    ) {
      return res.status(400).json({
        message: "Invalid severity.",
      });
    }

    const updated =
      await updateProtocolDeviationService(
        trialId,
        deviationId,
        {
          title,
          description,
          severity,
          occurredAt: occurredAt
            ? new Date(occurredAt)
            : undefined,
          resolutionNotes,
        },
        req.user.userId
      );

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to update protocol deviation.",
    });
  }
}

export async function changeProtocolDeviationStatus(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, deviationId } = req.params as { trialId: string; deviationId: string };

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    const { status } = req.body;

    if (
      !status ||
      !Object.values(ProtocolDeviationStatus).includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid status.",
      });
    }

    const updated =
      await changeProtocolDeviationStatusService(
        trialId,
        deviationId,
        status,
        req.user.userId
      );

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to change protocol deviation status.",
    });
  }
}