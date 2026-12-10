import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";

import {
  getNotificationsController,
  getUnreadNotificationCountController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController,
} from "../controllers/notification.controller.js";

const router = Router();

router.get(
  "/",
  authenticate,
  getNotificationsController
);

router.get(
  "/unread-count",
  authenticate,
  getUnreadNotificationCountController
);

router.patch(
  "/read-all",
  authenticate,
  markAllNotificationsAsReadController
);

router.patch(
  "/:id/read",
  authenticate,
  markNotificationAsReadController
);

export default router;