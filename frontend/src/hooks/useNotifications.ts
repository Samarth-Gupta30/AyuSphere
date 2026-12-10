import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

// IMPORTANT:
// Change this import to your existing axios/API instance.
// Do NOT create a second axios instance.
import api from "../api/axios";

export interface Notification {
  id: string;
  userId: string;
  trialId: string | null;

  type: string;

  title: string;
  message: string;

  entityId: string | null;
  entityType: string | null;

  isRead: boolean;
  createdAt: string;

  trial?: {
    id: string;
    trialCode: string;
    title: string;
  } | null;
}

interface NotificationsResponse {
  success: boolean;
  notifications: Notification[];
}

interface UnreadCountResponse {
  success: boolean;
  count: number;
}

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const response =
        await api.get<NotificationsResponse>(
          "/notifications"
        );

      return response.data.notifications;
    },

    // Refresh periodically without WebSockets.
    refetchInterval: 30_000,

    staleTime: 10_000,
  });
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: ["notifications", "unread-count"],

    queryFn: async () => {
      const response =
        await api.get<UnreadCountResponse>(
          "/notifications/unread-count"
        );

      return response.data.count;
    },

    refetchInterval: 30_000,

    staleTime: 10_000,
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await api.patch(
        `/notifications/${notificationId}/read`
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notifications"],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "notifications",
          "unread-count",
        ],
      });
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await api.patch(
        "/notifications/read-all"
      );

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notifications"],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "notifications",
          "unread-count",
        ],
      });
    },
  });
}