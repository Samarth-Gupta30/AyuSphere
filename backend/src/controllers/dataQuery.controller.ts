import {  Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware.js";
import { createDataQueryService, getAllDataQueriesService, getDataQueryByIdService, updateDataQueryService, changeDataQueryStatusService } from "../services/dataQuery.service.js";
import { DataQueryPriority, DataQueryStatus } from "@prisma/client";



export async function createDataQuery(
  req: AuthRequest,
  res: Response
) {
  try {
    const {trialId } = req.params as { trialId: string };

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    const {
      siteId,
      participantId,
      visitId,
      assignedToId,
      question,
      priority,
    } = req.body;

    if (!siteId || !question) {
      return res.status(400).json({
        message: "siteId and question are required.",
      });
    }

    if (
      priority &&
      !Object.values(DataQueryPriority).includes(priority)
    ) {
      return res.status(400).json({
        message: "Invalid priority.",
      });
    }

    const dataQuery = await createDataQueryService({
      trialId,
      siteId,
      participantId,
      visitId,
      raisedById: req.user.userId,
      assignedToId,
      question,
      priority,
    });

    return res.status(201).json(dataQuery);
  } catch (error) {
    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to create data query.",
    });
  }
}

export async function getAllDataQueries(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };

    const dataQueries =
      await getAllDataQueriesService(trialId);

    return res.status(200).json(dataQueries);
  } catch (error) {
    return res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch data queries.",
    });
  }
}

export async function getDataQueryById(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, dataQueryId } = req.params as { trialId: string; dataQueryId: string };

    const dataQuery =
      await getDataQueryByIdService(
        trialId,
        dataQueryId
      );

    return res.status(200).json(dataQuery);
  } catch (error) {
    return res.status(404).json({
      message:
        error instanceof Error
          ? error.message
          : "Data query not found.",
    });
  }
}

export async function updateDataQuery(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, dataQueryId } = req.params as { trialId: string; dataQueryId: string };

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    const {
      question,
      priority,
      assignedToId,
    } = req.body;

    if (
      priority &&
      !Object.values(DataQueryPriority).includes(priority)
    ) {
      return res.status(400).json({
        message: "Invalid priority.",
      });
    }

    const updated =
      await updateDataQueryService(
        trialId,
        dataQueryId,
        {
          question,
          priority,
          assignedToId,
        },
        req.user.userId
      );

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to update data query.",
    });
  }
}

export async function changeDataQueryStatus(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, dataQueryId } = req.params as { trialId: string; dataQueryId: string };

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    const { status, response } = req.body;

    if (
      !status ||
      !Object.values(DataQueryStatus).includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid status.",
      });
    }

    const updated =
      await changeDataQueryStatusService(
        trialId,
        dataQueryId,
        status,
        response,
        req.user.userId
      );

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to change data query status.",
    });
  }
}