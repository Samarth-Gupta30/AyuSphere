import { Router } from "express";
import { createMilestoneController, getAllMilestonesController, getMilestoneByIdController, updateMilestoneController, updateMilestoneStatusController } from "../controllers/milestone.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";
import { checkTrialAccess } from "../middleware/trialAccess.middleware.js";

const router = Router();



router.use(authenticate);

router.post("/:trialId/milestones", authorize("ADMIN", "COORDINATOR"), checkTrialAccess, createMilestoneController);

router.get("/:trialId/milestones", checkTrialAccess, getAllMilestonesController);

router.get("/:trialId/milestones/:milestoneId", checkTrialAccess, getMilestoneByIdController);

router.patch("/:trialId/milestones/:milestoneId", authorize("ADMIN", "COORDINATOR"), checkTrialAccess, updateMilestoneController);

router.patch("/:trialId/milestones/:milestoneId/status", authorize("ADMIN", "COORDINATOR"), checkTrialAccess, updateMilestoneStatusController);



export default router;