import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware.js";
import { getAllTrials, getTrialById, addTrialMember,getTrialMembers,removeTrialMember} from "../services/trial.service.js";



export async function getAllTrialsController(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    const trials = await getAllTrials(req.user.userId, req.user.role);

    res.status(200).json({
      trials,
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      message: "Something went wrong",
    });
  }
}

export async function getTrialByIdController(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    const { trialId } = req.params;

    if (!trialId || Array.isArray(trialId)) {
      res.status(400).json({
        message: "Invalid Trial ID",
      });
      return;
    }

    const trial = await getTrialById(trialId);

    res.status(200).json({
      trial,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "Trial not found") {
        res.status(404).json({
          message: error.message,
        });
        return;
      }

      res.status(400).json({
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      message: "Something went wrong",
    });
  }
}

export async function addTrialMemberController(
  req: AuthRequest,
  res: Response
) {
  try {
    const { trialId } = req.params;

    if (!trialId || Array.isArray(trialId)) {
      res.status(400).json({
        message: "Invalid Trial ID",
      });
      return;
    }

    const { userId } = req.body;

    if (!userId || typeof userId !== "string") {
      res.status(400).json({
        message: "User ID is required",
      });
      return;
    }

    const member = await addTrialMember(
      trialId,
      userId
    );

    res.status(201).json({
      message: "Team member added successfully",
      member,
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      message: "Something went wrong",
    });
  }
}

export async function getTrialMembersController(req: AuthRequest, res: Response) {
  try {
    const { trialId } = req.params;

    if (!trialId || Array.isArray(trialId)) {
      res.status(400).json({ message: "Invalid Trial ID" });
      return;
    }

    const members = await getTrialMembers(trialId);

    res.status(200).json({ members });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
      return;
    }
    res.status(500).json({ message: "Something went wrong" });
  }
}

export async function removeTrialMemberController(req: AuthRequest, res: Response) {
  try {
    const { trialId, userId } = req.params;

    if (!trialId || Array.isArray(trialId) || !userId || Array.isArray(userId)) {
      res.status(400).json({ message: "Invalid Trial ID or User ID" });
      return;
    }

    await removeTrialMember(trialId, userId);

    res.status(200).json({ message: "Team member removed successfully" });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
      return;
    }
    res.status(500).json({ message: "Something went wrong" });
  }
}