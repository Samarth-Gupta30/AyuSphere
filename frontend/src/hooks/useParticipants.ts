import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getParticipants,
  getParticipant,
  createParticipant,
  updateParticipant,
  changeParticipantStatus,
  type CreateParticipantData,
  type UpdateParticipantData,
  type ChangeParticipantStatusData,
} from "../api/participant.api";

// =====================================================
// GET ALL PARTICIPANTS
// =====================================================

export function useParticipants(trialId: string | undefined) {
  return useQuery({
    queryKey: ["participants", trialId],
    queryFn: () => getParticipants(trialId!),
    enabled: !!trialId,
  });
}

// =====================================================
// GET SINGLE PARTICIPANT
// =====================================================

export function useParticipant(
  trialId: string | undefined,
  participantId: string | undefined
) {
  return useQuery({
    queryKey: [
      "participant",
      trialId,
      participantId,
    ],

    queryFn: () =>
      getParticipant(
        trialId!,
        participantId!
      ),

    enabled:
      !!trialId &&
      !!participantId,
  });
}

// =====================================================
// CREATE PARTICIPANT
// =====================================================

export function useCreateParticipant(
  trialId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: CreateParticipantData
    ) =>
      createParticipant(
        trialId,
        data
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "participants",
          trialId,
        ],
      });
    },
  });
}

// =====================================================
// UPDATE PARTICIPANT
// =====================================================

export function useUpdateParticipant(
  trialId: string,
  participantId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: UpdateParticipantData
    ) =>
      updateParticipant(
        trialId,
        participantId,
        data
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "participants",
          trialId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "participant",
          trialId,
          participantId,
        ],
      });
    },
  });
}

// =====================================================
// CHANGE PARTICIPANT STATUS
// =====================================================

export function useChangeParticipantStatus(
  trialId: string,
  participantId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: ChangeParticipantStatusData
    ) =>
      changeParticipantStatus(
        trialId,
        participantId,
        data
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "participants",
          trialId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "participant",
          trialId,
          participantId,
        ],
      });
    },
  });
}
