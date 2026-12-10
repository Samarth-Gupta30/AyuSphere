// src/api/trial.api.ts

import api from "./axios";

export interface Trial {
  id: string;
  studyId: string;
  trialCode?: string;
  name?: string;
  title?: string;
  description?: string;
  status: string;
  createdAt: string;
  updatedAt: string;

  study?: {
    id: string;
    title: string;
  };

  members?: TrialMember[];

  _count?: {
    members?: number;
    sites?: number;
    participants?: number;
  };
}

export interface TrialMember {
  id: string;
  trialId: string;
  userId: string;
  role?: string;
  createdAt?: string;

  user?: {
    id: string;
    name?: string;
    email: string;
    role?: string;
  };
}

export interface CreateTrialMemberData {
  userId: string;
}

export const trialApi = {
  // Get all trials available to logged-in user
  getAll: async (): Promise<Trial[]> => {
    const response = await api.get("/trials");

    return response.data.trials;
  },

  // Get one trial
  getById: async (trialId: string): Promise<Trial> => {
    const response = await api.get(`/trials/${trialId}`);

    return response.data;
  },

  // Get members of a trial
  getMembers: async (
    trialId: string
  ): Promise<TrialMember[]> => {
    const response = await api.get(
      `/trials/${trialId}/members`
    );

    return response.data;
  },

  // Add member to trial
  addMember: async (
    trialId: string,
    data: CreateTrialMemberData
  ): Promise<TrialMember> => {
    const response = await api.post(
      `/trials/${trialId}/members`,
      data
    );

    return response.data;
  },

  // Remove member from trial
     removeMember: async (
  trialId: string,
  userId: string
): Promise<void> => {
  await api.delete(
    `/trials/${trialId}/members/${userId}`
  );
},
};