import { useQuery } from "@tanstack/react-query";
import { getTrialDashboard } from "../api/dashboard.api";

export const useDashboard = (trialId: string) => {
  return useQuery({
    queryKey: ["trial-dashboard", trialId],
    queryFn: () => getTrialDashboard(trialId),
    enabled: Boolean(trialId),
  });
};

