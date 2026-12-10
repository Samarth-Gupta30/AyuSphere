import api from "./axios";
import type { DashboardData } from "../types/dashboard";

export const getTrialDashboard = async (
  trialId: string
): Promise<DashboardData> => {
  const response = await api.get<DashboardData>(
    `/trials/${trialId}/dashboard`
  );

  return response.data;
};

