import api from "./axios";

export type ProtocolDeviationSeverity =
  | "MINOR"
  | "MAJOR"
  | "CRITICAL";

export type ProtocolDeviationStatus =
  | "OPEN"
  | "UNDER_REVIEW"
  | "RESOLVED"
  | "CLOSED";

export interface ProtocolDeviation {
  id: string;
  trialId: string;
  siteId: string;
  participantId?: string | null;
  reportedById: string;

  title: string;
  description: string;

  severity: ProtocolDeviationSeverity;
  status: ProtocolDeviationStatus;

  occurredAt: string;
  resolutionNotes?: string | null;
  resolvedAt?: string | null;

  createdAt: string;
  updatedAt: string;

  site?: {
    id: string;
    name: string;
    city?: string | null;
    status?: string;
  } | null;

  participant?: {
    id: string;
    participantCode?: string;
    name?: string;
    status?: string;
  } | null;

  reportedBy?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;

  auditLogs?: Array<{
    id: string;
    action: string;
    performedById: string;
    timestamp: string;
    reason?: string | null;
  }>;
}

export interface CreateProtocolDeviationPayload {
  siteId: string;
  participantId?: string;
  title: string;
  description: string;
  severity?: ProtocolDeviationSeverity;
  occurredAt: string;
}

export interface UpdateProtocolDeviationPayload {
  title?: string;
  description?: string;
  severity?: ProtocolDeviationSeverity;
  occurredAt?: string;
  resolutionNotes?: string;
}

export interface ChangeProtocolDeviationStatusPayload {
  status: ProtocolDeviationStatus;
}

export async function getProtocolDeviations(
  trialId: string
): Promise<ProtocolDeviation[]> {
  const response = await api.get(
    `/${trialId}/deviations`
  );

  return response.data;
}

export async function getProtocolDeviationById(
  trialId: string,
  deviationId: string
): Promise<ProtocolDeviation> {
  const response = await api.get(
    `/${trialId}/deviations/${deviationId}`
  );

  return response.data;
}

export async function createProtocolDeviation(
  trialId: string,
  payload: CreateProtocolDeviationPayload
): Promise<ProtocolDeviation> {
  const response = await api.post(
    `/${trialId}/deviations`,
    payload
  );

  return response.data;
}

export async function updateProtocolDeviation(
  trialId: string,
  deviationId: string,
  payload: UpdateProtocolDeviationPayload
): Promise<ProtocolDeviation> {
  const response = await api.patch(
    `/${trialId}/deviations/${deviationId}`,
    payload
  );

  return response.data;
}

export async function changeProtocolDeviationStatus(
  trialId: string,
  deviationId: string,
  payload: ChangeProtocolDeviationStatusPayload
): Promise<ProtocolDeviation> {
  const response = await api.patch(
    `/${trialId}/deviations/${deviationId}/status`,
    payload
  );

  return response.data;
}
