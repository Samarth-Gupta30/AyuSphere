import prisma from "../utils/prisma.js";
import { notifyUser } from "./notification.service.js";
export async function getAllTrials(userId: string, role: string) {
  const where =
    role === "ADMIN"
      ? {}
      : {
          members: {
            some: {
              userId,
            },
          },
        };

  const trials = await prisma.trial.findMany({
    where,
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      trialCode: true,
      title: true,
      objective: true,
      status: true,
      targetParticipants: true,
      recruitmentTarget: true,
      startDate: true,

      principalInvestigator: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },

      study: {
        select: {
          id: true,
          studyType: true,
        },
      },
    },
  });

  return trials;
}

export async function getTrialById(trialId: string) {
  const trial = await prisma.trial.findUnique({
    where: {
      id: trialId,
    },

    select: {
      id: true,
      trialCode: true,
      title: true,
      objective: true,
      targetParticipants: true,
      recruitmentTarget: true,
      status: true,
      startDate: true,
      createdAt: true,
      updatedAt: true,

      principalInvestigator: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },

      study: {
        select: {
          id: true,
          title: true,
          objective: true,
          studyType: true,
          intervention: true,
          targetParticipants: true,
          plannedDurationMonths: true,
          expectedStartDate: true,
          plannedSites: true,
          status: true,

          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },

          reviewedBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },

      auditLogs: {
        orderBy: {
          timestamp: "desc",
        },

        select: {
          id: true,
          action: true,
          reason: true,
          timestamp: true,

          performedBy: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      },
    },
  });

  if (!trial) {
    throw new Error("Trial not found");
  }

  return trial;
}

export async function addTrialMember(
  trialId: string,
  userId: string
) {
  const trial = await prisma.trial.findUnique({
    where: {
      id: trialId,
    },
  });

  if (!trial) {
    throw new Error("Trial not found");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const existingMember = await prisma.trialMember.findUnique({
    where: {
      trialId_userId: {
        trialId,
        userId,
      },
    },
  });

  if (existingMember) {
    throw new Error(
      "User is already a member of this trial"
    );
  }

  const member = await prisma.trialMember.create({
    data: {
      trialId,
      userId,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });


await notifyUser(
  userId,
  {
    trialId,
    type: "TRIAL_ASSIGNED",
    title: "Trial assignment",
    message:
      "You have been assigned to a clinical trial.",
    entityId: trialId,
    entityType: "TRIAL",
  }
);



  return member;
}

export async function getTrialMembers(trialId: string) {
  const trial = await prisma.trial.findUnique({
    where: { id: trialId },
  });

  if (!trial) {
    throw new Error("Trial not found");
  }

  const members = await prisma.trialMember.findMany({
    where: { trialId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return members;
}

export async function removeTrialMember(trialId: string, userId: string) {
  const existingMember = await prisma.trialMember.findUnique({
    where: {
      trialId_userId: {
        trialId,
        userId,
      },
    },
  });

  if (!existingMember) {
    throw new Error("This user is not a member of this trial");
  }

  await prisma.trialMember.delete({
    where: {
      trialId_userId: {
        trialId,
        userId,
      },
    },
  });

  return { trialId, userId };
}