import prisma from "../utils/prisma.js";
import {
  NotificationType,
  Prisma,
  Role,
} from "@prisma/client";

interface CreateNotificationInput {
  userId: string;
  trialId?: string;
  type: NotificationType;
  title: string;
  message: string;
  entityId?: string;
  entityType?: string;
}

/* =========================================================
   CREATE SINGLE NOTIFICATION
   ========================================================= */

export async function createNotification(
  data: CreateNotificationInput
) {
  return prisma.notification.create({
    data: {
      userId: data.userId,
      trialId: data.trialId,
      type: data.type,
      title: data.title,
      message: data.message,
      entityId: data.entityId,
      entityType: data.entityType,
    },
  });
}

/* =========================================================
   CREATE NOTIFICATION INSIDE TRANSACTION
   ========================================================= */

export async function createNotificationTx(
  tx: Prisma.TransactionClient,
  data: CreateNotificationInput
) {
  return tx.notification.create({
    data: {
      userId: data.userId,
      trialId: data.trialId,
      type: data.type,
      title: data.title,
      message: data.message,
      entityId: data.entityId,
      entityType: data.entityType,
    },
  });
}

/* =========================================================
   SAFE NOTIFICATION
   ========================================================= */

export async function notifySafely(
  data: CreateNotificationInput
) {
  try {
    await createNotification(data);
  } catch (error) {
    console.error(
      "Notification creation failed:",
      error
    );
  }
}

/* =========================================================
   NOTIFY MULTIPLE USERS
   ========================================================= */

export async function notifyUsers(
  userIds: string[],
  data: Omit<CreateNotificationInput, "userId">
) {
  const uniqueUserIds = [
    ...new Set(userIds),
  ];

  if (uniqueUserIds.length === 0) {
    return;
  }

  await Promise.allSettled(
    uniqueUserIds.map((userId) =>
      notifySafely({
        ...data,
        userId,
      })
    )
  );
}

/* =========================================================
   GET TRIAL COORDINATORS
   ========================================================= */

export async function getTrialCoordinatorIds(
  trialId: string
) {
  const members = await prisma.trialMember.findMany({
    where: {
      trialId,
      user: {
        role: Role.COORDINATOR,
      },
    },
    select: {
      userId: true,
    },
  });

  return members.map(
    (member) => member.userId
  );
}

/* =========================================================
   NOTIFY TRIAL COORDINATORS
   ========================================================= */

export async function notifyTrialCoordinators(
  trialId: string,
  data: Omit<
    CreateNotificationInput,
    "userId" | "trialId"
  >,
  excludeUserId?: string
) {
  let coordinatorIds =
    await getTrialCoordinatorIds(trialId);

  if (excludeUserId) {
    coordinatorIds =
      coordinatorIds.filter(
        (id) => id !== excludeUserId
      );
  }

  if (coordinatorIds.length === 0) {
    return;
  }

  await notifyUsers(coordinatorIds, {
    ...data,
    trialId,
  });
}

/* =========================================================
   NOTIFY SPECIFIC USER
   ========================================================= */

export async function notifyUser(
  userId: string | null | undefined,
  data: Omit<
    CreateNotificationInput,
    "userId"
  >,
  excludeUserId?: string
) {
  if (!userId) {
    return;
  }

  if (excludeUserId && userId === excludeUserId) {
    return;
  }

  await notifySafely({
    userId,
    ...data,
  });
}

/* =========================================================
   GET USER NOTIFICATIONS
   ========================================================= */

export async function getUserNotifications(
  userId: string
) {
  return prisma.notification.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 50,
    include: {
      trial: {
        select: {
          id: true,
          trialCode: true,
          title: true,
        },
      },
    },
  });
}

/* =========================================================
   GET UNREAD COUNT
   ========================================================= */

export async function getUnreadNotificationCount(
  userId: string
) {
  return prisma.notification.count({
    where: {
      userId,
      isRead: false,
    },
  });
}

/* =========================================================
   MARK ONE AS READ
   ========================================================= */

export async function markNotificationAsRead(
  notificationId: string,
  userId: string
) {
  const notification =
    await prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

  if (!notification) {
    throw new Error(
      "Notification not found."
    );
  }

  return prisma.notification.update({
    where: {
      id: notificationId,
    },
    data: {
      isRead: true,
    },
  });
}

/* =========================================================
   MARK ALL AS READ
   ========================================================= */

export async function markAllNotificationsAsRead(
  userId: string
) {
  return prisma.notification.updateMany({
    where: {
      userId,
      isRead: false,
    },
    data: {
      isRead: true,
    },
  });
}