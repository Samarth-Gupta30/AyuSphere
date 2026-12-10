import api from "./axios";

// ------------------------------------------------------------
// TYPES
// ------------------------------------------------------------

export type SafetyEventSeverity = string;

export type SafetyEventStatus =
  | "OPEN"
  | "UNDER_REVIEW"
  | "RESOLVED"
  | "CLOSED";

export interface SafetyEvent {
  id: string;
  trialId: string;
  siteId: string;
  participantId: string;
  reportedById: string;

  title: string;
  description: string;

  severity: SafetyEventSeverity;
  isSerious: boolean;

  occurredAt: string;

  followUpNotes?: string | null;
  resolutionNotes?: string | null;
  resolvedAt?: string | null;

  status: SafetyEventStatus;

  createdAt: string;
  updatedAt: string;

  trial?: {
    id: string;
    name?: string;
    title?: string;
  } | null;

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

// ------------------------------------------------------------
// PAYLOADS
// ------------------------------------------------------------

export interface CreateSafetyEventPayload {
  siteId: string;
  participantId: string;
  title: string;
  description: string;
  severity?: SafetyEventSeverity;
  isSerious?: boolean;
  occurredAt: string;
  followUpNotes?: string;
}

export interface UpdateSafetyEventPayload {
  title?: string;
  description?: string;
  severity?: SafetyEventSeverity;
  isSerious?: boolean;
  occurredAt?: string;
  followUpNotes?: string;
  resolutionNotes?: string;
}

export interface ChangeSafetyEventStatusPayload {
  status: SafetyEventStatus;
  resolutionNotes?: string;
}

// ------------------------------------------------------------
// GET ALL
// Backend:
// {
//   count: number,
//   safetyEvents: SafetyEvent[]
// }
// ------------------------------------------------------------

export async function getSafetyEvents(
  trialId: string
): Promise<SafetyEvent[]> {
  const response = await api.get(
    `/trials/${trialId}/safety-events`
  );

  return response.data.safetyEvents;
}

// ------------------------------------------------------------
// GET BY ID
// Backend:
// {
//   safetyEvent: SafetyEvent
// }
// ------------------------------------------------------------

export async function getSafetyEventById(
  trialId: string,
  safetyEventId: string
): Promise<SafetyEvent> {
  const response = await api.get(
    `/trials/${trialId}/safety-events/${safetyEventId}`
  );

  return response.data.safetyEvent;
}

// ------------------------------------------------------------
// CREATE
// Backend:
// {
//   message: string,
//   safetyEvent: SafetyEvent
// }
// ------------------------------------------------------------

export async function createSafetyEvent(
  trialId: string,
  payload: CreateSafetyEventPayload
): Promise<SafetyEvent> {
  const response = await api.post(
    `/trials/${trialId}/safety-events`,
    payload
  );

  return response.data.safetyEvent;
}

// ------------------------------------------------------------
// UPDATE
// Backend:
// {
//   message: string,
//   safetyEvent: SafetyEvent
// }
// ------------------------------------------------------------

export async function updateSafetyEvent(
  trialId: string,
  safetyEventId: string,
  payload: UpdateSafetyEventPayload
): Promise<SafetyEvent> {
  const response = await api.patch(
    `/trials/${trialId}/safety-events/${safetyEventId}`,
    payload
  );

  return response.data.safetyEvent;
}

// ------------------------------------------------------------
// CHANGE STATUS
// Backend:
// {
//   message: string,
//   safetyEvent: SafetyEvent
// }
// ------------------------------------------------------------

export async function changeSafetyEventStatus(
  trialId: string,
  safetyEventId: string,
  payload: ChangeSafetyEventStatusPayload
): Promise<SafetyEvent> {
  const response = await api.patch(
    `/trials/${trialId}/safety-events/${safetyEventId}/status`,
    payload
  );

  return response.data.safetyEvent;
}