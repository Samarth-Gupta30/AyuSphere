import prisma from "../utils/prisma.js";
import { Prisma } from "@prisma/client";

/* 
   VALIDATE MILESTONE MANAGER
   ========================================================= */

async function validateMilestoneManager(
  tx: Prisma.TransactionClient,
  userId: string
) {
  const user = await tx.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      role: true,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  if (user.role !== "ADMIN" && user.role !== "COORDINATOR") {
    throw new Error(
      "Only Admin or Coordinator can manage milestones"
    );
  }

  return user;
}

/* =========================================================
   VALIDATE RESPONSIBLE USER
   ========================================================= */

async function validateResponsibleUser(
  tx: Prisma.TransactionClient,
  trialId: string,
  responsibleId: string
) {
  const responsibleUser = await tx.user.findUnique({
    where: {
      id: responsibleId,
    },
    select: {
      id: true,
      role: true,
    },
  });

  if (!responsibleUser) {
    throw new Error("Responsible user not found");
  }

  /*
   * ADMIN has system-wide authority.
   * Admin does NOT need to be a TrialMember.
   */
  if (responsibleUser.role === "ADMIN") {
    return;
  }

  /*
   * Only Coordinator can be responsible besides Admin.
   */
  if (responsibleUser.role !== "COORDINATOR") {
    throw new Error(
      "Only Admin or Coordinator can be responsible for a milestone"
    );
  }

  /*
   * Coordinator must belong to this Trial.
   */
  const isTrialMember = await tx.trialMember.findUnique({
    where: {
      trialId_userId: {
        trialId,
        userId: responsibleId,
      },
    },
  });

  if (!isTrialMember) {
    throw new Error(
      "Coordinator must be a member of this trial"
    );
  }
}

/* =========================================================
   CREATE MANUAL MILESTONE
   ========================================================= */

export async function createMilestone(
  trialId: string,
  userId: string,
  data: {
    name: string;
    description?: string;
    type: string;
    plannedDate?: string;
    responsibleId?: string;
  }
) {
  return await prisma.$transaction(async (tx) => {
    // Validate creator
    await validateMilestoneManager(tx, userId);

    // Check Trial
    const trial = await tx.trial.findUnique({
      where: {
        id: trialId,
      },
    });

    if (!trial) {
      throw new Error("Trial not found");
    }

    // Validate name
    if (!data.name || data.name.trim().length === 0) {
      throw new Error("Milestone name is required");
    }

    // Validate planned date
    let plannedDate: Date | undefined;

    if (data.plannedDate) {
      plannedDate = new Date(data.plannedDate);

      if (isNaN(plannedDate.getTime())) {
        throw new Error("Invalid plannedDate");
      }
    }

    // Validate responsible user if supplied
    if (data.responsibleId) {
      await validateResponsibleUser(
        tx,
        trialId,
        data.responsibleId
      );
    }

    /*
     * IMPORTANT:
     * This is a manual API.
     * source is NEVER accepted from the client.
     */
    const milestone = await tx.milestone.create({
      data: {
        trialId,

        name: data.name.trim(),

        description: data.description?.trim() || undefined,

        type: data.type as any,

        status: "PLANNED",

        source: "MANUAL",

        plannedDate,

        responsibleId: data.responsibleId || undefined,

        createdById: userId,
      },
    });

    // Audit Log
    await tx.auditLog.create({
      data: {
        action: "MILESTONE_CREATED",

        performedById: userId,

        trialId,

        milestoneId: milestone.id,

        reason: `Milestone "${milestone.name}" created`,
      },
    });

    return milestone;
  });
}

/* =========================================================
   GET ALL MILESTONES
   ========================================================= */

export async function getAllMilestones(
  trialId: string
) {
  const trial = await prisma.trial.findUnique({
    where: {
      id: trialId,
    },
  });

  if (!trial) {
    throw new Error("Trial not found");
  }

  return await prisma.milestone.findMany({
    where: {
      trialId,
    },

    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },

      responsible: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },

    orderBy: [
      {
        plannedDate: "asc",
      },
      {
        createdAt: "asc",
      },
    ],
  });
}

