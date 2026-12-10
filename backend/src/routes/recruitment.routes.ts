import { Router } from "express";
import { getRecruitmentSummaryController } from "../controllers/recruitment.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";
import { checkTrialAccess } from "../middleware/trialAccess.middleware.js";

const router = Router();

router.use(authenticate);



router.get("/:trialId/recruitment", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getRecruitmentSummaryController);



export default router;