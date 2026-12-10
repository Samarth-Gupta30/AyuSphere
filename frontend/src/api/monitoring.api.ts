import api from "./axios";

export type MonitoringVisitStatus =
  | "PLANNED"
  | "COMPLETED"
  | "CANCELLED";

export interface MonitoringVisit {
  id: string;

  trialId: string;
  siteId: string;
  monitorId: string;

  visitType: string;

  plannedDate: string;
  actualDate?: string | null;

  summary?: string | null;

  followUpRequired: boolean;

  status: MonitoringVisitStatus;

  createdAt: string;
  updatedAt: string;

  trial?: {
    id: string;
    title: string;
    trialCode: string;
  };

  site?: {
    id: string;
    name: string;
    city: string;
    status: string;
  };

  monitor?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface CreateMonitoringVisitData {
  siteId: string;
  monitorId: string;
  visitType: string;
  plannedDate: string;
  summary?: string;
  followUpRequired?: boolean;
}

export interface UpdateMonitoringVisitData {
  plannedDate?: string;
  actualDate?: string;
  visitType?: string;
  summary?: string;
  followUpRequired?: boolean;
}

export async function getMonitoringVisits(
  trialId: string
): Promise<MonitoringVisit[]> {
  const response = await api.get(
    `/trials/${trialId}/monitoring`
  );

  return response.data;
}

export async function getMonitoringVisit(
  trialId: string,
  monitoringVisitId: string
): Promise<MonitoringVisit> {
  const response = await api.get(
    `/trials/${trialId}/monitoring/${monitoringVisitId}`
  );

  return response.data;
}

export async function createMonitoringVisit(
  trialId: string,
  data: CreateMonitoringVisitData
): Promise<MonitoringVisit> {
  const response = await api.post(
    `/trials/${trialId}/monitoring`,
    data
  );

  return response.data;
}

export async function updateMonitoringVisit(
  trialId: string,
  monitoringVisitId: string,
  data: UpdateMonitoringVisitData
): Promise<MonitoringVisit> {
  const response = await api.patch(
    `/trials/${trialId}/monitoring/${monitoringVisitId}`,
    data
  );

  return response.data;
}

export async function changeMonitoringVisitStatus(
  trialId: string,
  monitoringVisitId: string,
  status:
    | "COMPLETED"
    | "CANCELLED"
): Promise<MonitoringVisit> {
  const response = await api.patch(
    `/trials/${trialId}/monitoring/${monitoringVisitId}/status`,
    { status }
  );

  return response.data;
}