/* =========================================================
   GET MILESTONE BY ID
   ========================================================= */

export async function getMilestoneById(
  trialId: string,
  milestoneId: string
) {
  const milestone = await prisma.milestone.findFirst({
    where: {
      id: milestoneId,
      trialId,
    },

    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },

      responsible: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });

  if (!milestone) {
    throw new Error("Milestone not found");
  }

  return milestone;
}

/* =========================================================
   UPDATE MILESTONE DETAILS
   ========================================================= */

export async function updateMilestone(
  trialId: string,
  milestoneId: string,
  userId: string,
  data: {
    name?: string;
    description?: string;
    type?: string;
    plannedDate?: string | null;
    responsibleId?: string | null;
  }
) {
  return await prisma.$transaction(async (tx) => {
    // Validate manager
    await validateMilestoneManager(tx, userId);

    // Find milestone inside this Trial
    const milestone = await tx.milestone.findFirst({
      where: {
        id: milestoneId,
        trialId,
      },
    });

    if (!milestone) {
      throw new Error("Milestone not found");
    }

    /*
     * Automatic milestones are system-generated.
     * They cannot be manually edited.
     */
    if (milestone.source === "AUTOMATIC") {
      throw new Error(
        "Automatic milestones cannot be manually updated"
      );
    }

    /*
     * Terminal milestones cannot be modified.
     */
    if (
      milestone.status === "COMPLETED" ||
      milestone.status === "CANCELLED"
    ) {
      throw new Error(
        "Completed or cancelled milestones cannot be updated"
      );
    }

    // Validate name
    if (
      data.name !== undefined &&
      data.name.trim().length === 0
    ) {
      throw new Error("Milestone name cannot be empty");
    }

    // Validate planned date
    let plannedDate:
      | Date
      | null
      | undefined = undefined;

    if (data.plannedDate !== undefined) {
      if (data.plannedDate === null) {
        plannedDate = null;
      } else {
        plannedDate = new Date(data.plannedDate);

        if (isNaN(plannedDate.getTime())) {
          throw new Error("Invalid plannedDate");
        }
      }
    }

    // Validate responsible user
    if (data.responsibleId !== undefined) {
      /*
       * null means remove the responsible user.
       */
      if (data.responsibleId !== null) {
        await validateResponsibleUser(
          tx,
          trialId,
          data.responsibleId
        );
      }
    }

    const updatedMilestone = await tx.milestone.update({
      where: {
        id: milestoneId,
      },

      data: {
        ...(data.name !== undefined && {
          name: data.name.trim(),
        }),

        ...(data.description !== undefined && {
          description:
            data.description.trim() || null,
        }),

        ...(data.type !== undefined && {
          type: data.type as any,
        }),

        ...(data.plannedDate !== undefined && {
          plannedDate,
        }),

        ...(data.responsibleId !== undefined && {
          responsibleId: data.responsibleId,
        }),
      },
    });

    // Audit Log
    await tx.auditLog.create({
      data: {
        action: "MILESTONE_UPDATED",

        performedById: userId,

        trialId,

        milestoneId,

        reason: `Milestone "${updatedMilestone.name}" updated`,
      },
    });

    return updatedMilestone;
  });
}

/* =========================================================
   UPDATE MILESTONE STATUS
   ========================================================= */

