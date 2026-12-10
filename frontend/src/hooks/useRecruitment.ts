import { useQuery } from "@tanstack/react-query";
import { getRecruitmentSummary } from "../api/recruitment.api";

export function useRecruitment(trialId?: string) {
  return useQuery({
    queryKey: ["recruitment", trialId],

    queryFn: () => getRecruitmentSummary(trialId!),

    enabled: Boolean(trialId),
  });
}