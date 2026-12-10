import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  changeDataQueryStatus,
  createDataQuery,
  getDataQueryById,
  getDataQueries,
  updateDataQuery,
  type ChangeDataQueryStatusPayload,
  type CreateDataQueryPayload,
  type UpdateDataQueryPayload,
} from "../api/dataQuery.api";

/* =========================================================
   GET ALL DATA QUERIES
   ========================================================= */

export function useDataQueries(trialId?: string) {
  return useQuery({
    queryKey: ["dataQueries", trialId],

    queryFn: () => {
      if (!trialId) {
        throw new Error("Trial ID is required");
      }

      return getDataQueries(trialId);
    },

    enabled: !!trialId,
  });
}

/* =========================================================
   GET SINGLE DATA QUERY
   ========================================================= */

export function useDataQuery(
  trialId?: string,
  dataQueryId?: string
) {
  return useQuery({
    queryKey: [
      "dataQuery",
      trialId,
      dataQueryId,
    ],

    queryFn: () => {
      if (!trialId || !dataQueryId) {
        throw new Error(
          "Trial ID and Data Query ID are required"
        );
      }

      return getDataQueryById(
        trialId,
        dataQueryId
      );
    },

    enabled:
      !!trialId && !!dataQueryId,
  });
}

/* =========================================================
   CREATE DATA QUERY
   ========================================================= */

export function useCreateDataQuery(
  trialId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      payload: CreateDataQueryPayload
    ) => {
      return createDataQuery(
        trialId,
        payload
      );
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "dataQueries",
          trialId,
        ],
      });
    },
  });
}

/* =========================================================
   UPDATE DATA QUERY
   ========================================================= */

export function useUpdateDataQuery(
  trialId: string,
  dataQueryId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      payload: UpdateDataQueryPayload
    ) => {
      return updateDataQuery(
        trialId,
        dataQueryId,
        payload
      );
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "dataQueries",
          trialId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "dataQuery",
          trialId,
          dataQueryId,
        ],
      });
    },
  });
}

/* =========================================================
   CHANGE DATA QUERY STATUS
   ========================================================= */

export function useChangeDataQueryStatus(
  trialId: string,
  dataQueryId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      payload: ChangeDataQueryStatusPayload
    ) => {
      return changeDataQueryStatus(
        trialId,
        dataQueryId,
        payload
      );
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "dataQueries",
          trialId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "dataQuery",
          trialId,
          dataQueryId,
        ],
      });
    },
  });
}