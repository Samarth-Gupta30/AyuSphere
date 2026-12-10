import prisma from "../utils/prisma.js";

interface CreateVisitInput {
  trialId: string;
  participantId: string;
  visitName: string;
  visitNumber: number;
  scheduledDate: Date;
  notes?: string;
  performedById: string;
}

interface GetParticipantVisitsInput {
  trialId: string;
  participantId: string;
}

interface GetVisitInput {
  trialId: string;
  participantId: string;
  visitId: string;
}

interface UpdateVisitInput {
  trialId: string;
  participantId: string;
  visitId: string;
  visitName?: string;
  visitNumber?: number;
  scheduledDate?: Date;
  notes?: string | null;
  performedById: string;
}

interface UpdateVisitStatusInput {
  trialId: string;
  participantId: string;
  visitId: string;
  status:
    | "SCHEDULED"
    | "COMPLETED"
    | "MISSED"
    | "CANCELLED";
  performedById: string;
}


export async function createVisit(input: CreateVisitInput) {
  const {
    trialId,
    participantId,
    visitName,
    visitNumber,
    scheduledDate,
    notes,
    performedById,
  } = input;

  if (!visitName.trim()) {
    throw new Error("Visit name is required");
  }

  if (visitNumber <= 0) {
    throw new Error("Visit number must be greater than 0");
  }

  if (isNaN(scheduledDate.getTime())) {
    throw new Error("Invalid scheduled date");
  }

  const participant = await prisma.participant.findFirst({
    where: {
      id: participantId,
      trialId,
    },
    select: {
      id: true,
      trialId: true,
      status: true,
    },
  });

  if (!participant) {
    throw new Error("Participant not found in this Trial");
  }

  if (participant.status !== "ENROLLED") {
    throw new Error(
      "Visits can only be created for enrolled participants"
    );
  }

  return prisma.$transaction(async (tx) => {
    const createdVisit = await tx.visit.create({
      data: {
        trialId,
        participantId,
        visitName: visitName.trim(),
        visitNumber,
        scheduledDate,
        notes: notes?.trim() || null,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "VISIT_CREATED",
        performedById,
        trialId,
        participantId,
        visitId: createdVisit.id,
      },
    });

    return createdVisit;
  });
}

export async function getParticipantVisits(
  input: GetParticipantVisitsInput
) {
  const {
    trialId,
    participantId,
  } = input;

  const participant = await prisma.participant.findFirst({
    where: {
      id: participantId,
      trialId,
    },
    select: {
      id: true,
    },
  });

  if (!participant) {
    throw new Error("Participant not found in this Trial");
  }

  return prisma.visit.findMany({
    where: {
      trialId,
      participantId,
    },
    orderBy: [
      {
        visitNumber: "asc",
      },
      {
        scheduledDate: "asc",
      },
    ],
  });
}

export async function getVisit(input: GetVisitInput) {
  const {
    trialId,
    participantId,
    visitId,
  } = input;

  const visit = await prisma.visit.findFirst({
    where: {
      id: visitId,
      trialId,
      participantId,
    },
  });

  if (!visit) {
    throw new Error("Visit not found");
  }

  return visit;
}

export async function updateVisit(input: UpdateVisitInput) {
  const {
    trialId,
    participantId,
    visitId,
    visitName,
    visitNumber,
    scheduledDate,
    notes,
    performedById,
  } = input;

  const existingVisit = await prisma.visit.findFirst({
    where: {
      id: visitId,
      trialId,
      participantId,
    },
  });

  if (!existingVisit) {
    throw new Error("Visit not found");
  }

  if (
    visitName !== undefined &&
    !visitName.trim()
  ) {
    throw new Error("Visit name is required");
  }

  if (
    visitNumber !== undefined &&
    visitNumber <= 0
  ) {
    throw new Error(
      "Visit number must be greater than 0"
    );
  }

  if (
    scheduledDate !== undefined &&
    isNaN(scheduledDate.getTime())
  ) {
    throw new Error("Invalid scheduled date");
  }

  if (existingVisit.status !== "SCHEDULED") {
    throw new Error(
      "Only scheduled visits can be updated"
    );
  }

  return prisma.$transaction(async (tx) => {
    const updatedVisit = await tx.visit.update({
      where: {
        id: visitId,
      },
      data: {
        ...(visitName !== undefined && {
          visitName: visitName.trim(),
        }),

        ...(visitNumber !== undefined && {
          visitNumber,
        }),

        ...(scheduledDate !== undefined && {
          scheduledDate,
        }),

        ...(notes !== undefined && {
  notes: notes === null ? null : notes.trim() || null,
}),
      },
    });

    await tx.auditLog.create({
      data: {
        action: "VISIT_UPDATED",
        performedById,
        trialId,
        participantId,
        visitId,
      },
    });

    return updatedVisit;
  });
}

export async function updateVisitStatus(
  input: UpdateVisitStatusInput
) {
  const {
    trialId,
    participantId,
    visitId,
    status,
    performedById,
  } = input;

  const existingVisit = await prisma.visit.findFirst({
    where: {
      id: visitId,
      trialId,
      participantId,
    },
  });

  if (!existingVisit) {
    throw new Error("Visit not found");
  }

  if (existingVisit.status !== "SCHEDULED") {
    throw new Error(
      "Only scheduled visits can have their status changed"
    );
  }

  const actualDate =
    status === "COMPLETED"
      ? new Date()
      : null;

  return prisma.$transaction(async (tx) => {
    const updatedVisit = await tx.visit.update({
      where: {
        id: visitId,
      },
      data: {
        status,
        actualDate,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "VISIT_STATUS_CHANGED",
        performedById,
        trialId,
        participantId,
        visitId,
      },
    });

    return updatedVisit;
  });
}