import api from "./axios";

export type SiteStatus =
  | "PLANNED"
  | "ACTIVE"
  | "INACTIVE";

export interface Site {
  id: string;
  trialId: string;

  name: string;
  city: string;
  address?: string | null;
  location?: string | null;
  investigator?: string | null;
  recruitmentTarget?: number | null;

  status: SiteStatus;

  createdAt: string;
  updatedAt: string;

  trial?: {
    id: string;
    title: string;
    trialCode: string;
  };
}

export interface CreateSiteData {
  trialId: string;
  name: string;
  city: string;
  address?: string;
  status?: SiteStatus;
}

export interface UpdateSiteData {
  name?: string;
  city?: string;
  address?: string;
  status?: SiteStatus;
}

export const siteApi = {
  getAll: async (trialId: string): Promise<Site[]> => {
    const response = await api.get<{
      success: boolean;
      data: Site[];
    }>("/sites", {
      params: { trialId },
    });

    return response.data.data;
  },

  getById: async (siteId: string): Promise<Site> => {
    const response = await api.get<{
      success: boolean;
      data: Site;
    }>(`/sites/${siteId}`);

    return response.data.data;
  },

  create: async (
    data: CreateSiteData
  ): Promise<Site> => {
    const response = await api.post<{
      success: boolean;
      data: Site;
    }>("/sites", data);

    return response.data.data;
  },

  update: async (
    siteId: string,
    data: UpdateSiteData
  ): Promise<Site> => {
    const response = await api.patch<{
      success: boolean;
      data: Site;
    }>(`/sites/${siteId}`, data);

    return response.data.data;
  },

  remove: async (siteId: string): Promise<Site> => {
    const response = await api.delete<{
      success: boolean;
      data: Site;
    }>(`/sites/${siteId}`);

    return response.data.data;
  },
};