import prisma from "../utils/prisma.js";
import {AuditAction,Role,SafetyEventSeverity,SafetyEventStatus,} from "@prisma/client";

interface CreateSafetyEventInput {
  trialId: string;
  siteId: string;
  participantId: string;
  reportedById: string;
  title: string;
  description: string;
  severity?: SafetyEventSeverity;
  isSerious?: boolean;
  occurredAt: Date;
  followUpNotes?: string;
}

interface UpdateSafetyEventInput {
  title?: string;
  description?: string;
  severity?: SafetyEventSeverity;
  isSerious?: boolean;
  occurredAt?: Date;
  followUpNotes?: string;
  resolutionNotes?: string;
}

function validateStatusTransition(
  currentStatus: SafetyEventStatus,
  newStatus: SafetyEventStatus
) {
  const validTransitions: Record<
    SafetyEventStatus,
    SafetyEventStatus[]
  > = {
    OPEN: ["UNDER_REVIEW", "CLOSED"],
    UNDER_REVIEW: ["RESOLVED", "CLOSED"],
    RESOLVED: ["CLOSED"],
    CLOSED: [],
  };

  if (!validTransitions[currentStatus].includes(newStatus)) {
    throw new Error(
      `Invalid status transition from ${currentStatus} to ${newStatus}.`
    );
  }
}

async function validateTrialSiteParticipant(
  trialId: string,
  siteId: string,
  participantId: string
) {
  const trial = await prisma.trial.findUnique({
    where: {
      id: trialId,
    },
  });

  if (!trial) {
    throw new Error("Trial not found.");
  }

  const site = await prisma.site.findUnique({
    where: {
      id: siteId,
    },
  });

  if (!site) {
    throw new Error("Site not found.");
  }

  if (site.trialId !== trialId) {
    throw new Error("Site does not belong to the specified trial.");
  }

  const participant = await prisma.participant.findUnique({
    where: {
      id: participantId,
    },
  });

  if (!participant) {
    throw new Error("Participant not found.");
  }

  if (participant.trialId !== trialId) {
    throw new Error("Participant does not belong to the specified trial.");
  }

  if (participant.siteId !== siteId) {
    throw new Error("Participant does not belong to the specified site.");
  }

  return {
    trial,
    site,
    participant,
  };
}

// ============================================================
// CREATE SAFETY EVENT
// ============================================================

