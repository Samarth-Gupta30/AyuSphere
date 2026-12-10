import api from "./axios";

export interface AuditLogUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuditLog {
  id: string;
  action: string;

  performedById: string;
  studyId?: string | null;
  trialId?: string | null;
  siteId?: string | null;
  participantId?: string | null;
  visitId?: string | null;
  milestoneId?: string | null;
  monitoringVisitId?: string | null;
  protocolDeviationId?: string | null;
  dataQueryId?: string | null;
  safetyEventId?: string | null;

  reason?: string | null;

  timestamp: string;

  performedBy?: AuditLogUser | null;

  study?: {
    id: string;
    title?: string;
  } | null;

  trial?: {
    id: string;
    name?: string;
  } | null;

  site?: {
    id: string;
    name?: string;
  } | null;

  participant?: {
  id: string;
  participantCode: string;
} | null;

visit?: {
  id: string;
  visitName: string;
  visitNumber: number;
} | null;


  milestone?: {
    id: string;
    title?: string;
  } | null;

  monitoringVisit?: {
    id: string;
  } | null;

  protocolDeviation?: {
    id: string;
    title?: string;
  } | null;

  dataQuery?: {
    id: string;
  } | null;

  safetyEvent?: {
  id: string;
  title: string;
} | null;
}

export interface GetAuditLogsParams {
  trialId?: string;
  studyId?: string;
  action?: string;
  performedById?: string;
}

export const getAuditLogs = async (
  params?: GetAuditLogsParams
): Promise<AuditLog[]> => {
  const response = await api.get<AuditLog[]>("/audit-logs", {
    params,
  });

  return response.data;
};