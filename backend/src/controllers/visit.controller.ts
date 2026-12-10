import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware.js";
import { createVisit, getParticipantVisits, getVisit, updateVisit, updateVisitStatus } from "../services/visit.service.js";


export async function createVisitController(
  req: AuthRequest,
  res: Response
) {
  try {
    const {
      trialId,
      participantId,
    } = req.params as { trialId: string; participantId: string };

    const {
      visitName,
      visitNumber,
      scheduledDate,
      notes,
    } = req.body 

    const visit = await createVisit({
      trialId,
      participantId,
      visitName,
      visitNumber: Number(visitNumber),
      scheduledDate: new Date(scheduledDate),
      notes,
      performedById: req.user!.userId,
    });

    return res.status(201).json(visit);

  } catch (error) {
    console.error(
      "Create visit error:",
      error
    );

    if (!(error instanceof Error)) {
      return res.status(500).json({
        message: "Failed to create visit",
      });
    }

    if (
      error.message ===
      "Participant not found in this Trial"
    ) {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (
      error.message === "Visit name is required" ||
      error.message ===
        "Visit number must be greater than 0" ||
      error.message ===
        "Invalid scheduled date" ||
      error.message ===
        "Visits can only be created for enrolled participants"
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to create visit",
    });
  }
}

export async function getParticipantVisitsController(
  req: AuthRequest,
  res: Response
) {
  try {
    const {
      trialId,
      participantId,
    } = req.params as { trialId: string; participantId: string };

    const visits = await getParticipantVisits({
      trialId,
      participantId,
    });

    return res.status(200).json(visits);

  } catch (error) {
    console.error(
      "Get participant visits error:",
      error
    );

    if (
      error instanceof Error &&
      error.message ===
        "Participant not found in this Trial"
    ) {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to get participant visits",
    });
  }
}

export async function getVisitController(
  req: AuthRequest,
  res: Response
) {
  try {
    const {
      trialId,
      participantId,
      visitId,
    } = req.params as { trialId: string; participantId: string; visitId: string };

    const visit = await getVisit({
      trialId,
      participantId,
      visitId,
    });

    return res.status(200).json(visit);

  } catch (error) {
    console.error(
      "Get visit error:",
      error
    );

    if (
      error instanceof Error &&
      error.message === "Visit not found"
    ) {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to get visit",
    });
  }
}

export async function updateVisitController(
  req: AuthRequest,
  res: Response
) {
  try {
    const {
      trialId,
      participantId,
      visitId,
    } = req.params as { trialId: string; participantId: string; visitId: string };

    const {
      visitName,
      visitNumber,
      scheduledDate,
      notes,
    } = req.body;

    const visit = await updateVisit({
      trialId,
      participantId,
      visitId,

      visitName,

      visitNumber:
        visitNumber !== undefined
          ? Number(visitNumber)
          : undefined,

      scheduledDate:
        scheduledDate !== undefined
          ? new Date(scheduledDate)
          : undefined,

      notes,

      performedById: req.user!.userId,
    });

    return res.status(200).json(visit);

  } catch (error) {
    console.error(
      "Update visit error:",
      error
    );

    if (!(error instanceof Error)) {
      return res.status(500).json({
        message: "Failed to update visit",
      });
    }

    if (
      error.message === "Visit not found"
    ) {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (
      error.message === "Visit name is required" ||
      error.message ===
        "Visit number must be greater than 0" ||
      error.message ===
        "Invalid scheduled date" ||
      error.message ===
        "Only scheduled visits can be updated"
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to update visit",
    });
  }
}
export async function updateVisitStatusController(
  req: AuthRequest,
  res: Response
) {
  try {
    const {
      trialId,
      participantId,
      visitId,
    } = req.params as { trialId: string; participantId: string; visitId: string };

    const { status } = req.body;

    const visit = await updateVisitStatus({
      trialId,
      participantId,
      visitId,
      status,
      performedById: req.user!.userId,
    });

    return res.status(200).json(visit);

  } catch (error) {
    console.error(
      "Update visit status error:",
      error
    );

    if (!(error instanceof Error)) {
      return res.status(500).json({
        message: "Failed to update visit status",
      });
    }

    if (
      error.message === "Visit not found"
    ) {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (
      error.message ===
      "Only scheduled visits can have their status changed"
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to update visit status",
    });
  }
}

