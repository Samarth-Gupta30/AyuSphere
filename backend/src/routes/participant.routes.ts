import { Router } from "express";
import { createParticipantController, getParticipantsController, getParticipantController, updateParticipantController, changeParticipantStatusController } from "../controllers/participant.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";
import { checkTrialAccess } from "../middleware/trialAccess.middleware.js";

const router = Router();

router.use(authenticate);



router.post("/:trialId/participants", authorize("ADMIN", "COORDINATOR"), checkTrialAccess, createParticipantController);

router.get("/:trialId/participants", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getParticipantsController);

router.get("/:trialId/participants/:participantId", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getParticipantController);

router.patch("/:trialId/participants/:participantId", authorize("ADMIN", "COORDINATOR"), checkTrialAccess, updateParticipantController);

router.patch("/:trialId/participants/:participantId/status", authorize("ADMIN", "COORDINATOR"), checkTrialAccess, changeParticipantStatusController);



export default router;