import api from "./axios";

/* =========================================================
   ENUM TYPES
   ========================================================= */

export type DataQueryPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "URGENT";

export type DataQueryStatus =
  | "OPEN"
  | "ANSWERED"
  | "RESOLVED";

/* =========================================================
   DATA QUERY
   ========================================================= */

export interface DataQuery {
  id: string;

  trialId: string;
  siteId: string;
  participantId?: string | null;
  visitId?: string | null;

  raisedById: string;
  assignedToId?: string | null;

  question: string;

  priority: DataQueryPriority;
  status: DataQueryStatus;

  response?: string | null;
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
    name?: string;
    participantCode?: string;
    status?: string;
  } | null;

  visit?: {
    id: string;
    scheduledDate?: string;
    status?: string;
  } | null;

  raisedBy?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;

  assignedTo?: {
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

/* =========================================================
   CREATE PAYLOAD
   ========================================================= */

export interface CreateDataQueryPayload {
  siteId: string;
  participantId?: string;
  visitId?: string;
  assignedToId?: string;
  question: string;
  priority?: DataQueryPriority;
}

/* =========================================================
   UPDATE PAYLOAD
   ========================================================= */

export interface UpdateDataQueryPayload {
  question?: string;
  priority?: DataQueryPriority;
  assignedToId?: string;
}

/* =========================================================
   STATUS PAYLOAD
   ========================================================= */

export interface ChangeDataQueryStatusPayload {
  status: DataQueryStatus;
  response?: string;
}

/* =========================================================
   GET ALL DATA QUERIES
   ========================================================= */

export async function getDataQueries(
  trialId: string
): Promise<DataQuery[]> {
  const response = await api.get(
    `/${trialId}/data-queries`
  );

  return response.data;
}

/* =========================================================
   GET SINGLE DATA QUERY
   ========================================================= */

export async function getDataQueryById(
  trialId: string,
  dataQueryId: string
): Promise<DataQuery> {
  const response = await api.get(
    `/${trialId}/data-queries/${dataQueryId}`
  );

  return response.data;
}

/* =========================================================
   CREATE DATA QUERY
   ========================================================= */

export async function createDataQuery(
  trialId: string,
  payload: CreateDataQueryPayload
): Promise<DataQuery> {
  const response = await api.post(
    `/${trialId}/data-queries`,
    payload
  );

  return response.data;
}

/* =========================================================
   UPDATE DATA QUERY
   ========================================================= */

export async function updateDataQuery(
  trialId: string,
  dataQueryId: string,
  payload: UpdateDataQueryPayload
): Promise<DataQuery> {
  const response = await api.patch(
    `/${trialId}/data-queries/${dataQueryId}`,
    payload
  );

  return response.data;
}

/* =========================================================
   CHANGE STATUS
   ========================================================= */

export async function changeDataQueryStatus(
  trialId: string,
  dataQueryId: string,
  payload: ChangeDataQueryStatusPayload
): Promise<DataQuery> {
  const response = await api.patch(
    `/${trialId}/data-queries/${dataQueryId}/status`,
    payload
  );

  return response.data;
}