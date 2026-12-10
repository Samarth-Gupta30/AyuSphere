import api from "./axios";

export type VisitStatus =
  | "SCHEDULED"
  | "COMPLETED"
  | "MISSED"
  | "CANCELLED";

export interface Visit {
  id: string;
  trialId: string;
  participantId: string;

  visitName: string;
  visitNumber: number;

  scheduledDate: string;
  actualDate?: string | null;

  notes?: string | null;

  status: VisitStatus;

  createdAt: string;
  updatedAt: string;
}

export interface CreateVisitData {
  visitName: string;
  visitNumber: number;
  scheduledDate: string;
  notes?: string;
}

export interface UpdateVisitData {
  visitName?: string;
  visitNumber?: number;
  scheduledDate?: string;
  notes?: string | null;
}

export async function getParticipantVisits(
  trialId: string,
  participantId: string
): Promise<Visit[]> {
  const response = await api.get(
    `/trials/${trialId}/participants/${participantId}/visits`
  );

  return response.data;
}

export async function getVisit(
  trialId: string,
  participantId: string,
  visitId: string
): Promise<Visit> {
  const response = await api.get(
    `/trials/${trialId}/participants/${participantId}/visits/${visitId}`
  );

  return response.data;
}

export async function createVisit(
  trialId: string,
  participantId: string,
  data: CreateVisitData
): Promise<Visit> {
  const response = await api.post(
    `/trials/${trialId}/participants/${participantId}/visits`,
    data
  );

  return response.data;
}

export async function updateVisit(
  trialId: string,
  participantId: string,
  visitId: string,
  data: UpdateVisitData
): Promise<Visit> {
  const response = await api.patch(
    `/trials/${trialId}/participants/${participantId}/visits/${visitId}`,
    data
  );

  return response.data;
}

export async function updateVisitStatus(
  trialId: string,
  participantId: string,
  visitId: string,
  status: VisitStatus
): Promise<Visit> {
  const response = await api.patch(
    `/trials/${trialId}/participants/${participantId}/visits/${visitId}/status`,
    { status }
  );

  return response.data;
}