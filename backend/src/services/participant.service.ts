import prisma from "../utils/prisma.js";
import {  createAutomaticMilestoneTx } from "./milestone.service.js";
import {
  notifyTrialCoordinators,
} from "./notification.service.js";


interface CreateParticipantInput {
  participantCode: string;
  siteId: string;
  consentGiven?: boolean;
  consentDate?: Date;
  screeningDate?: Date;
}
interface UpdateParticipantInput {
  siteId?: string;
  consentGiven?: boolean;
  consentDate?: Date | null;
  screeningDate?: Date | null;
  enrollmentDate?: Date | null;
  withdrawalDate?: Date | null;
}

const allowedTransitions: Record<string, string[]> = {
  SCREENED: ["ELIGIBLE", "SCREEN_FAILED"],
  ELIGIBLE: ["ENROLLED"],
  ENROLLED: ["COMPLETED", "WITHDRAWN"],
  SCREEN_FAILED: [],
  WITHDRAWN: [],
  COMPLETED: [],
};
export async function createParticipant(
  trialId: string,
  userId: string,
  data: CreateParticipantInput
) {
  // 1. Check Trial exists
  const trial = await prisma.trial.findUnique({
    where: { id: trialId },
  });

  if (!trial) {
    throw new Error("Trial not found");
  }

  // 2. Check Site exists and belongs to this Trial
  const site = await prisma.site.findFirst({
    where: {
      id: data.siteId,
      trialId,
    },
  });

  if (!site) {
    throw new Error("Site not found or does not belong to this Trial");
  }

  // 3. Validate consent
  if (data.consentGiven === true && !data.consentDate) {
    throw new Error("consentDate is required when consentGiven is true");
  }

  // 4. Check duplicate participant code within Trial
  const existingParticipant = await prisma.participant.findUnique({
    where: {
      trialId_participantCode: {
        trialId,
        participantCode: data.participantCode,
      },
    },
  });

  if (existingParticipant) {
    throw new Error(
      "Participant code already exists in this Trial"
    );
  }

  // 5. Create participant + audit log in one transaction
  const participant = await prisma.$transaction(async (tx) => {
    const newParticipant = await tx.participant.create({
      data: {
        participantCode: data.participantCode,
        trialId,
        siteId: data.siteId,
        status: "SCREENED",
        consentGiven: data.consentGiven ?? false,
        consentDate: data.consentDate,
        screeningDate: data.screeningDate,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "PARTICIPANT_CREATED",
        performedById: userId,
        participantId: newParticipant.id,
        trialId,
      },
    });

    return newParticipant;
  });

  return participant;
}
export async function getParticipants(trialId: string) {
  return prisma.participant.findMany({
    where: {
      trialId,
    },
    include: {
      site: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}
export async function getParticipant(
  trialId: string,
  participantId: string
) {
  const participant = await prisma.participant.findFirst({
    where: {
      id: participantId,
      trialId,
    },
    include: {
      site: true,
      auditLogs: {
        orderBy: {
          timestamp: "desc",
        },
      },
    },
  });

  if (!participant) {
    throw new Error("Participant not found");
  }

  return participant;
}
export async function updateParticipant(
  trialId: string,
  participantId: string,
  userId: string,
  data: UpdateParticipantInput
) {
  const participant = await prisma.participant.findFirst({
    where: {
      id: participantId,
      trialId,
    },
  });

  if (!participant) {
    throw new Error("Participant not found");
  }

  // Check new Site belongs to same Trial
  if (data.siteId) {
    const site = await prisma.site.findFirst({
      where: {
        id: data.siteId,
        trialId,
      },
    });

    if (!site) {
      throw new Error(
        "Site not found or does not belong to this Trial"
      );
    }
  }

  // Consent validation
  if (
    data.consentGiven === true &&
    data.consentDate === undefined &&
    !participant.consentDate
  ) {
    throw new Error(
      "consentDate is required when consentGiven is true"
    );
  }

  const updatedParticipant = await prisma.$transaction(
    async (tx) => {
      const updated = await tx.participant.update({
        where: {
          id: participantId,
        },
        data,
      });

      await tx.auditLog.create({
        data: {
          action: "PARTICIPANT_UPDATED",
          performedById: userId,
          participantId,
          trialId,
        },
      });

      return updated;
    }
  );

  return updatedParticipant;
}

export async function changeParticipantStatus(
  trialId: string,
  participantId: string,
  userId: string,
  newStatus: string
) {
  const participant = await prisma.participant.findFirst({
    where: {
      id: participantId,
      trialId,
    },
  });

  if (!participant) {
    throw new Error("Participant not found");
  }

  const allowed = allowedTransitions[participant.status];

  if (!allowed) {
    throw new Error("Invalid current participant status");
  }

  if (!allowed.includes(newStatus)) {
    throw new Error(
      `Invalid status transition: ${participant.status} → ${newStatus}`
    );
  }

  // =====================================================
  // SET SERVER-SIDE DATES
  // =====================================================

  const dateUpdates: {
    enrollmentDate?: Date;
    withdrawalDate?: Date;
  } = {};

  if (newStatus === "ENROLLED") {
    dateUpdates.enrollmentDate = new Date();
  }

  if (newStatus === "WITHDRAWN") {
    dateUpdates.withdrawalDate = new Date();
  }

  // =====================================================
  // TRANSACTION
  // =====================================================

  const updatedParticipant = await prisma.$transaction(
    async (tx) => {

      // -------------------------------------------------
      // 1. UPDATE PARTICIPANT STATUS
      // -------------------------------------------------

      const updated = await tx.participant.update({
        where: {
          id: participantId,
        },

        data: {
          status: newStatus as any,
          ...dateUpdates,
        },
      });

      // -------------------------------------------------
      // 2. PARTICIPANT AUDIT LOG
      // -------------------------------------------------

      await tx.auditLog.create({
        data: {
          action:
            newStatus === "WITHDRAWN"
              ? "PARTICIPANT_WITHDRAWN"
              : "PARTICIPANT_STATUS_CHANGED",

          performedById: userId,

          participantId,

          trialId,

          reason:
            `Status changed from ${participant.status} to ${newStatus}`,
        },
      });

      // =================================================
      // 3. AUTOMATIC MILESTONES
      // =================================================

      if (newStatus === "ENROLLED") {

        // Count participants AFTER this participant
        // has been enrolled.
        const enrolledCount =
          await tx.participant.count({
            where: {
              trialId,
              status: "ENROLLED",
            },
          });

        // ------------------------------------------------
        // FIRST PARTICIPANT ENROLLED
        // ------------------------------------------------

        if (enrolledCount === 1) {
          await createAutomaticMilestoneTx(
            tx,
            trialId,
            userId,
            {
              name: "First Participant Enrolled",

              type: "FIRST_PARTICIPANT_ENROLLED",

              description:
                "Automatically created when the first participant was enrolled in the trial.",
            }
          );
        }

        // ------------------------------------------------
        // GET RECRUITMENT TARGET
        // ------------------------------------------------

        const trial = await tx.trial.findUnique({
          where: {
            id: trialId,
          },

          select: {
            recruitmentTarget: true,
          },
        });

        if (!trial) {
          throw new Error("Trial not found");
        }

        // ------------------------------------------------
        // RECRUITMENT TARGET REACHED
        // ------------------------------------------------

        if (
          trial.recruitmentTarget > 0 &&
          enrolledCount >= trial.recruitmentTarget
        ) {
          await createAutomaticMilestoneTx(
            tx,
            trialId,
            userId,
            {
              name: "Recruitment Target Reached",

              type: "RECRUITMENT_TARGET_REACHED",

              description:
                "Automatically created when the trial recruitment target was reached.",
            }
          );
        }
      }

      return updated;
    }
  );

  return updatedParticipant;
}

 
