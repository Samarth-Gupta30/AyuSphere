import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  changeProtocolDeviationStatus,
  createProtocolDeviation,
  getProtocolDeviationById,
  getProtocolDeviations,
  updateProtocolDeviation,
  type ChangeProtocolDeviationStatusPayload,
  type CreateProtocolDeviationPayload,
  type UpdateProtocolDeviationPayload,
} from "../api/protocolDeviation.api";

/* =========================================================
   GET ALL PROTOCOL DEVIATIONS
   ========================================================= */

export function useProtocolDeviations(trialId?: string) {
  return useQuery({
    queryKey: ["protocolDeviations", trialId],

    queryFn: () => {
      if (!trialId) {
        throw new Error("Trial ID is required");
      }

      return getProtocolDeviations(trialId);
    },

    enabled: !!trialId,
  });
}

/* =========================================================
   GET SINGLE PROTOCOL DEVIATION
   ========================================================= */

export function useProtocolDeviation(
  trialId?: string,
  deviationId?: string
) {
  return useQuery({
    queryKey: [
      "protocolDeviation",
      trialId,
      deviationId,
    ],

    queryFn: () => {
      if (!trialId || !deviationId) {
        throw new Error(
          "Trial ID and Deviation ID are required"
        );
      }

      return getProtocolDeviationById(
        trialId,
        deviationId
      );
    },

    enabled: !!trialId && !!deviationId,
  });
}

/* =========================================================
   CREATE PROTOCOL DEVIATION
   ========================================================= */

export function useCreateProtocolDeviation(
  trialId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      payload: CreateProtocolDeviationPayload
    ) => {
      return createProtocolDeviation(
        trialId,
        payload
      );
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "protocolDeviations",
          trialId,
        ],
      });
    },
  });
}

/* =========================================================
   UPDATE PROTOCOL DEVIATION
   ========================================================= */

export function useUpdateProtocolDeviation(
  trialId: string,
  deviationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      payload: UpdateProtocolDeviationPayload
    ) => {
      return updateProtocolDeviation(
        trialId,
        deviationId,
        payload
      );
    },

    onSuccess: () => {
      // Refresh deviation list
      queryClient.invalidateQueries({
        queryKey: [
          "protocolDeviations",
          trialId,
        ],
      });

      // Refresh current deviation details
      queryClient.invalidateQueries({
        queryKey: [
          "protocolDeviation",
          trialId,
          deviationId,
        ],
      });
    },
  });
}

/* =========================================================
   CHANGE PROTOCOL DEVIATION STATUS
   ========================================================= */

export function useChangeProtocolDeviationStatus(
  trialId: string,
  deviationId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      payload: ChangeProtocolDeviationStatusPayload
    ) => {
      return changeProtocolDeviationStatus(
        trialId,
        deviationId,
        payload
      );
    },

    onSuccess: () => {
      // Refresh deviation list
      queryClient.invalidateQueries({
        queryKey: [
          "protocolDeviations",
          trialId,
        ],
      });

      // Refresh current deviation details
      queryClient.invalidateQueries({
        queryKey: [
          "protocolDeviation",
          trialId,
          deviationId,
        ],
      });
    },
  });
}