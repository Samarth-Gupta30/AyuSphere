import prisma from "../utils/prisma.js";
import { MonitoringVisitStatus, MonitoringVisitType } from "@prisma/client";

export interface CreateMonitoringVisitInput {
  trialId: string;
  siteId: string;
  monitorId: string;
  visitType: MonitoringVisitType;
  plannedDate: Date;
  summary?: string;
  followUpRequired?: boolean;
}

export interface UpdateMonitoringVisitInput {
  plannedDate?: Date;
  actualDate?: Date;
  visitType?: MonitoringVisitType;
  summary?: string;
  followUpRequired?: boolean;
}

export async function createMonitoringVisitService(
  data: CreateMonitoringVisitInput,
  userId: string
) {
  // 1. Verify trial exists
  const trial = await prisma.trial.findUnique({
    where: { id: data.trialId },
  });

  if (!trial) {
    throw new Error("Target trial not found.");
  }

  // 2. Verify site exists and belongs to trial
  const site = await prisma.site.findFirst({
    where: {
      id: data.siteId,
      trialId: data.trialId,
    },
  });

  if (!site) {
    throw new Error("Target site not found in this trial.");
  }

  // 3. Verify monitor exists and has MONITOR role
  const monitor = await prisma.user.findUnique({
    where: { id: data.monitorId },
  });

  if (!monitor) {
    throw new Error("Monitor not found.");
  }

  if (monitor.role !== "MONITOR") {
    throw new Error("Assigned user must have MONITOR role.");
  }

  // 4. Verify monitor is a member of the trial
  const membership = await prisma.trialMember.findUnique({
    where: {
      trialId_userId: {
        trialId: data.trialId,
        userId: data.monitorId,
      },
    },
  });

  if (!membership) {
    throw new Error("Monitor is not assigned to this trial.");
  }

  // 5. Create monitoring visit + audit log atomically
  return await prisma.$transaction(async (tx) => {
    const monitoringVisit = await tx.monitoringVisit.create({
      data: {
        trialId: data.trialId,
        siteId: data.siteId,
        monitorId: data.monitorId,
        visitType: data.visitType,
        plannedDate: data.plannedDate,
        summary: data.summary,
        followUpRequired: data.followUpRequired ?? false,
      },
      include: {
        trial: {
          select: {
            id: true,
            title: true,
            trialCode: true,
          },
        },
        site: {
          select: {
            id: true,
            name: true,
            city: true,
            status: true,
          },
        },
        monitor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    await tx.auditLog.create({
      data: {
        action: "MONITORING_VISIT_CREATED",
        performedById: userId,
        trialId: data.trialId,
        siteId: data.siteId,
        monitoringVisitId: monitoringVisit.id,
      },
    });

    return monitoringVisit;
  });
}

export async function getAllMonitoringVisitsService(
  trialId: string,
  userId: string,
  role: string
) {
  const where =
    role === "ADMIN"
      ? {
          trialId,
        }
      : {
          trialId,
          trial: {
            members: {
              some: {
                userId,
              },
            },
          },
        };

  return await prisma.monitoringVisit.findMany({
    where,
    include: {
      site: {
        select: {
          id: true,
          name: true,
          city: true,
          status: true,
        },
      },
      monitor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      plannedDate: "desc",
    },
  });
}

export async function getMonitoringVisitByIdService(
  id: string
) {
  const monitoringVisit = await prisma.monitoringVisit.findUnique({
    where: { id },
    include: {
      trial: {
        select: {
          id: true,
          title: true,
          trialCode: true,
        },
      },
      site: {
        select: {
          id: true,
          name: true,
          city: true,
          status: true,
        },
      },
      monitor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!monitoringVisit) {
    throw new Error("Monitoring visit not found.");
  }

  return monitoringVisit;
}

export async function updateMonitoringVisitService(
  id: string,
  data: UpdateMonitoringVisitInput,
  userId: string
) {
  const existingVisit = await getMonitoringVisitByIdService(id);

  if (existingVisit.status !== "PLANNED") {
    throw new Error(
      "Only planned monitoring visits can be updated."
    );
  }

  return await prisma.$transaction(async (tx) => {
    const updatedVisit = await tx.monitoringVisit.update({
      where: { id },
      data,
      include: {
        site: {
          select: {
            id: true,
            name: true,
            city: true,
          },
        },
        monitor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    await tx.auditLog.create({
      data: {
        action: "MONITORING_VISIT_UPDATED",
        performedById: userId,
        trialId: existingVisit.trialId,
        siteId: existingVisit.siteId,
        monitoringVisitId: id,
      },
    });

    return updatedVisit;
  });
}

export async function changeMonitoringVisitStatusService(
  id: string,
  status: MonitoringVisitStatus,
  userId: string
) {
  const existingVisit = await getMonitoringVisitByIdService(id);

  // Only planned visits can have their status changed
  if (existingVisit.status !== "PLANNED") {
    throw new Error(
      "Only planned monitoring visits can change status."
    );
  }

  // Terminal states
  if (
    status !== "COMPLETED" &&
    status !== "CANCELLED"
  ) {
    throw new Error(
      "Monitoring visit can only be changed to COMPLETED or CANCELLED."
    );
  }

  // actualDate is server-controlled
  const actualDate =
    status === "COMPLETED" ? new Date() : null;

  return await prisma.$transaction(async (tx) => {
    const updatedVisit = await tx.monitoringVisit.update({
      where: { id },
      data: {
        status,
        actualDate,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "MONITORING_VISIT_STATUS_CHANGED",
        performedById: userId,
        trialId: existingVisit.trialId,
        siteId: existingVisit.siteId,
        monitoringVisitId: id,
      },
    });

    return updatedVisit;
  });
}