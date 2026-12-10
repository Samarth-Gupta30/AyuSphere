import api from "./axios";

export interface RecruitmentSummary {
  trialId: string;
  trialCode: string;
  recruitmentTarget: number;
  screened: number;
  eligible: number;
  enrolled: number;
  screenFailed: number;
  withdrawn: number;
  completed: number;
  remaining: number;
  progressPercentage: number;
}

export async function getRecruitmentSummary(
  trialId: string
): Promise<RecruitmentSummary> {
  const response = await api.get<RecruitmentSummary>(
    `/trials/${trialId}/recruitment`
  );

  return response.data;
}