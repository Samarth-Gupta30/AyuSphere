import prisma from "../utils/prisma.js";

export const getTrialDashboardService = async (trialId: string) => {
  const now = new Date();

  // ---------------------------------------------------------
  // 1. Verify trial exists
  // ---------------------------------------------------------

  const trial = await prisma.trial.findUnique({
    where: {
      id: trialId,
    },
    select: {
      id: true,
      trialCode: true,
      title: true,
      status: true,
      targetParticipants: true,
      recruitmentTarget: true,
      startDate: true,
      createdAt: true,
    },
  });

  if (!trial) {
    throw new Error("Trial not found");
  }

  // ---------------------------------------------------------
  // 2. Fetch all dashboard aggregations in parallel
  // ---------------------------------------------------------

  const [
    siteCount,
    participantCount,
    visitCount,
    milestoneCount,
    monitoringVisitCount,
    protocolDeviationCount,
    dataQueryCount,
    safetyEventCount,

    participantStatus,
    visitStatus,
    milestoneStatus,
    monitoringVisitStatus,
    protocolDeviationStatus,
    protocolDeviationSeverity,
    dataQueryStatus,
    dataQueryPriority,
    safetyEventStatus,
    safetyEventSeverity,

    sites,
    overdueVisits,
    overdueMilestones,
  ] = await Promise.all([
    // Basic counts
    prisma.site.count({
      where: {
        trialId,
      },
    }),

    prisma.participant.count({
      where: {
        trialId,
      },
    }),

    prisma.visit.count({
      where: {
        trialId,
      },
    }),

    prisma.milestone.count({
      where: {
        trialId,
      },
    }),

    prisma.monitoringVisit.count({
      where: {
        trialId,
      },
    }),

    prisma.protocolDeviation.count({
      where: {
        trialId,
      },
    }),

    prisma.dataQuery.count({
      where: {
        trialId,
      },
    }),

    prisma.safetyEvent.count({
      where: {
        trialId,
      },
    }),

    // -------------------------------------------------------
    // Participant status
    // -------------------------------------------------------

    prisma.participant.groupBy({
      by: ["status"],
      where: {
        trialId,
      },
      _count: {
        _all: true,
      },
    }),

    // -------------------------------------------------------
    // Visit status
    // -------------------------------------------------------

    prisma.visit.groupBy({
      by: ["status"],
      where: {
        trialId,
      },
      _count: {
        _all: true,
      },
    }),

    // -------------------------------------------------------
    // Milestone status
    // -------------------------------------------------------

    prisma.milestone.groupBy({
      by: ["status"],
      where: {
        trialId,
      },
      _count: {
        _all: true,
      },
    }),

    // -------------------------------------------------------
    // Monitoring visit status
    // -------------------------------------------------------

    prisma.monitoringVisit.groupBy({
      by: ["status"],
      where: {
        trialId,
      },
      _count: {
        _all: true,
      },
    }),

    // -------------------------------------------------------
    // Protocol deviation status
    // -------------------------------------------------------

    prisma.protocolDeviation.groupBy({
      by: ["status"],
      where: {
        trialId,
      },
      _count: {
        _all: true,
      },
    }),

    // Protocol deviation severity
    prisma.protocolDeviation.groupBy({
      by: ["severity"],
      where: {
        trialId,
      },
      _count: {
        _all: true,
      },
    }),

    // -------------------------------------------------------
    // Data query status
    // -------------------------------------------------------

    prisma.dataQuery.groupBy({
      by: ["status"],
      where: {
        trialId,
      },
      _count: {
        _all: true,
      },
    }),

    // Data query priority
    prisma.dataQuery.groupBy({
      by: ["priority"],
      where: {
        trialId,
      },
      _count: {
        _all: true,
      },
    }),

    // -------------------------------------------------------
    // Safety event status
    // -------------------------------------------------------

    prisma.safetyEvent.groupBy({
      by: ["status"],
      where: {
        trialId,
      },
      _count: {
        _all: true,
      },
    }),

    // Safety event severity
    prisma.safetyEvent.groupBy({
      by: ["severity"],
      where: {
        trialId,
      },
      _count: {
        _all: true,
      },
    }),

    // -------------------------------------------------------
    // Sites + participant counts
    // -------------------------------------------------------

    prisma.site.findMany({
      where: {
        trialId,
      },
      select: {
        id: true,
        name: true,
        city: true,
        status: true,
        _count: {
          select: {
            participants: true,
            monitoringVisits: true,
            protocolDeviations: true,
            dataQueries: true,
            safetyEvents: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    }),

    // -------------------------------------------------------
    // Overdue visits
    // -------------------------------------------------------

    prisma.visit.count({
      where: {
        trialId,
        status: "SCHEDULED",
        scheduledDate: {
          lt: now,
        },
      },
    }),

    // -------------------------------------------------------
    // Overdue milestones
    // -------------------------------------------------------

    prisma.milestone.count({
      where: {
        trialId,
        plannedDate: {
          lt: now,
        },
        status: {
          notIn: ["COMPLETED", "CANCELLED"],
        },
      },
    }),
  ]);

  // ---------------------------------------------------------
  // 3. Convert groupBy results into easy frontend objects
  // ---------------------------------------------------------

  const participantStatusSummary = Object.fromEntries(
    participantStatus.map((item) => [
      item.status,
      item._count._all,
    ])
  );

  const visitStatusSummary = Object.fromEntries(
    visitStatus.map((item) => [
      item.status,
      item._count._all,
    ])
  );

  const milestoneStatusSummary = Object.fromEntries(
    milestoneStatus.map((item) => [
      item.status,
      item._count._all,
    ])
  );

  const monitoringVisitStatusSummary = Object.fromEntries(
    monitoringVisitStatus.map((item) => [
      item.status,
      item._count._all,
    ])
  );

  const protocolDeviationStatusSummary = Object.fromEntries(
    protocolDeviationStatus.map((item) => [
      item.status,
      item._count._all,
    ])
  );

  const protocolDeviationSeveritySummary = Object.fromEntries(
    protocolDeviationSeverity.map((item) => [
      item.severity,
      item._count._all,
    ])
  );

  const dataQueryStatusSummary = Object.fromEntries(
    dataQueryStatus.map((item) => [
      item.status,
      item._count._all,
    ])
  );

  const dataQueryPrioritySummary = Object.fromEntries(
    dataQueryPriority.map((item) => [
      item.priority,
      item._count._all,
    ])
  );

  const safetyEventStatusSummary = Object.fromEntries(
    safetyEventStatus.map((item) => [
      item.status,
      item._count._all,
    ])
  );

  const safetyEventSeveritySummary = Object.fromEntries(
    safetyEventSeverity.map((item) => [
      item.severity,
      item._count._all,
    ])
  );

  // ---------------------------------------------------------
  // 4. Recruitment calculation
  // ---------------------------------------------------------

  const enrolledParticipants =
    participantStatusSummary.ENROLLED ?? 0;

  const completedParticipants =
    participantStatusSummary.COMPLETED ?? 0;

  const withdrawnParticipants =
    participantStatusSummary.WITHDRAWN ?? 0;

  const recruitmentTarget = trial.recruitmentTarget;

  const recruitmentPercentage =
    recruitmentTarget > 0
      ? Number(
          (
            (enrolledParticipants / recruitmentTarget) *
            100
          ).toFixed(2)
        )
      : 0;

  // ---------------------------------------------------------
  // 5. Open issue calculations
  // ---------------------------------------------------------

  const openProtocolDeviations =
    (protocolDeviationStatusSummary.OPEN ?? 0) +
    (protocolDeviationStatusSummary.UNDER_REVIEW ?? 0);

  const openDataQueries =
    (dataQueryStatusSummary.OPEN ?? 0) +
    (dataQueryStatusSummary.ANSWERED ?? 0);

  const openSafetyEvents =
    (safetyEventStatusSummary.OPEN ?? 0) +
    (safetyEventStatusSummary.UNDER_REVIEW ?? 0);

  const seriousSafetyEvents = await prisma.safetyEvent.count({
    where: {
      trialId,
      isSerious: true,
    },
  });

  // ---------------------------------------------------------
  // 6. Site performance
  // ---------------------------------------------------------

  const sitePerformance = sites.map((site) => ({
    siteId: site.id,
    name: site.name,
    city: site.city,
    status: site.status,

    participants: site._count.participants,

    monitoringVisits: site._count.monitoringVisits,

    protocolDeviations: site._count.protocolDeviations,

    dataQueries: site._count.dataQueries,

    safetyEvents: site._count.safetyEvents,
  }));

  // ---------------------------------------------------------
  // 7. Final dashboard response
  // ---------------------------------------------------------

  return {
    trial: {
      id: trial.id,
      trialCode: trial.trialCode,
      title: trial.title,
      status: trial.status,
      targetParticipants: trial.targetParticipants,
      recruitmentTarget: trial.recruitmentTarget,
      startDate: trial.startDate,
      createdAt: trial.createdAt,
    },

    overview: {
      sites: siteCount,
      participants: participantCount,
      visits: visitCount,
      milestones: milestoneCount,
      monitoringVisits: monitoringVisitCount,
      protocolDeviations: protocolDeviationCount,
      dataQueries: dataQueryCount,
      safetyEvents: safetyEventCount,
    },

    recruitment: {
      target: recruitmentTarget,
      enrolled: enrolledParticipants,
      completed: completedParticipants,
      withdrawn: withdrawnParticipants,
      percentage: recruitmentPercentage,
    },

    participants: {
      total: participantCount,
      byStatus: participantStatusSummary,
    },

    visits: {
      total: visitCount,
      byStatus: visitStatusSummary,
      overdue: overdueVisits,
    },

    milestones: {
      total: milestoneCount,
      byStatus: milestoneStatusSummary,
      overdue: overdueMilestones,
    },

    monitoring: {
      total: monitoringVisitCount,
      byStatus: monitoringVisitStatusSummary,
    },

    protocolDeviations: {
      total: protocolDeviationCount,
      open: openProtocolDeviations,
      byStatus: protocolDeviationStatusSummary,
      bySeverity: protocolDeviationSeveritySummary,
    },

    dataQueries: {
      total: dataQueryCount,
      open: openDataQueries,
      byStatus: dataQueryStatusSummary,
      byPriority: dataQueryPrioritySummary,
    },

    safetyEvents: {
      total: safetyEventCount,
      open: openSafetyEvents,
      serious: seriousSafetyEvents,
      byStatus: safetyEventStatusSummary,
      bySeverity: safetyEventSeveritySummary,
    },

    sites: sitePerformance,

    generatedAt: now,
  };
};

