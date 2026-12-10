import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  trialApi,
} from "../api/trial.api";
import type { CreateTrialMemberData } from "../api/trial.api";

export function useTrials() {
  return useQuery({
    queryKey: ["trials"],
    queryFn: trialApi.getAll,
  });
}

export function useTrial(trialId?: string) {
  return useQuery({
    queryKey: ["trial", trialId],
    queryFn: () => trialApi.getById(trialId!),
    enabled: !!trialId,
  });
}

export function useTrialMembers(trialId?: string) {
  return useQuery({
    queryKey: ["trial-members", trialId],
    queryFn: () => trialApi.getMembers(trialId!),
    enabled: !!trialId,
  });
}

export function useAddTrialMember(trialId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTrialMemberData) =>
      trialApi.addMember(trialId, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["trial-members", trialId],
      });

      queryClient.invalidateQueries({
        queryKey: ["trial", trialId],
      });
    },
  });
}

export function useRemoveTrialMember(trialId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      trialApi.removeMember(trialId, userId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["trial-members", trialId],
      });

      queryClient.invalidateQueries({
        queryKey: ["trial", trialId],
      });
    },
  });
}
