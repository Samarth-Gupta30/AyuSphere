import { Router } from "express";
import { getTrialDashboard } from "../controllers/dashboard.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";
import { checkTrialAccess } from "../middleware/trialAccess.middleware.js";

const router = Router();


router.get("/:trialId/dashboard", authenticate, authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getTrialDashboard);

export default router;

