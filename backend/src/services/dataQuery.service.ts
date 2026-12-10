import prisma from "../utils/prisma.js";

import {
  DataQueryPriority,
  DataQueryStatus,
  AuditAction,
} from "@prisma/client";

interface CreateDataQueryInput {
  trialId: string;
  siteId: string;
  participantId?: string;
  visitId?: string;
  raisedById: string;
  assignedToId?: string;
  question: string;
  priority?: DataQueryPriority;
}

interface UpdateDataQueryInput {
  question?: string;
  priority?: DataQueryPriority;
  assignedToId?: string;
}

export async function createDataQueryService(
  input: CreateDataQueryInput
) {
  const {
    trialId,
    siteId,
    participantId,
    visitId,
    raisedById,
    assignedToId,
    question,
    priority,
  } = input;

  // Validate site belongs to trial
  const site = await prisma.site.findFirst({
    where: {
      id: siteId,
      trialId,
    },
  });

  if (!site) {
    throw new Error("Site does not belong to this trial.");
  }

  // Validate participant if provided
  if (participantId) {
    const participant = await prisma.participant.findFirst({
      where: {
        id: participantId,
        trialId,
        siteId,
      },
    });

    if (!participant) {
      throw new Error(
        "Participant does not belong to this trial and site."
      );
    }
  }

  // Validate visit if provided
  if (visitId) {
    const visit = await prisma.visit.findFirst({
      where: {
        id: visitId,
        trialId,
        ...(participantId ? { participantId } : {}),
      },
    });

    if (!visit) {
      throw new Error(
        "Visit does not belong to this trial or participant."
      );
    }
  }

  // Validate assigned user if provided
  if (assignedToId) {
    const assignedUser = await prisma.user.findUnique({
      where: {
        id: assignedToId,
      },
    });

    if (!assignedUser) {
      throw new Error("Assigned user not found.");
    }

    const membership = await prisma.trialMember.findFirst({
      where: {
        trialId,
        userId: assignedToId,
      },
    });

    if (assignedUser.role !== "ADMIN" && !membership) {
      throw new Error(
        "Assigned user must belong to this trial."
      );
    }
  }

  return prisma.$transaction(async (tx) => {
    const dataQuery = await tx.dataQuery.create({
      data: {
        trialId,
        siteId,
        participantId,
        visitId,
        raisedById,
        assignedToId,
        question,
        priority: priority ?? DataQueryPriority.NORMAL,
      },
    });

    await tx.auditLog.create({
      data: {
        action: AuditAction.DATA_QUERY_CREATED,
        performedById: raisedById,
        trialId,
        siteId,
        participantId,
        visitId,
        dataQueryId: dataQuery.id,
      },
    });

    return dataQuery;
  });
}

export async function getAllDataQueriesService(
  trialId: string
) {
  return prisma.dataQuery.findMany({
    where: {
      trialId,
    },

    include: {
      site: true,

      participant: true,

      visit: true,

      raisedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },

      assignedTo: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getDataQueryByIdService(
  trialId: string,
  dataQueryId: string
) {
  const dataQuery = await prisma.dataQuery.findFirst({
    where: {
      id: dataQueryId,
      trialId,
    },

    include: {
      site: true,

      participant: true,

      visit: true,

      raisedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },

      assignedTo: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },

      auditLogs: {
        orderBy: {
          timestamp: "desc",
        },
      },
    },
  });

  if (!dataQuery) {
    throw new Error("Data query not found.");
  }

  return dataQuery;
}

export async function updateDataQueryService(
  trialId: string,
  dataQueryId: string,
  input: UpdateDataQueryInput,
  userId: string
) {
  const existing = await prisma.dataQuery.findFirst({
    where: {
      id: dataQueryId,
      trialId,
    },
  });

  if (!existing) {
    throw new Error("Data query not found.");
  }

  if (existing.status === DataQueryStatus.RESOLVED) {
    throw new Error(
      "Resolved data queries cannot be updated."
    );
  }

  if (input.assignedToId) {
    const assignedUser = await prisma.user.findUnique({
      where: {
        id: input.assignedToId,
      },
    });

    if (!assignedUser) {
      throw new Error("Assigned user not found.");
    }

    const membership = await prisma.trialMember.findFirst({
      where: {
        trialId,
        userId: input.assignedToId,
      },
    });

    if (
      assignedUser.role !== "ADMIN" &&
      !membership
    ) {
      throw new Error(
        "Assigned user must belong to this trial."
      );
    }
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.dataQuery.update({
      where: {
        id: dataQueryId,
      },

      data: {
        question: input.question,
        priority: input.priority,
        assignedToId: input.assignedToId,
      },
    });

    await tx.auditLog.create({
      data: {
        action: AuditAction.DATA_QUERY_UPDATED,
        performedById: userId,
        trialId,
        siteId: existing.siteId,
        participantId: existing.participantId,
        visitId: existing.visitId,
        dataQueryId,
      },
    });

    return updated;
  });
}

export async function changeDataQueryStatusService(
  trialId: string,
  dataQueryId: string,
  newStatus: DataQueryStatus,
  response: string | undefined,
  userId: string
) {
  const existing = await prisma.dataQuery.findFirst({
    where: {
      id: dataQueryId,
      trialId,
    },
  });

  if (!existing) {
    throw new Error("Data query not found.");
  }

  if (existing.status === DataQueryStatus.RESOLVED) {
    throw new Error(
      "Resolved data queries cannot be changed."
    );
  }

  const validTransitions: Record<
    DataQueryStatus,
    DataQueryStatus[]
  > = {
    OPEN: [DataQueryStatus.ANSWERED],
    ANSWERED: [DataQueryStatus.RESOLVED],
    RESOLVED: [],
  };

  if (
    !validTransitions[existing.status].includes(
      newStatus
    )
  ) {
    throw new Error(
      `Invalid status transition from ${existing.status} to ${newStatus}.`
    );
  }

  if (
    newStatus === DataQueryStatus.ANSWERED &&
    (!response || !response.trim())
  ) {
    throw new Error(
      "Response is required when answering a data query."
    );
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.dataQuery.update({
      where: {
        id: dataQueryId,
      },

      data: {
        status: newStatus,

        response:
          newStatus === DataQueryStatus.ANSWERED
            ? response
            : undefined,

        resolvedAt:
          newStatus === DataQueryStatus.RESOLVED
            ? new Date()
            : undefined,
      },
    });

    await tx.auditLog.create({
      data: {
        action:
          newStatus === DataQueryStatus.ANSWERED
            ? AuditAction.DATA_QUERY_ANSWERED
            : AuditAction.DATA_QUERY_RESOLVED,

        performedById: userId,
        trialId,
        siteId: existing.siteId,
        participantId: existing.participantId,
        visitId: existing.visitId,
        dataQueryId,
      },
    });

    return updated;
  });
}