import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getStudies,
  createStudy,
  submitStudy,
  approveStudy,
  rejectStudy,
  resubmitStudy,
  type CreateStudyRequest,
} from "../api/study.api";

export const studyKeys = {
  all: ["studies"] as const,

  detail: (studyId: string) =>
    ["studies", studyId] as const,
};

/* =========================
   GET STUDIES
========================= */

export function useStudies() {
  return useQuery({
    queryKey: studyKeys.all,
    queryFn: getStudies,
  });
}

/* =========================
   CREATE STUDY
========================= */

export function useCreateStudy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateStudyRequest) =>
      createStudy(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: studyKeys.all,
      });
    },
  });
}

/* =========================
   SUBMIT STUDY
========================= */

export function useSubmitStudy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (studyId: string) =>
      submitStudy(studyId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: studyKeys.all,
      });
    },
  });
}

/* =========================
   APPROVE STUDY
========================= */

export function useApproveStudy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (studyId: string) =>
      approveStudy(studyId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: studyKeys.all,
      });
    },
  });
}

/* =========================
   REJECT STUDY
========================= */

export function useRejectStudy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      studyId,
      reason,
    }: {
      studyId: string;
      reason: string;
    }) =>
      rejectStudy(studyId, reason),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: studyKeys.all,
      });
    },
  });
}

/* =========================
   RESUBMIT STUDY
========================= */

export function useResubmitStudy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (studyId: string) =>
      resubmitStudy(studyId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: studyKeys.all,
      });
    },
  });
}