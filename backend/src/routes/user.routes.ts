import { Router } from "express";

import {
  disableUserController,
  enableUserController,
  getUsersController,
} from "../controllers/user.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";

const router = Router();

router.use(authenticate);

router.get("/", authorize("ADMIN"), getUsersController);
router.patch("/:userId/disable", authorize("ADMIN"), disableUserController);
router.patch("/:userId/enable", authorize("ADMIN"), enableUserController);

export default router;