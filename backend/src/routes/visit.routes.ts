import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";
import { checkTrialAccess } from "../middleware/trialAccess.middleware.js";

import { createVisitController, getParticipantVisitsController, getVisitController, updateVisitController, updateVisitStatusController } from "../controllers/visit.controller.js";

const router = Router();

router.use(authenticate);




router.post("/:trialId/participants/:participantId/visits", authorize("ADMIN", "COORDINATOR"), checkTrialAccess, createVisitController);

router.get("/:trialId/participants/:participantId/visits", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getParticipantVisitsController);

router.get("/:trialId/participants/:participantId/visits/:visitId", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getVisitController);

router.patch("/:trialId/participants/:participantId/visits/:visitId", authorize("ADMIN", "COORDINATOR"), checkTrialAccess, updateVisitController);

router.patch("/:trialId/participants/:participantId/visits/:visitId/status", authorize("ADMIN", "COORDINATOR"), checkTrialAccess, updateVisitStatusController);




export default router;
