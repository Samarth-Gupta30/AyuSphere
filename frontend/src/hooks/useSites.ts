
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { siteApi } from "../api/site.api";

import type {
  CreateSiteData,
  UpdateSiteData,
} from "../api/site.api";

export function useSites(trialId: string) {
  return useQuery({
    queryKey: ["sites", trialId],

    queryFn: () => siteApi.getAll(trialId),

    enabled: Boolean(trialId),
  });
}

export function useSite(siteId: string) {
  return useQuery({
    queryKey: ["site", siteId],

    queryFn: () => siteApi.getById(siteId),

    enabled: Boolean(siteId),
  });
}

export function useCreateSite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSiteData) =>
      siteApi.create(data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["sites", variables.trialId],
      });
    },
  });
}

export function useUpdateSite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      siteId,
      data,
    }: {
      siteId: string;
      data: UpdateSiteData;
    }) => siteApi.update(siteId, data),

    onSuccess: (updatedSite) => {
      queryClient.invalidateQueries({
        queryKey: ["sites", updatedSite.trialId],
      });

      queryClient.invalidateQueries({
        queryKey: ["site", updatedSite.id],
      });
    },
  });
}

export function useDeleteSite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (siteId: string) =>
      siteApi.remove(siteId),

    onSuccess: (_, siteId) => {
      // Refresh the site list
      queryClient.invalidateQueries({
        queryKey: ["sites"],
      });

      // Refresh the individual site cache
      queryClient.invalidateQueries({
        queryKey: ["site", siteId],
      });
    },
  });
}
