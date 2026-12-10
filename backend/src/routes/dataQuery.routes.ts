import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";
import { checkTrialAccess } from "../middleware/trialAccess.middleware.js";

import { createDataQuery, getAllDataQueries, getDataQueryById, updateDataQuery, changeDataQueryStatus } from "../controllers/dataQuery.controller.js";
const router = Router();

router.use(authenticate);

router.post("/:trialId/data-queries", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, createDataQuery);

router.get("/:trialId/data-queries", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getAllDataQueries);

router.get("/:trialId/data-queries/:dataQueryId", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getDataQueryById);

router.patch("/:trialId/data-queries/:dataQueryId", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, updateDataQuery);

router.patch("/:trialId/data-queries/:dataQueryId/status", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, changeDataQueryStatus);

export default router;