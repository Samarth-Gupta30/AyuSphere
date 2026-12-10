import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware.js";

import {
  getUserNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../services/notification.service.js";

export async function getNotificationsController(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const notifications = await getUserNotifications(
      req.user.userId
    );

    res.status(200).json({
      success: true,
      notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch notifications.",
    });
  }
}

export async function getUnreadNotificationCountController(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const count = await getUnreadNotificationCount(
      req.user.userId
    );

    res.status(200).json({
      success: true,
      count,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch unread notification count.",
    });
  }
}

export async function markNotificationAsReadController(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const { id } = req.params as { id: string };

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Notification ID is required.",
      });
      return;
    }

    const notification =
      await markNotificationAsRead(
        id,
        req.user.userId
      );

    res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      notification,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to mark notification as read.";

    if (message === "Notification not found.") {
      res.status(404).json({
        success: false,
        message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message,
    });
  }
}

export async function markAllNotificationsAsReadController(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const result =
      await markAllNotificationsAsRead(
        req.user.userId
      );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
      updatedCount: result.count,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to mark all notifications as read.",
    });
  }
}