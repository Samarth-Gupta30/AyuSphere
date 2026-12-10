import api from "./axios";

export type StudyType =
  | "INTERVENTIONAL"
  | "OBSERVATIONAL";

export type StudyStatus =
  | "DRAFT"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED";

export interface StudyUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "COORDINATOR" | "MONITOR";
}

export interface StudyTrial {
  id: string;
  trialCode: string;
  status: string;
}

export interface Study {
  id: string;

  title: string;
  objective: string;

  studyType: StudyType;
  intervention: string | null;

  targetParticipants: number;
  plannedDurationMonths: number;

  expectedStartDate: string;

  plannedSites: string[];

  status: StudyStatus;
  rejectionReason: string | null;

  createdAt: string;
  updatedAt: string;

  principalInvestigator: StudyUser;

  createdBy: StudyUser;

  reviewedBy: StudyUser | null;

  trial: StudyTrial | null;
}

export interface CreateStudyRequest {
  title: string;
  objective: string;
  studyType: StudyType;
  intervention?: string;

  targetParticipants: number;

  plannedDurationMonths: number;

  expectedStartDate: string;

  plannedSites: string[];

  principalInvestigatorId: string;
}

export interface GetStudiesResponse {
  studies: Study[];
}

/* =========================
   GET STUDIES
========================= */

export const getStudies = async (): Promise<Study[]> => {
  const response =
    await api.get<GetStudiesResponse>("/studies");

  return response.data.studies;
};

/* =========================
   CREATE STUDY
========================= */

export const createStudy = async (
  data: CreateStudyRequest
): Promise<Study> => {
  const response = await api.post<{
    message: string;
    study: Study;
  }>("/studies", data);

  return response.data.study;
};

/* =========================
   SUBMIT STUDY
========================= */

export const submitStudy = async (
  studyId: string
): Promise<Study> => {
  const response = await api.post<{
    message: string;
    study: Study;
  }>(`/studies/${studyId}/submit`);

  return response.data.study;
};

/* =========================
   APPROVE STUDY
========================= */

export const approveStudy = async (
  studyId: string
): Promise<{
  study: Study;
  trial: StudyTrial;
}> => {
  const response = await api.post<{
    message: string;
    study: Study;
    trial: StudyTrial;
  }>(`/studies/${studyId}/approve`);

  return {
    study: response.data.study,
    trial: response.data.trial,
  };
};

/* =========================
   REJECT STUDY
========================= */

export const rejectStudy = async (
  studyId: string,
  reason: string
): Promise<Study> => {
  const response = await api.post<{
    message: string;
    study: Study;
  }>(`/studies/${studyId}/reject`, {
    reason,
  });

  return response.data.study;
};

/* =========================
   RESUBMIT STUDY
========================= */

export const resubmitStudy = async (
  studyId: string
): Promise<Study> => {
  const response = await api.post<{
    message: string;
    study: Study;
  }>(`/studies/${studyId}/resubmit`);

  return response.data.study;
};