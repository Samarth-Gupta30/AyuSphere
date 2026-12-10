import { Router } from "express";
import { getAllStudiesController, createStudyController, submitStudyController, approveStudyController, rejectStudyController, resubmitStudyController } from "../controllers/study.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";

const router = Router();
router.use(authenticate);

router.get("/", authorize("ADMIN", "COORDINATOR"), getAllStudiesController);

router.post("/", authorize("ADMIN", "COORDINATOR"), createStudyController);

router.post("/:studyId/submit", authorize("ADMIN", "COORDINATOR"), submitStudyController);

router.post("/:studyId/approve", authorize("ADMIN"), approveStudyController);

router.post("/:studyId/reject", authorize("ADMIN"), rejectStudyController);

router.post("/:studyId/resubmit", authorize("ADMIN", "COORDINATOR"), resubmitStudyController);



export default router;