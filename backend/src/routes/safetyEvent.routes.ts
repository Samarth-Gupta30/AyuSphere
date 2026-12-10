import { Router } from "express";
import { createSafetyEventController, getAllSafetyEventsController, getSafetyEventByIdController, updateSafetyEventController, changeSafetyEventStatusController } from "../controllers/safetyEvent.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";
import { checkTrialAccess } from "../middleware/trialAccess.middleware.js";

const router = Router();

router.post("/:trialId/safety-events", authenticate, authorize("ADMIN", "COORDINATOR"), checkTrialAccess, createSafetyEventController);

router.get("/:trialId/safety-events", authenticate, authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getAllSafetyEventsController);

router.get("/:trialId/safety-events/:safetyEventId", authenticate, authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getSafetyEventByIdController);

router.patch("/:trialId/safety-events/:safetyEventId", authenticate, authorize("ADMIN", "COORDINATOR"), checkTrialAccess, updateSafetyEventController);

router.patch("/:trialId/safety-events/:safetyEventId/status", authenticate, authorize("ADMIN", "COORDINATOR"), checkTrialAccess, changeSafetyEventStatusController);


export default router;