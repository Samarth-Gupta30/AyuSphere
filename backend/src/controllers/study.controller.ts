import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware.js";
import { createStudy, submitStudy, approveStudy, rejectStudy, resubmitStudy,getAllStudies} from "../services/study.service.js";

export async function getAllStudiesController(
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

    const studies = await getAllStudies(
      req.user.userId,
      req.user.role as "ADMIN" | "COORDINATOR" | "MONITOR"
    );

    res.status(200).json({
      studies,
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
export async function createStudyController(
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

    const study = await createStudy(req.body, req.user.userId);

    res.status(201).json({
      message: "Study created successfully",
      study,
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

export async function submitStudyController(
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

    const { studyId } = req.params;

    if (!studyId || Array.isArray(studyId))  {
      res.status(400).json({
        message: "Study ID is required",
      });
      return;
    }

    const study = await submitStudy(
      studyId,
      req.user.userId
    );

    res.status(200).json({
      message: "Study submitted for review",
      study,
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

export async function approveStudyController(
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

    const { studyId } = req.params;

    if (!studyId || Array.isArray(studyId)) {
      res.status(400).json({
        message: "Study ID is required",
      });
      return;
    }

    const result = await approveStudy(
      studyId,
      req.user.userId
    );

    res.status(200).json({
      message: "Study approved and Trial created successfully",
      study: result.study,
      trial: result.trial,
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

export async function rejectStudyController(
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

    const { studyId } = req.params;

    if (!studyId || Array.isArray(studyId)) {
      res.status(400).json({
        message: "Study ID is required",
      });
      return;
    }

    const { reason } = req.body;

    const study = await rejectStudy(
      studyId,
      req.user.userId,
      reason
    );

    res.status(200).json({
      message: "Study rejected successfully",
      study,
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

export async function resubmitStudyController(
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

    const { studyId } = req.params;

    if (!studyId || Array.isArray(studyId)) {
      res.status(400).json({
        message: "Invalid Study ID",
      });
      return;
    }

    const study = await resubmitStudy(
      studyId,
      req.user.userId
    );

    res.status(200).json({
      message: "Study resubmitted successfully",
      study,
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