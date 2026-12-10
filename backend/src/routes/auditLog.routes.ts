import { Router } from "express";
import { getAuditLogsController } from "../controllers/auditLog.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize("ADMIN"),
  getAuditLogsController
);

export default router;