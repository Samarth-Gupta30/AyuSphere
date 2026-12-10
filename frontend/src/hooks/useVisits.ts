import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getParticipantVisits,
  getVisit,
  createVisit,
  updateVisit,
  updateVisitStatus,
  type CreateVisitData,
  type UpdateVisitData,
  type VisitStatus,
} from "../api/visit.api";

export function useParticipantVisits(
  trialId: string | undefined,
  participantId: string | undefined
) {
  return useQuery({
    queryKey: [
      "visits",
      trialId,
      participantId,
    ],

    queryFn: () =>
      getParticipantVisits(
        trialId!,
        participantId!
      ),

    enabled:
      !!trialId &&
      !!participantId,
  });
}

export function useVisit(
  trialId: string | undefined,
  participantId: string | undefined,
  visitId: string | undefined
) {
  return useQuery({
    queryKey: [
      "visit",
      trialId,
      participantId,
      visitId,
    ],

    queryFn: () =>
      getVisit(
        trialId!,
        participantId!,
        visitId!
      ),

    enabled:
      !!trialId &&
      !!participantId &&
      !!visitId,
  });
}

export function useCreateVisit(
  trialId: string,
  participantId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: CreateVisitData
    ) =>
      createVisit(
        trialId,
        participantId,
        data
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "visits",
          trialId,
          participantId,
        ],
      });
    },
  });
}

export function useUpdateVisit(
  trialId: string,
  participantId: string,
  visitId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: UpdateVisitData
    ) =>
      updateVisit(
        trialId,
        participantId,
        visitId,
        data
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "visits",
          trialId,
          participantId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "visit",
          trialId,
          participantId,
          visitId,
        ],
      });
    },
  });
}

export function useUpdateVisitStatus(
  trialId: string,
  participantId: string,
  visitId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      status: VisitStatus
    ) =>
      updateVisitStatus(
        trialId,
        participantId,
        visitId,
        status
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "visits",
          trialId,
          participantId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "visit",
          trialId,
          participantId,
          visitId,
        ],
      });
    },
  });
}