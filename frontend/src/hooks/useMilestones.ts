import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getMilestones,
  getMilestone,
  createMilestone,
  updateMilestone,
  updateMilestoneStatus,
  type CreateMilestoneData,
  type UpdateMilestoneData,
  type MilestoneStatus,
} from "../api/milestone.api";

export function useMilestones(
  trialId: string | undefined
) {
  return useQuery({
    queryKey: [
      "milestones",
      trialId,
    ],

    queryFn: () =>
      getMilestones(trialId!),

    enabled: !!trialId,
  });
}

export function useMilestone(
  trialId: string | undefined,
  milestoneId: string | undefined
) {
  return useQuery({
    queryKey: [
      "milestone",
      trialId,
      milestoneId,
    ],

    queryFn: () =>
      getMilestone(
        trialId!,
        milestoneId!
      ),

    enabled:
      !!trialId &&
      !!milestoneId,
  });
}

export function useCreateMilestone(
  trialId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: CreateMilestoneData
    ) =>
      createMilestone(
        trialId,
        data
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "milestones",
          trialId,
        ],
      });
    },
  });
}

export function useUpdateMilestone(
  trialId: string,
  milestoneId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: UpdateMilestoneData
    ) =>
      updateMilestone(
        trialId,
        milestoneId,
        data
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "milestones",
          trialId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "milestone",
          trialId,
          milestoneId,
        ],
      });
    },
  });
}

export function useUpdateMilestoneStatus(
  trialId: string,
  milestoneId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      status: MilestoneStatus
    ) =>
      updateMilestoneStatus(
        trialId,
        milestoneId,
        status
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "milestones",
          trialId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "milestone",
          trialId,
          milestoneId,
        ],
      });
    },
  });
}