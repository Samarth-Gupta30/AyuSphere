import {  Response } from "express";
import { createMilestone, getAllMilestones, getMilestoneById, updateMilestone, updateMilestoneStatus } from "../services/milestone.service.js";
import { AuthRequest } from "../middleware/auth.middleware.js";

export async function createMilestoneController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };

    const {
      name,
      description,
      type,
      plannedDate,
      responsibleId,
    } = req.body;

    const milestone = await createMilestone(
      trialId,
      req.user!.userId,
      {
        name,
        description,
        type,
        plannedDate,
        responsibleId,
      }
    );

    return res.status(201).json(milestone);
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

export async function getAllMilestonesController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };

    const milestones = await getAllMilestones(trialId);

    return res.status(200).json(milestones);
  } catch (error: any) {
    return res.status(404).json({
      message: error.message,
    });
  }
}

export async function getMilestoneByIdController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, milestoneId } = req.params as { trialId: string; milestoneId: string };

    const milestone = await getMilestoneById(
      trialId,
      milestoneId
    );

    return res.status(200).json(milestone);
  } catch (error: any) {
    return res.status(404).json({
      message: error.message,
    });
  }
}


export async function updateMilestoneController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, milestoneId } = req.params as { trialId: string; milestoneId: string };

    const {
      name,
      description,
      type,
      plannedDate,
      responsibleId,
    } = req.body;

    const milestone = await updateMilestone(
      trialId,
      milestoneId,
      req.user!.userId,
      {
        name,
        description,
        type,
        plannedDate,
        responsibleId,
      }
    );

    return res.status(200).json(milestone);
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}


export async function updateMilestoneStatusController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, milestoneId } = req.params as { trialId: string; milestoneId: string } ;

    const { status } = req.body;

    const milestone = await updateMilestoneStatus(
      trialId,
      milestoneId,
      req.user!.userId,
      status
    );

    return res.status(200).json(milestone);
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}