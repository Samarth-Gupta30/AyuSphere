import prisma from "../utils/prisma.js";

interface GetAuditLogsInput {
  trialId?: string;
  studyId?: string;
  action?: string;
  performedById?: string;
}

export async function getAuditLogsService(
  input: GetAuditLogsInput = {}
) {
  const {
    trialId,
    studyId,
    action,
    performedById,
  } = input;

  return prisma.auditLog.findMany({
    where: {
      ...(trialId && { trialId }),
      ...(studyId && { studyId }),
      ...(action && { action: action as any }),
      ...(performedById && { performedById }),
    },

    include: {
      performedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },

      study: {
        select: {
          id: true,
          title: true,
        },
      },

      trial: {
        select: {
          id: true,
          title: true,
        },
      },

      site: {
        select: {
          id: true,
          name: true,
        },
      },

      participant: {
  select: {
    id: true,
    participantCode: true,
  },
},

     visit: {
  select: {
    id: true,
    visitName: true,
    visitNumber: true,
  },
},


      milestone: {
        select: {
          id: true,
          name: true,
        },
      },

      monitoringVisit: {
        select: {
          id: true,
        },
      },

      protocolDeviation: {
        select: {
          id: true,
          title: true,
        },
      },

      dataQuery: {
        select: {
          id: true,
        },
      },

     safetyEvent: {
  select: {
    id: true,
    title: true,
  },
},
    },

    orderBy: {
      timestamp: "desc",
    },
  });
}