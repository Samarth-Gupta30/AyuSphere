import prisma from "../utils/prisma.js";
import {ProtocolDeviationSeverity,  ProtocolDeviationStatus,  AuditAction,} from "@prisma/client";

interface CreateDeviationInput {
  trialId: string;
  siteId: string;
  participantId?: string;
  reportedById: string;
  title: string;
  description: string;
  severity?: ProtocolDeviationSeverity;
  occurredAt: Date;
}

interface UpdateDeviationInput {
  title?: string;
  description?: string;
  severity?: ProtocolDeviationSeverity;
  occurredAt?: Date;
  resolutionNotes?: string;
}

export async function createProtocolDeviationService(
  input: CreateDeviationInput
) {
  const {
    trialId,
    siteId,
    participantId,
    reportedById,
    title,
    description,
    severity,
    occurredAt,
  } = input;

  const site = await prisma.site.findFirst({
    where: {
      id: siteId,
      trialId,
    },
  });

  if (!site) {
    throw new Error("Site does not belong to this trial.");
  }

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

  return prisma.$transaction(async (tx) => {
    const deviation = await tx.protocolDeviation.create({
      data: {
        trialId,
        siteId,
        participantId,
        reportedById,
        title,
        description,
        severity: severity ?? ProtocolDeviationSeverity.MINOR,
        occurredAt,
      },
    });

    await tx.auditLog.create({
      data: {
        action: AuditAction.PROTOCOL_DEVIATION_CREATED,
        performedById: reportedById,
        trialId,
        siteId,
        participantId,
        protocolDeviationId: deviation.id,
      },
    });

    return deviation;
  });
}

export async function getAllProtocolDeviationsService(
  trialId: string
) {
  return prisma.protocolDeviation.findMany({
    where: {
      trialId,
    },
    include: {
      site: true,
      participant: true,
      reportedBy: {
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

export async function getProtocolDeviationByIdService(
  trialId: string,
  deviationId: string
) {
  const deviation = await prisma.protocolDeviation.findFirst({
    where: {
      id: deviationId,
      trialId,
    },
    include: {
      site: true,
      participant: true,
      reportedBy: {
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

  if (!deviation) {
    throw new Error("Protocol deviation not found.");
  }

  return deviation;
}

export async function updateProtocolDeviationService(
  trialId: string,
  deviationId: string,
  input: UpdateDeviationInput,
  userId: string
) {
  const existing = await prisma.protocolDeviation.findFirst({
    where: {
      id: deviationId,
      trialId,
    },
  });

  if (!existing) {
    throw new Error("Protocol deviation not found.");
  }

  if (existing.status === ProtocolDeviationStatus.CLOSED) {
    throw new Error("Closed protocol deviations cannot be updated.");
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.protocolDeviation.update({
      where: {
        id: deviationId,
      },
      data: {
        title: input.title,
        description: input.description,
        severity: input.severity,
        occurredAt: input.occurredAt,
        resolutionNotes: input.resolutionNotes,
      },
    });

    await tx.auditLog.create({
      data: {
        action: AuditAction.PROTOCOL_DEVIATION_UPDATED,
        performedById: userId,
        trialId,
        siteId: existing.siteId,
        participantId: existing.participantId,
        protocolDeviationId: deviationId,
      },
    });

    return updated;
  });
}

export async function changeProtocolDeviationStatusService(
  trialId: string,
  deviationId: string,
  newStatus: ProtocolDeviationStatus,
  userId: string
) {
  const existing = await prisma.protocolDeviation.findFirst({
    where: {
      id: deviationId,
      trialId,
    },
  });

  if (!existing) {
    throw new Error("Protocol deviation not found.");
  }

  if (existing.status === ProtocolDeviationStatus.CLOSED) {
    throw new Error("Closed protocol deviations cannot be changed.");
  }

  const validTransitions: Record<
    ProtocolDeviationStatus,
    ProtocolDeviationStatus[]
  > = {
    OPEN: [ProtocolDeviationStatus.UNDER_REVIEW],
    UNDER_REVIEW: [ProtocolDeviationStatus.RESOLVED],
    RESOLVED: [ProtocolDeviationStatus.CLOSED],
    CLOSED: [],
  };

  if (!validTransitions[existing.status].includes(newStatus)) {
    throw new Error(
      `Invalid status transition from ${existing.status} to ${newStatus}.`
    );
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.protocolDeviation.update({
      where: {
        id: deviationId,
      },
      data: {
        status: newStatus,
        resolvedAt:
          newStatus === ProtocolDeviationStatus.RESOLVED ||
          newStatus === ProtocolDeviationStatus.CLOSED
            ? new Date()
            : undefined,
      },
    });

    await tx.auditLog.create({
      data: {
        action: AuditAction.PROTOCOL_DEVIATION_STATUS_CHANGED,
        performedById: userId,
        trialId,
        siteId: existing.siteId,
        participantId: existing.participantId,
        protocolDeviationId: deviationId,
        reason: `Status changed from ${existing.status} to ${newStatus}`,
      },
    });

    return updated;
  });
}