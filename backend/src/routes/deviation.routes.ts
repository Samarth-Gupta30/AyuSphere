import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";
import { checkTrialAccess } from "../middleware/trialAccess.middleware.js";

import {createProtocolDeviation,getAllProtocolDeviations,getProtocolDeviationById,updateProtocolDeviation,changeProtocolDeviationStatus,} from "../controllers/deviation.controller.js";

const router = Router();

router.use(authenticate);

router.post("/:trialId/deviations", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, createProtocolDeviation);

router.get("/:trialId/deviations", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getAllProtocolDeviations);

router.get("/:trialId/deviations/:deviationId", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getProtocolDeviationById);

router.patch("/:trialId/deviations/:deviationId", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, updateProtocolDeviation);

router.patch("/:trialId/deviations/:deviationId/status", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, changeProtocolDeviationStatus);

export default router;