import api from "./axios";

export interface Participant {
  id: string;
  participantCode: string;
  trialId: string;
  siteId: string;

  status:
    | "SCREENED"
    | "ELIGIBLE"
    | "ENROLLED"
    | "SCREEN_FAILED"
    | "WITHDRAWN"
    | "COMPLETED";

  consentGiven: boolean;
  consentDate?: string | null;
  screeningDate?: string | null;
  enrollmentDate?: string | null;
  withdrawalDate?: string | null;

  createdAt: string;
  updatedAt: string;

  site?: {
    id: string;
    name: string;
    code?: string;
  };

  auditLogs?: Array<{
    id: string;
    action: string;
    reason?: string | null;
    timestamp: string;
  }>;
}

export interface CreateParticipantData {
  participantCode: string;
  siteId: string;
  consentGiven?: boolean;
  consentDate?: string;
  screeningDate?: string;
}

export interface UpdateParticipantData {
  siteId?: string;
  consentGiven?: boolean;
  consentDate?: string | null;
  screeningDate?: string | null;
  enrollmentDate?: string | null;
  withdrawalDate?: string | null;
}

export interface ChangeParticipantStatusData {
  status: Participant["status"];
}

// GET all participants of a trial
export async function getParticipants(
  trialId: string
): Promise<Participant[]> {
  const response = await api.get(
    `/trials/${trialId}/participants`
  );

  return response.data.participants;
}

// GET single participant
export async function getParticipant(
  trialId: string,
  participantId: string
): Promise<Participant> {
  const response = await api.get(
    `/trials/${trialId}/participants/${participantId}`
  );

  return response.data.participant;
}

// CREATE participant
export async function createParticipant(
  trialId: string,
  data: CreateParticipantData
): Promise<Participant> {
  const response = await api.post(
    `/trials/${trialId}/participants`,
    data
  );

  return response.data.participant;
}

// UPDATE participant details
export async function updateParticipant(
  trialId: string,
  participantId: string,
  data: UpdateParticipantData
): Promise<Participant> {
  const response = await api.patch(
    `/trials/${trialId}/participants/${participantId}`,
    data
  );

  return response.data.participant;
}

// CHANGE participant lifecycle status
export async function changeParticipantStatus(
  trialId: string,
  participantId: string,
  data: ChangeParticipantStatusData
): Promise<Participant> {
  const response = await api.patch(
    `/trials/${trialId}/participants/${participantId}/status`,
    data
  );

  return response.data.participant;
}