export async function updateMilestoneStatus(
  trialId: string,
  milestoneId: string,
  userId: string,
  newStatus: string
) {
  return await prisma.$transaction(async (tx) => {
    // Validate manager
    await validateMilestoneManager(tx, userId);

    // Find milestone
    const milestone = await tx.milestone.findFirst({
      where: {
        id: milestoneId,
        trialId,
      },
    });

    if (!milestone) {
      throw new Error("Milestone not found");
    }

    /*
     * Automatic milestones are controlled by the system.
     */
    if (milestone.source === "AUTOMATIC") {
      throw new Error(
        "Automatic milestone status cannot be changed manually"
      );
    }

    /*
     * Terminal states are immutable.
     */
    if (
      milestone.status === "COMPLETED" ||
      milestone.status === "CANCELLED"
    ) {
      throw new Error(
        "Completed or cancelled milestones cannot be changed"
      );
    }

    /*
     * Validate transitions
     *
     * PLANNED
     *    ↓
     * IN_PROGRESS
     *    ↓
     * COMPLETED
     *
     * PLANNED → COMPLETED
     * PLANNED → CANCELLED
     * IN_PROGRESS → CANCELLED
     */

    const allowedTransitions: Record<
      string,
      string[]
    > = {
      PLANNED: [
        "IN_PROGRESS",
        "COMPLETED",
        "CANCELLED",
      ],

      IN_PROGRESS: [
        "COMPLETED",
        "CANCELLED",
      ],
    };

    const allowed =
      allowedTransitions[milestone.status];

    if (!allowed) {
      throw new Error(
        `Invalid current milestone status: ${milestone.status}`
      );
    }

    if (!allowed.includes(newStatus)) {
      throw new Error(
        `Invalid status transition: ${milestone.status} → ${newStatus}`
      );
    }

    /*
     * completedDate is generated by the server.
     */
    const completedDate =
      newStatus === "COMPLETED"
        ? new Date()
        : undefined;

    const updatedMilestone =
      await tx.milestone.update({
        where: {
          id: milestoneId,
        },

        data: {
          status: newStatus as any,

          ...(completedDate && {
            completedDate,
          }),
        },
      });

    // Audit Log
    await tx.auditLog.create({
      data: {
        action: "MILESTONE_STATUS_CHANGED",

        performedById: userId,

        trialId,

        milestoneId,

        reason: `Status changed from ${milestone.status} to ${newStatus}`,
      },
    });

    return updatedMilestone;
  });
}

export async function createAutomaticMilestone(
  trialId: string,
  userId: string,
  data: {
    name: string;
    type: string;
    description?: string;
  }
) {
  return await prisma.$transaction(async (tx) => {
    /*
     * The event that creates an automatic milestone
     * must be performed by a valid system user.
     */
    await validateMilestoneManager(tx, userId);

    // Check Trial
    const trial = await tx.trial.findUnique({
      where: {
        id: trialId,
      },
    });

    if (!trial) {
      throw new Error("Trial not found");
    }

    /*
     * Prevent duplicate automatic milestones
     * of the same type for the same Trial.
     */
    const existing = await tx.milestone.findFirst({
      where: {
        trialId,
        type: data.type as any,
        source: "AUTOMATIC",
      },
    });

    if (existing) {
      return existing;
    }

    /*
     * The triggering event has already happened,
     * therefore the automatic milestone is immediately
     * marked COMPLETED.
     */
    const milestone = await tx.milestone.create({
      data: {
        trialId,

        name: data.name,

        description: data.description,

        type: data.type as any,

        status: "COMPLETED",

        source: "AUTOMATIC",

        completedDate: new Date(),

        createdById: userId,
      },
    });

    // Automatic milestone AuditLog
    await tx.auditLog.create({
      data: {
        action: "MILESTONE_AUTOMATICALLY_CREATED",

        performedById: userId,

        trialId,

        milestoneId: milestone.id,

        reason: `Automatic milestone "${milestone.name}" created`,
      },
    });

    return milestone;
  });
}

export async function createAutomaticMilestoneTx(
  tx: Prisma.TransactionClient,
  trialId: string,
  userId: string,
  data: {
    name: string;
    type: string;
    description?: string;
  }
) {
  // Check if automatic milestone already exists
  const existing = await tx.milestone.findFirst({
    where: {
      trialId,
      type: data.type as any,
      source: "AUTOMATIC",
    },
  });

  if (existing) {
    return existing;
  }

  // Create automatic milestone
  const milestone = await tx.milestone.create({
    data: {
      trialId,

      name: data.name,

      description: data.description,

      type: data.type as any,

      status: "COMPLETED",

      source: "AUTOMATIC",

      completedDate: new Date(),

      createdById: userId,
    },
  });

  // Create AuditLog
  await tx.auditLog.create({
    data: {
      
      action: "MILESTONE_AUTOMATICALLY_CREATED",

      performedById: userId,

      trialId,

      milestoneId: milestone.id,

      reason: `Automatic milestone "${milestone.name}" created`,
    },
  });

  return milestone;
}


