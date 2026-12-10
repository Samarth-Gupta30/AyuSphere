import prisma from "../utils/prisma.js";

export async function getRecruitmentSummary(trialId: string) {
  const trial = await prisma.trial.findUnique({
    where: { id: trialId },
    select: {
      id: true,
      trialCode: true,
      recruitmentTarget: true,
    },
  });

  if (!trial) {
    throw new Error("Trial not found");
  }

  const statusCounts = await prisma.participant.groupBy({
    by: ["status"],
    where: {
      trialId,
    },
    _count: {
      _all: true,
    },
  });

  let screened = 0;
  let eligible = 0;
  let enrolled = 0;
  let screenFailed = 0;
  let withdrawn = 0;
  let completed = 0;

  for (const item of statusCounts) {
    switch (item.status) {
      case "SCREENED":
        screened = item._count._all;
        break;

      case "ELIGIBLE":
        eligible = item._count._all;
        break;

      case "ENROLLED":
        enrolled = item._count._all;
        break;

      case "SCREEN_FAILED":
        screenFailed = item._count._all;
        break;

      case "WITHDRAWN":
        withdrawn = item._count._all;
        break;

      case "COMPLETED":
        completed = item._count._all;
        break;
    }
  }

  const remaining = Math.max(
    trial.recruitmentTarget - enrolled,
    0
  );

  const progressPercentage =
    trial.recruitmentTarget > 0
      ? Number(
          ((enrolled / trial.recruitmentTarget) * 100).toFixed(2)
        )
      : 0;

  return {
    trialId: trial.id,
    trialCode: trial.trialCode,
    recruitmentTarget: trial.recruitmentTarget,

    screened,
    eligible,
    enrolled,
    screenFailed,
    withdrawn,
    completed,

    remaining,
    progressPercentage,
  };
}