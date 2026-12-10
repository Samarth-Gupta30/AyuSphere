import {  Response } from "express";
import { SafetyEventSeverity, SafetyEventStatus } from "@prisma/client";
import { createSafetyEventService, getAllSafetyEventsService, getSafetyEventByIdService, updateSafetyEventService, changeSafetyEventStatusService } from "../services/safetyEvent.service.js";
import { AuthRequest } from "../middleware/auth.middleware.js";

// ============================================================
// CREATE
// ============================================================

export async function createSafetyEventController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };

    if (!trialId) {
      return res.status(400).json({
        message: "Trial ID is required.",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    const {
      siteId,
      participantId,
      title,
      description,
      severity,
      isSerious,
      occurredAt,
      followUpNotes,
    } = req.body;

    if (!siteId || !participantId) {
      return res.status(400).json({
        message: "siteId and participantId are required.",
      });
    }

    if (!title || !description || !occurredAt) {
      return res.status(400).json({
        message:
          "title, description and occurredAt are required.",
      });
    }

    const safetyEvent =
      await createSafetyEventService({
        trialId,
        siteId,
        participantId,
        reportedById: req.user.userId,
        title,
        description,
        severity: severity as SafetyEventSeverity | undefined,
        isSerious:
          isSerious !== undefined
            ? Boolean(isSerious)
            : undefined,
        occurredAt: new Date(occurredAt),
        followUpNotes,
      });

    return res.status(201).json({
      message: "Safety event created successfully.",
      safetyEvent,
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// ============================================================
// GET ALL
// ============================================================

export async function getAllSafetyEventsController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };

    if (!trialId) {
      return res.status(400).json({
        message: "Trial ID is required.",
      });
    }

    const safetyEvents =
      await getAllSafetyEventsService(trialId);

    return res.status(200).json({
      count: safetyEvents.length,
      safetyEvents,
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// ============================================================
// GET BY ID
// ============================================================

export async function getSafetyEventByIdController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, safetyEventId } = req.params as { trialId: string; safetyEventId: string };

    if (!trialId || !safetyEventId) {
      return res.status(400).json({
        message:
          "Trial ID and Safety Event ID are required.",
      });
    }

    const safetyEvent =
      await getSafetyEventByIdService(
        trialId,
        safetyEventId
      );

    return res.status(200).json({
      safetyEvent,
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// ============================================================
// UPDATE
// ============================================================

export async function updateSafetyEventController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, safetyEventId } = req.params as { trialId: string; safetyEventId: string };

    if (!trialId || !safetyEventId) {
      return res.status(400).json({
        message:
          "Trial ID and Safety Event ID are required.",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    const {
      title,
      description,
      severity,
      isSerious,
      occurredAt,
      followUpNotes,
      resolutionNotes,
    } = req.body;

    const safetyEvent =
      await updateSafetyEventService(
        trialId,
        safetyEventId,
        req.user.userId,
        {
          title,
          description,
          severity: severity as SafetyEventSeverity | undefined,
          isSerious,
          occurredAt: occurredAt
            ? new Date(occurredAt)
            : undefined,
          followUpNotes,
          resolutionNotes,
        }
      );

    return res.status(200).json({
      message: "Safety event updated successfully.",
      safetyEvent,
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// ============================================================
// CHANGE STATUS
// ============================================================

export async function changeSafetyEventStatusController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, safetyEventId } = req.params as { trialId: string; safetyEventId: string };

    if (!trialId || !safetyEventId) {
      return res.status(400).json({
        message:
          "Trial ID and Safety Event ID are required.",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    const {
      status,
      resolutionNotes,
    } = req.body;

    if (!status) {
      return res.status(400).json({
        message: "status is required.",
      });
    }

    const safetyEvent =
      await changeSafetyEventStatusService(
        trialId,
        safetyEventId,
        req.user.userId,
        status as SafetyEventStatus,
        resolutionNotes
      );

    return res.status(200).json({
      message:
        "Safety event status changed successfully.",
      safetyEvent,
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}