export async function createSafetyEventService(
  input: CreateSafetyEventInput
) {
  const {
    trialId,
    siteId,
    participantId,
    reportedById,
    title,
    description,
    severity = SafetyEventSeverity.MILD,
    isSerious = false,
    occurredAt,
    followUpNotes,
  } = input;

  if (!title?.trim()) {
    throw new Error("Title is required.");
  }

  if (!description?.trim()) {
    throw new Error("Description is required.");
  }

  await validateTrialSiteParticipant(
    trialId,
    siteId,
    participantId
  );

  const reporter = await prisma.user.findUnique({
    where: {
      id: reportedById,
    },
  });

  if (!reporter) {
    throw new Error("Reporting user not found.");
  }

  if (
    reporter.role !== Role.ADMIN &&
    reporter.role !== Role.COORDINATOR
  ) {
    throw new Error(
      "Only ADMIN or COORDINATOR can report a safety event."
    );
  }

  const safetyEvent = await prisma.$transaction(async (tx) => {
    const createdEvent = await tx.safetyEvent.create({
      data: {
        trialId,
        siteId,
        participantId,
        reportedById,
        title: title.trim(),
        description: description.trim(),
        severity,
        isSerious,
        occurredAt,
        followUpNotes: followUpNotes?.trim() || undefined,
      },
      include: {
        trial: true,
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
    });

    await tx.auditLog.create({
      data: {
        action: AuditAction.SAFETY_EVENT_CREATED,
        performedById: reportedById,
        trialId,
        siteId,
        participantId,
        safetyEventId: createdEvent.id,
      },
    });

    return createdEvent;
  });

  return safetyEvent;
}

// ============================================================
// GET ALL SAFETY EVENTS
// ============================================================

export async function getAllSafetyEventsService(
  trialId: string
) {
  const trial = await prisma.trial.findUnique({
    where: {
      id: trialId,
    },
  });

  if (!trial) {
    throw new Error("Trial not found.");
  }

  return prisma.safetyEvent.findMany({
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

// ============================================================
// GET SAFETY EVENT BY ID
// ============================================================

export async function getSafetyEventByIdService(
  trialId: string,
  safetyEventId: string
) {
  const safetyEvent = await prisma.safetyEvent.findUnique({
    where: {
      id: safetyEventId,
    },
    include: {
      trial: true,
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

  if (!safetyEvent) {
    throw new Error("Safety event not found.");
  }

  if (safetyEvent.trialId !== trialId) {
    throw new Error(
      "Safety event does not belong to the specified trial."
    );
  }

  return safetyEvent;
}

// ============================================================
// UPDATE SAFETY EVENT
// ============================================================

export async function updateSafetyEventService(
  trialId: string,
  safetyEventId: string,
  userId: string,
  input: UpdateSafetyEventInput
) {
  const existingEvent = await prisma.safetyEvent.findUnique({
    where: {
      id: safetyEventId,
    },
  });

  if (!existingEvent) {
    throw new Error("Safety event not found.");
  }

  if (existingEvent.trialId !== trialId) {
    throw new Error(
      "Safety event does not belong to the specified trial."
    );
  }

  if (existingEvent.status === SafetyEventStatus.CLOSED) {
    throw new Error("Closed safety events cannot be updated.");
  }

  if (
    input.title !== undefined &&
    !input.title.trim()
  ) {
    throw new Error("Title cannot be empty.");
  }

  if (
    input.description !== undefined &&
    !input.description.trim()
  ) {
    throw new Error("Description cannot be empty.");
  }

  const updatedEvent = await prisma.$transaction(async (tx) => {
    const event = await tx.safetyEvent.update({
      where: {
        id: safetyEventId,
      },
      data: {
        ...(input.title !== undefined && {
          title: input.title.trim(),
        }),

        ...(input.description !== undefined && {
          description: input.description.trim(),
        }),

        ...(input.severity !== undefined && {
          severity: input.severity,
        }),

        ...(input.isSerious !== undefined && {
          isSerious: input.isSerious,
        }),

        ...(input.occurredAt !== undefined && {
          occurredAt: input.occurredAt,
        }),

        ...(input.followUpNotes !== undefined && {
          followUpNotes:
            input.followUpNotes.trim() || null,
        }),

        ...(input.resolutionNotes !== undefined && {
          resolutionNotes:
            input.resolutionNotes.trim() || null,
        }),
      },
      include: {
        trial: true,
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
    });

    await tx.auditLog.create({
      data: {
        action: AuditAction.SAFETY_EVENT_UPDATED,
        performedById: userId,
        trialId,
        siteId: event.siteId,
        participantId: event.participantId,
        safetyEventId: event.id,
      },
    });

    return event;
  });

  return updatedEvent;
}

// ============================================================
// CHANGE STATUS
// ============================================================

export async function changeSafetyEventStatusService(
  trialId: string,
  safetyEventId: string,
  userId: string,
  newStatus: SafetyEventStatus,
  resolutionNotes?: string
) {
  const existingEvent = await prisma.safetyEvent.findUnique({
    where: {
      id: safetyEventId,
    },
  });

  if (!existingEvent) {
    throw new Error("Safety event not found.");
  }

  if (existingEvent.trialId !== trialId) {
    throw new Error(
      "Safety event does not belong to the specified trial."
    );
  }

  validateStatusTransition(
    existingEvent.status,
    newStatus
  );

  if (
    newStatus === SafetyEventStatus.RESOLVED &&
    !resolutionNotes?.trim()
  ) {
    throw new Error(
      "Resolution notes are required when resolving a safety event."
    );
  }

  const isResolved =
    newStatus === SafetyEventStatus.RESOLVED;

  const isClosed =
    newStatus === SafetyEventStatus.CLOSED;

  const updatedEvent = await prisma.$transaction(async (tx) => {
    const event = await tx.safetyEvent.update({
      where: {
        id: safetyEventId,
      },
      data: {
        status: newStatus,

        ...(resolutionNotes !== undefined && {
          resolutionNotes:
            resolutionNotes.trim() || null,
        }),

        ...(isResolved && {
          resolvedAt: new Date(),
        }),
      },
      include: {
        trial: true,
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
    });

    let auditAction: AuditAction =
      AuditAction.SAFETY_EVENT_STATUS_CHANGED;

    if (isResolved) {
      auditAction = AuditAction.SAFETY_EVENT_RESOLVED;
    } else if (isClosed) {
      auditAction = AuditAction.SAFETY_EVENT_CLOSED;
    }

    await tx.auditLog.create({
      data: {
        action: auditAction,
        performedById: userId,
        trialId,
        siteId: event.siteId,
        participantId: event.participantId,
        safetyEventId: event.id,
      },
    });

    return event;
  });

  return updatedEvent;
}