import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  disableUser,
  enableUser,
  getUsers,
  type GetUsersParams,
} from "../api/user.api";

export const userKeys = {
  all: ["users"] as const,
};

export function useUsers(
  params?: GetUsersParams
) {
  return useQuery({
    queryKey: [
      ...userKeys.all,
      params,
    ],
    queryFn: () => getUsers(params),
  });
}

export function useDisableUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      disableUser(userId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
}

export function useEnableUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      enableUser(userId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: userKeys.all,
      });
    },
  });
}