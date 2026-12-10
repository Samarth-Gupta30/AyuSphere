import { Router } from "express";
import { getAllTrialsController, getTrialByIdController, addTrialMemberController, getTrialMembersController, removeTrialMemberController } from "../controllers/trial.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";
import { checkTrialAccess } from "../middleware/trialAccess.middleware.js";

const router = Router();
router.use(authenticate);



router.get("/", authorize("ADMIN", "COORDINATOR", "MONITOR"), getAllTrialsController);

router.post("/:trialId/members", authorize("ADMIN"), addTrialMemberController);

router.delete("/:trialId/members/:userId", authorize("ADMIN"), removeTrialMemberController);

router.get("/:trialId", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getTrialByIdController);

router.get("/:trialId/members", authorize("ADMIN", "COORDINATOR", "MONITOR"), checkTrialAccess, getTrialMembersController);



export default router;