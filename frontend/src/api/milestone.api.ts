import api from "./axios";

export type MilestoneStatus =
  | "PLANNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type MilestoneSource =
  | "MANUAL"
  | "AUTOMATIC";

export interface Milestone {
  id: string;
  trialId: string;

  name: string;
  description?: string | null;

  type: string;

  status: MilestoneStatus;
  source: MilestoneSource;

  plannedDate?: string | null;
  completedDate?: string | null;

  createdAt: string;

  createdBy?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };

  responsible?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
}

export interface CreateMilestoneData {
  name: string;
  description?: string;
  type: string;
  plannedDate?: string;
  responsibleId?: string;
}

export interface UpdateMilestoneData {
  name?: string;
  description?: string;
  type?: string;
  plannedDate?: string | null;
  responsibleId?: string | null;
}

export async function getMilestones(
  trialId: string
): Promise<Milestone[]> {
  const response = await api.get(
    `/trials/${trialId}/milestones`
  );

  return response.data;
}

export async function getMilestone(
  trialId: string,
  milestoneId: string
): Promise<Milestone> {
  const response = await api.get(
    `/trials/${trialId}/milestones/${milestoneId}`
  );

  return response.data;
}

export async function createMilestone(
  trialId: string,
  data: CreateMilestoneData
): Promise<Milestone> {
  const response = await api.post(
    `/trials/${trialId}/milestones`,
    data
  );

  return response.data;
}

export async function updateMilestone(
  trialId: string,
  milestoneId: string,
  data: UpdateMilestoneData
): Promise<Milestone> {
  const response = await api.patch(
    `/trials/${trialId}/milestones/${milestoneId}`,
    data
  );

  return response.data;
}

export async function updateMilestoneStatus(
  trialId: string,
  milestoneId: string,
  status: MilestoneStatus
): Promise<Milestone> {
  const response = await api.patch(
    `/trials/${trialId}/milestones/${milestoneId}/status`,
    { status }
  );

  return response.data;
}