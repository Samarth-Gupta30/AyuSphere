import { Response } from "express";
import { createMonitoringVisitService, getAllMonitoringVisitsService, getMonitoringVisitByIdService, updateMonitoringVisitService, changeMonitoringVisitStatusService } from "../services/monitoring.service.js";
import { AuthRequest } from "../middleware/auth.middleware.js";



// CREATE MONITORING VISIT
export async function createMonitoringVisit(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };

    const {
      siteId,
      monitorId,
      visitType,
      plannedDate,
      summary,
      followUpRequired,
    } = req.body;

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const monitoringVisit =
      await createMonitoringVisitService(
        {
          trialId,
          siteId,
          monitorId,
          visitType,
          plannedDate: new Date(plannedDate),
          summary,
          followUpRequired,
        },
        req.user.userId
      );

    return res.status(201).json(monitoringVisit);
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}


// GET ALL MONITORING VISITS
export async function getAllMonitoringVisits(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const monitoringVisits =
      await getAllMonitoringVisitsService(
        trialId,
        req.user.userId,
        req.user.role
      );

    return res.status(200).json(monitoringVisits);
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// GET MONITORING VISIT BY ID
export async function getMonitoringVisitById(
  req: AuthRequest,
  res: Response
) {
  try {
    const { monitoringVisitId } = req.params as { monitoringVisitId: string };

    const monitoringVisit =
      await getMonitoringVisitByIdService(
        monitoringVisitId
      );

    return res.status(200).json(monitoringVisit);
  } catch (error: any) {
    return res.status(404).json({
      message: error.message,
    });
  }
}

// UPDATE MONITORING VISIT
export async function updateMonitoringVisit(
  req: AuthRequest,
  res: Response
) {
  try {
    const { monitoringVisitId } = req.params as { monitoringVisitId: string };

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const {
      plannedDate,
      actualDate,
      visitType,
      summary,
      followUpRequired,
    } = req.body;

    const monitoringVisit =
      await updateMonitoringVisitService(
        monitoringVisitId,
        {
          ...(plannedDate !== undefined && {
            plannedDate: new Date(plannedDate),
          }),
          ...(actualDate !== undefined && {
            actualDate: new Date(actualDate),
          }),
          ...(visitType !== undefined && {
            visitType,
          }),
          ...(summary !== undefined && {
            summary,
          }),
          ...(followUpRequired !== undefined && {
            followUpRequired,
          }),
        },
        req.user.userId
      );

    return res.status(200).json(monitoringVisit);
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// CHANGE MONITORING VISIT STATUS
export async function changeMonitoringVisitStatus(
  req: AuthRequest,
  res: Response
) {
  try {
    const { monitoringVisitId } = req.params as { monitoringVisitId: string };
    const { status } = req.body;

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const monitoringVisit =
      await changeMonitoringVisitStatusService(
        monitoringVisitId,
        status,
        req.user.userId
      );

    return res.status(200).json(monitoringVisit);
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}