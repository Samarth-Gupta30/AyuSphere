import {
  CheckCheck,
  Bell,
  Clock3,
  ExternalLink,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  useNotifications,
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
} from "../../hooks/useNotifications";

function formatNotificationTime(
  createdAt: string
) {
  const date = new Date(createdAt);

  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getNotificationPath(
  notification: {
    trialId: string | null;
    entityId: string | null;
    entityType: string | null;
  }
) {
  if (
    !notification.trialId ||
    !notification.entityType
  ) {
    return null;
  }

  const trialId = notification.trialId;
  const entityId = notification.entityId;

  switch (notification.entityType) {
    case "DATA_QUERY":
      return entityId
        ? `/trials/${trialId}/data-queries/${entityId}`
        : `/trials/${trialId}/data-queries`;

    case "SAFETY_EVENT":
      return entityId
        ? `/trials/${trialId}/safety-events/${entityId}`
        : `/trials/${trialId}/safety-events`;

    case "PROTOCOL_DEVIATION":
      return `/trials/${trialId}/protocol-deviations`;

    case "MILESTONE":
      return `/trials/${trialId}/milestones`;

    case "MONITORING_VISIT":
      return `/trials/${trialId}/monitoring`;

    case "TRIAL":
      return `/trials/${trialId}`;

    default:
      return `/trials/${trialId}`;
  }
}

export default function Notifications() {
  const navigate = useNavigate();

  const {
    data: notifications = [],
    isLoading,
    isError,
  } = useNotifications();

  const markRead =
    useMarkNotificationAsRead();

  const markAllRead =
    useMarkAllNotificationsAsRead();

  const handleNotificationClick = async (
    notification: (typeof notifications)[number]
  ) => {
    if (!notification.isRead) {
      await markRead.mutateAsync(notification.id);
    }

    const path = getNotificationPath(
      notification
    );

    if (path) {
      navigate(path);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-sm text-slate-500">
          Loading notifications...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Failed to load notifications.
      </div>
    );
  }

  const unreadCount =
    notifications.filter(
      (notification: (typeof notifications)[number]) => !notification.isRead
    ).length;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-5">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Bell size={19} />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Notifications
            </h1>
          </div>

          <p className="text-sm text-slate-500">
            Trial activity and actions that require
            your attention.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() =>
              markAllRead.mutate()
            }
            disabled={markAllRead.isPending}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CheckCheck size={16} />

            {markAllRead.isPending
              ? "Marking..."
              : "Mark all as read"}
          </button>
        )}
      </div>

      {/* Empty state */}
      {notifications.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <Bell
              size={21}
              className="text-slate-500"
            />
          </div>

          <h2 className="text-base font-semibold text-slate-900">
            You're all caught up
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            New trial activity will appear here.
          </p>
        </div>
      )}

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {notifications.map(
            (
              notification: (typeof notifications)[number],
              index: number
            ) => {
              const path =
                getNotificationPath(
                  notification
                );

              return (
                <div
                  key={notification.id}
                  className={`group relative flex gap-4 p-5 transition ${
                    index !==
                    notifications.length - 1
                      ? "border-b border-slate-100"
                      : ""
                  } ${
                    !notification.isRead
                      ? "bg-slate-50/70"
                      : "bg-white"
                  }`}
                >
                  {/* unread indicator */}
                  <div className="pt-1">
                    <div
                      className={`h-2.5 w-2.5 rounded-full ${
                        notification.isRead
                          ? "bg-slate-200"
                          : "bg-cyan-500"
                      }`}
                    />
                  </div>

                  {/* Content */}
                  <div
                    className={`min-w-0 flex-1 ${
                      path
                        ? "cursor-pointer"
                        : ""
                    }`}
                    onClick={() =>
                      path &&
                      handleNotificationClick(
                        notification
                      )
                    }
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3
                          className={`text-sm ${
                            notification.isRead
                              ? "font-medium text-slate-700"
                              : "font-semibold text-slate-900"
                          }`}
                        >
                          {notification.title}
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-slate-500">
                          {notification.message}
                        </p>
                      </div>

                      {path && (
                        <ExternalLink
                          size={16}
                          className="shrink-0 text-slate-400 opacity-0 transition group-hover:opacity-100"
                        />
                      )}
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                      <Clock3 size={13} />

                      {formatNotificationTime(
                        notification.createdAt
                      )}

                      {notification.trial && (
                        <>
                          <span>•</span>

                          <span>
                            {
                              notification.trial
                                .trialCode
                            }
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {!notification.isRead && (
                    <button
                      type="button"
                      onClick={() =>
                        markRead.mutate(
                          notification.id
                        )
                      }
                      className="self-start rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-white hover:text-slate-900"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              );
            }
          )}
        </div>
      )}
    </div>
  );
}