import {  Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware.js";
import { createParticipant, getParticipants, getParticipant, updateParticipant, changeParticipantStatus } from "../services/participant.service.js";

export async function createParticipantController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };
   
    const userId = req.user!.userId;

    const participant = await createParticipant(
      trialId,
      userId,
      req.body
    );

    return res.status(201).json({
      message: "Participant created successfully",
      participant,
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

export async function getParticipantsController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params as { trialId: string };

    const participants = await getParticipants(trialId);

    return res.status(200).json({
      participants,
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}


export async function getParticipantController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, participantId } = req.params as { trialId: string; participantId: string };

    const participant = await getParticipant(
      trialId,
      participantId
    );

    return res.status(200).json({
      participant,
    });
  } catch (error: any) {
    return res.status(404).json({
      message: error.message,
    });
  }
}


export async function updateParticipantController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, participantId } = req.params as { trialId: string; participantId: string };
    const userId = req.user!.userId;

    const participant = await updateParticipant(
      trialId,
      participantId,
      userId,
      req.body
    );

    return res.status(200).json({
      message: "Participant updated successfully",
      participant,
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}


export async function changeParticipantStatusController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId, participantId } = req.params as { trialId: string; participantId: string };
    const userId = req.user!.userId;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        message: "status is required",
      });
    }

    const participant = await changeParticipantStatus(
      trialId,
      participantId,
      userId,
      status
    );

    return res.status(200).json({
      message: "Participant status updated successfully",
      participant,
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message,
    });
  }
}