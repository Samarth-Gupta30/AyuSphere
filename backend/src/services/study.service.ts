import prisma from "../utils/prisma.js";
import { notifyUser, notifyUsers } from "./notification.service.js";

interface CreateStudyInput {
  title: string;
  objective: string;
  studyType: "INTERVENTIONAL" | "OBSERVATIONAL";
  intervention?: string;
  targetParticipants: number;
  plannedDurationMonths: number;
  expectedStartDate: string;
  plannedSites: string[];
  principalInvestigatorId: string;
}

export async function createStudy(
  input: CreateStudyInput,
  createdById: string
) {
  if (!input.title?.trim()) {
    throw new Error("Study title is required");
  }

  if (!input.objective?.trim()) {
    throw new Error("Study objective is required");
  }

  if (!["INTERVENTIONAL", "OBSERVATIONAL"].includes(input.studyType)) {
    throw new Error("Invalid study type");
  }

  if (input.targetParticipants <= 0) {
    throw new Error("Target participants must be greater than 0");
  }

  if (input.plannedDurationMonths <= 0) {
    throw new Error("Planned duration must be greater than 0");
  }

  if (!Array.isArray(input.plannedSites) || input.plannedSites.length === 0) {
    throw new Error("At least one planned site is required");
  }

  const expectedStartDate = new Date(input.expectedStartDate);

  if (Number.isNaN(expectedStartDate.getTime())) {
    throw new Error("Invalid expected start date");
  }

  if (expectedStartDate < new Date()) {
    throw new Error("Expected start date cannot be in the past");
  }

  const principalInvestigator = await prisma.user.findUnique({
    where: {
      id: input.principalInvestigatorId,
    },
  });

  if (!principalInvestigator) {
    throw new Error("Principal Investigator not found");
  }

  const result = await prisma.$transaction(async (tx) => {
    const study = await tx.study.create({
      data: {
        title: input.title.trim(),
        objective: input.objective.trim(),
        studyType: input.studyType,
        intervention: input.intervention?.trim() || null,
        targetParticipants: input.targetParticipants,
        plannedDurationMonths: input.plannedDurationMonths,
        expectedStartDate,
        plannedSites: input.plannedSites,
        principalInvestigatorId: input.principalInvestigatorId,
        createdById,
        status: "DRAFT",
      },
    });

    await tx.auditLog.create({
      data: {
        action: "STUDY_CREATED",
        performedById: createdById,
        studyId: study.id,
      },
    });

    return study;
  });

  return result;
}

export async function submitStudy(
  studyId: string,
  submittedById: string
) {
  const study = await prisma.study.findUnique({
    where: { id: studyId },
  });

  if (!study) {
    throw new Error("Study not found");
  }

  if (study.status !== "DRAFT") {
    throw new Error("Only a draft study can be submitted for review");
  }

  if (!study.title.trim()) {
    throw new Error("Study title is required");
  }

  if (!study.objective.trim()) {
    throw new Error("Study objective is required");
  }

  if (study.targetParticipants <= 0) {
    throw new Error("Target participants must be greater than 0");
  }

  if (study.plannedDurationMonths <= 0) {
    throw new Error("Planned duration must be greater than 0");
  }

  if (!study.principalInvestigatorId) {
    throw new Error("Principal Investigator is required");
  }

  const result = await prisma.$transaction(async (tx) => {
    const updatedStudy = await tx.study.update({
      where: { id: studyId },
      data: { status: "UNDER_REVIEW" },
    });

    await tx.auditLog.create({
      data: {
        action: "STUDY_SUBMITTED",
        performedById: submittedById,
        studyId: study.id,
      },
    });

    return updatedStudy;
  });

  // Notify Admins
  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" },
    select: { id: true },
  });

  await notifyUsers(
    admins.map((admin) => admin.id),
    {
      trialId: undefined,
      type: "STUDY_SUBMITTED",
      title: "Study submitted for review",
      message: "A study has been submitted and requires review.",
      entityId: studyId,
      entityType: "STUDY",
    }
  );

  return result;
}

