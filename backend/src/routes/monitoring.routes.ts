import { Router } from "express";
import { createMonitoringVisit, getAllMonitoringVisits, getMonitoringVisitById, updateMonitoringVisit, changeMonitoringVisitStatus } from "../controllers/monitoring.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";
import { checkTrialAccess } from "../middleware/trialAccess.middleware.js";

const router = Router();


router.post("/:trialId/monitoring", authenticate, authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, createMonitoringVisit);

router.get("/:trialId/monitoring", authenticate, authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getAllMonitoringVisits);

router.get("/:trialId/monitoring/:monitoringVisitId", authenticate, authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getMonitoringVisitById);

router.patch("/:trialId/monitoring/:monitoringVisitId", authenticate, authorize("ADMIN", "COORDINATOR"), checkTrialAccess, updateMonitoringVisit);

router.patch("/:trialId/monitoring/:monitoringVisitId/status", authenticate, authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, changeMonitoringVisitStatus);


export default router;