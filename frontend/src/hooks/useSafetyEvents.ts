import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  changeSafetyEventStatus,
  createSafetyEvent,
  getSafetyEventById,
  getSafetyEvents,
  updateSafetyEvent,
  type ChangeSafetyEventStatusPayload,
  type CreateSafetyEventPayload,
  type UpdateSafetyEventPayload,
} from "../api/safetyEvent.api";

// ------------------------------------------------------------
// GET ALL
// ------------------------------------------------------------

export function useSafetyEvents(trialId?: string) {
  return useQuery({
    queryKey: ["safetyEvents", trialId],

    queryFn: () => {
      if (!trialId) {
        throw new Error("Trial ID is required");
      }

      return getSafetyEvents(trialId);
    },

    enabled: !!trialId,
  });
}

// ------------------------------------------------------------
// GET BY ID
// ------------------------------------------------------------

export function useSafetyEvent(
  trialId?: string,
  safetyEventId?: string
) {
  return useQuery({
    queryKey: [
      "safetyEvent",
      trialId,
      safetyEventId,
    ],

    queryFn: () => {
      if (!trialId || !safetyEventId) {
        throw new Error(
          "Trial ID and Safety Event ID are required"
        );
      }

      return getSafetyEventById(
        trialId,
        safetyEventId
      );
    },

    enabled:
      !!trialId &&
      !!safetyEventId,
  });
}

// ------------------------------------------------------------
// CREATE
// ------------------------------------------------------------

export function useCreateSafetyEvent(
  trialId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      payload: CreateSafetyEventPayload
    ) =>
      createSafetyEvent(
        trialId,
        payload
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "safetyEvents",
          trialId,
        ],
      });
    },
  });
}

// ------------------------------------------------------------
// UPDATE
// ------------------------------------------------------------

export function useUpdateSafetyEvent(
  trialId: string,
  safetyEventId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      payload: UpdateSafetyEventPayload
    ) =>
      updateSafetyEvent(
        trialId,
        safetyEventId,
        payload
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "safetyEvents",
          trialId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "safetyEvent",
          trialId,
          safetyEventId,
        ],
      });
    },
  });
}

// ------------------------------------------------------------
// STATUS
// ------------------------------------------------------------

export function useChangeSafetyEventStatus(
  trialId: string,
  safetyEventId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      payload: ChangeSafetyEventStatusPayload
    ) =>
      changeSafetyEventStatus(
        trialId,
        safetyEventId,
        payload
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "safetyEvents",
          trialId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "safetyEvent",
          trialId,
          safetyEventId,
        ],
      });
    },
  });
}