export async function approveStudy(
  studyId: string,
  reviewedById: string
) {
  const study = await prisma.study.findUnique({
    where: { id: studyId },
    include: { trial: true },
  });

  if (!study) {
    throw new Error("Study not found");
  }

  if (study.status !== "UNDER_REVIEW") {
    throw new Error("Only studies under review can be approved");
  }

  if (!study.title.trim()) {
    throw new Error("Study title is required");
  }

  if (!study.objective.trim()) {
    throw new Error("Study objective is required");
  }

  if (study.targetParticipants <= 0) {
    throw new Error("Target participants must be greater than 0");
  }

  if (study.plannedDurationMonths <= 0) {
    throw new Error("Planned duration must be greater than 0");
  }

  if (study.expectedStartDate < new Date()) {
    throw new Error("Expected start date cannot be in the past");
  }

  if (study.trial) {
    throw new Error("Trial already exists for this study");
  }

  const result = await prisma.$transaction(async (tx) => {
    const updatedStudy = await tx.study.update({
      where: { id: studyId },
      data: {
        status: "APPROVED",
        reviewedById,
      },
    });

    const trial = await tx.trial.create({
      data: {
        trialCode: `CTMS-${Date.now()}`,
        studyId: study.id,
        title: study.title,
        objective: study.objective,
        principalInvestigatorId: study.principalInvestigatorId,
        targetParticipants: study.targetParticipants,
        recruitmentTarget: study.targetParticipants,
        status: "DRAFT",
        startDate: study.expectedStartDate,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "STUDY_APPROVED",
        performedById: reviewedById,
        studyId: study.id,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "TRIAL_CREATED",
        performedById: reviewedById,
        studyId: study.id,
        trialId: trial.id,
      },
    });

    return { study: updatedStudy, trial };
  });

  // Send notification after successful approval
  await notifyUser(study.createdById, {
    type: "STUDY_APPROVED",
    title: "Study approved",
    message: "Your study has been approved and a trial has been created.",
    entityId: studyId,
    entityType: "STUDY",
  });

  return result;
}

export async function rejectStudy(
  studyId: string,
  reviewedById: string,
  reason: string
) {
  const study = await prisma.study.findUnique({
    where: { id: studyId },
  });

  if (!study) {
    throw new Error("Study not found");
  }

  if (study.status !== "UNDER_REVIEW") {
    throw new Error("Only studies under review can be rejected");
  }

  if (!reason?.trim()) {
    throw new Error("Rejection reason is required");
  }

  const result = await prisma.$transaction(async (tx) => {
    const updatedStudy = await tx.study.update({
      where: { id: studyId },
      data: {
        status: "REJECTED",
        rejectionReason: reason.trim(),
        reviewedById,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "STUDY_REJECTED",
        performedById: reviewedById,
        studyId: study.id,
        reason: reason.trim(),
      },
    });

    return updatedStudy;
  });

  // Send notification after successful rejection
  await notifyUser(study.createdById, {
    type: "STUDY_REJECTED",
    title: "Study rejected",
    message: `Your study was rejected. Reason: ${reason}`,
    entityId: studyId,
    entityType: "STUDY",
  });

  return result;
}

export async function resubmitStudy(
  studyId: string,
  submittedById: string
) {
  const study = await prisma.study.findUnique({
    where: { id: studyId },
  });

  if (!study) {
    throw new Error("Study not found");
  }

  if (study.status !== "REJECTED") {
    throw new Error("Only rejected studies can be resubmitted");
  }

  const result = await prisma.$transaction(async (tx) => {
    const updatedStudy = await tx.study.update({
      where: { id: studyId },
      data: {
        status: "UNDER_REVIEW",
        rejectionReason: null,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "STUDY_RESUBMITTED",
        performedById: submittedById,
        studyId: study.id,
      },
    });

    return updatedStudy;
  });

  // Notify Admins on resubmission
  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" },
    select: { id: true },
  });

  await notifyUsers(
    admins.map((admin) => admin.id),
    {
      type: "STUDY_RESUBMITTED",
      title: "Study resubmitted",
      message: "A previously rejected study has been resubmitted for review.",
      entityId: studyId,
      entityType: "STUDY",
    }
  );

  return result;
}

export async function getAllStudies(
  userId: string,
  role: "ADMIN" | "COORDINATOR" | "MONITOR"
) {
  const where =
    role === "ADMIN"
      ? {}
      : role === "COORDINATOR"
      ? { createdById: userId }
      : { id: "__NO_STUDY_ACCESS__" };

  const studies = await prisma.study.findMany({
    where,
    orderBy: { createdAt: "desc" },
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
      rejectionReason: true,
      createdAt: true,
      updatedAt: true,
      principalInvestigator: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      reviewedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      trial: {
        select: {
          id: true,
          trialCode: true,
          status: true,
        },
      },
    },
  });

  return studies;
}