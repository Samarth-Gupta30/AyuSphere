import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getMonitoringVisits,
  getMonitoringVisit,
  createMonitoringVisit,
  updateMonitoringVisit,
  changeMonitoringVisitStatus,
  type CreateMonitoringVisitData,
  type UpdateMonitoringVisitData,
} from "../api/monitoring.api";

export function useMonitoringVisits(
  trialId: string | undefined
) {
  return useQuery({
    queryKey: [
      "monitoring",
      trialId,
    ],

    queryFn: () =>
      getMonitoringVisits(trialId!),

    enabled: !!trialId,
  });
}

export function useMonitoringVisit(
  trialId: string | undefined,
  monitoringVisitId: string | undefined
) {
  return useQuery({
    queryKey: [
      "monitoringVisit",
      trialId,
      monitoringVisitId,
    ],

    queryFn: () =>
      getMonitoringVisit(
        trialId!,
        monitoringVisitId!
      ),

    enabled:
      !!trialId &&
      !!monitoringVisitId,
  });
}

export function useCreateMonitoringVisit(
  trialId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: CreateMonitoringVisitData
    ) =>
      createMonitoringVisit(
        trialId,
        data
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "monitoring",
          trialId,
        ],
      });
    },
  });
}

export function useUpdateMonitoringVisit(
  trialId: string,
  monitoringVisitId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: UpdateMonitoringVisitData
    ) =>
      updateMonitoringVisit(
        trialId,
        monitoringVisitId,
        data
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "monitoring",
          trialId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "monitoringVisit",
          trialId,
          monitoringVisitId,
        ],
      });
    },
  });
}

export function useChangeMonitoringVisitStatus(
  trialId: string,
  monitoringVisitId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      status:
        | "COMPLETED"
        | "CANCELLED"
    ) =>
      changeMonitoringVisitStatus(
        trialId,
        monitoringVisitId,
        status
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "monitoring",
          trialId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "monitoringVisit",
          trialId,
          monitoringVisitId,
        ],
      });
    },
  });
}