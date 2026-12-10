import { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  Loader2,
  Plus,
  XCircle,
} from "lucide-react";

import {
  getParticipantVisits,
  updateVisitStatus,
  type VisitStatus,
} from "../../api/visit.api";

export default function Visit() {
  const { trialId, participantId } = useParams<{
    trialId: string;
    participantId: string;
  }>();

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [updatingVisitId, setUpdatingVisitId] =
    useState<string | null>(null);

  const {
    data: visits = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: [
      "participant-visits",
      trialId,
      participantId,
    ],
    queryFn: () =>
      getParticipantVisits(
        trialId!,
        participantId!
      ),
    enabled: Boolean(trialId && participantId),
  });

  const statusMutation = useMutation({
    mutationFn: async ({
      visitId,
      status,
    }: {
      visitId: string;
      status: VisitStatus;
    }) => {
      return updateVisitStatus(
        trialId!,
        participantId!,
        visitId,
        status
      );
    },

    onMutate: ({ visitId }) => {
      setUpdatingVisitId(visitId);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "participant-visits",
          trialId,
          participantId,
        ],
      });
    },

    onSettled: () => {
      setUpdatingVisitId(null);
    },
  });

  if (!trialId || !participantId) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-red-200 bg-card p-8 text-center shadow-sm dark:border-red-800">
          <XCircle className="mx-auto mb-4 h-10 w-10 text-red-500 dark:text-red-400" />

          <h2 className="text-lg font-semibold text-primary">
            Visit information is incomplete
          </h2>

          <p className="mt-2 text-sm text-secondary">
            Trial ID or Participant ID is missing from the URL.
          </p>

          <button
            type="button"
            onClick={() => navigate("/trials")}
            className="mt-6 rounded-xl bg-[#0B2239] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#123552]"
          >
            Back to Trials
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-secondary">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-600 dark:text-cyan-400" />

          <p className="text-sm">
            Loading participant visits...
          </p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-5">
        <Link
          to={`/trials/${trialId}/participants/${participantId}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-cyan-700 dark:hover:text-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Participant
        </Link>

        <div className="rounded-2xl border border-red-200 bg-card p-8 shadow-sm dark:border-red-800">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-red-50 p-3 dark:bg-red-950/40">
              <XCircle className="h-6 w-6 text-red-500 dark:text-red-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-primary">
                Failed to load visits
              </h2>

              <p className="mt-1 text-sm text-secondary">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong while loading visits."}
              </p>

              <button
                type="button"
                onClick={() => navigate(-1)}
                className="mt-5 rounded-xl border border-app bg-card px-4 py-2 text-sm font-medium text-secondary transition hover:bg-hover"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const scheduledCount = visits.filter(
    (visit) => visit.status === "SCHEDULED"
  ).length;

  const completedCount = visits.filter(
    (visit) => visit.status === "COMPLETED"
  ).length;

  const missedCount = visits.filter(
    (visit) => visit.status === "MISSED"
  ).length;

  const cancelledCount = visits.filter(
    (visit) => visit.status === "CANCELLED"
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <Link
            to={`/trials/${trialId}/participants/${participantId}`}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-cyan-700 dark:hover:text-cyan-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Participant
          </Link>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-2.5 dark:bg-cyan-950/40">
              <CalendarDays className="h-6 w-6 text-cyan-700 dark:text-cyan-300" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-primary">
                Participant Visits
              </h1>

              <p className="mt-1 text-sm text-secondary">
                Manage the complete visit schedule and history for
                this participant.
              </p>
            </div>
          </div>
        </div>

        <Link
          to={`/trials/${trialId}/participants/${participantId}/visits/create`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#123552]"
        >
          <Plus className="h-4 w-4" />
          Schedule Visit
        </Link>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryCard
          label="Total Visits"
          value={visits.length}
          icon={<CalendarDays className="h-5 w-5" />}
        />

        <SummaryCard
          label="Scheduled"
          value={scheduledCount}
          icon={<Clock3 className="h-5 w-5" />}
        />

        <SummaryCard
          label="Completed"
          value={completedCount}
          icon={<CheckCircle2 className="h-5 w-5" />}
        />

        <SummaryCard
          label="Missed / Cancelled"
          value={missedCount + cancelledCount}
          icon={<XCircle className="h-5 w-5" />}
        />
      </div>

      {/* Visits section */}
      <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-subtle px-5 py-4 md:flex-row md:items-center md:justify-between md:px-6">
          <div>
            <h2 className="text-base font-semibold text-primary">
              Visit Schedule
            </h2>

            <p className="mt-0.5 text-xs text-muted">
              Scheduled and historical participant visits
            </p>
          </div>

          {visits.length > 0 && (
            <span className="w-fit rounded-full border border-app bg-hover px-3 py-1 text-xs font-semibold text-secondary">
              {visits.length}{" "}
              {visits.length === 1 ? "visit" : "visits"}
            </span>
          )}
        </div>

        {visits.length === 0 ? (
          <div className="p-8 md:p-12">
            <div className="rounded-xl border border-dashed border-subtle bg-hover p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-card shadow-sm ring-1 ring-(--color-border)]">
                <CalendarDays className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-primary">
                No visits scheduled
              </h3>

              <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-secondary">
                No visits have been created for this participant yet.
                Schedule the first visit to begin the participant's
                clinical visit timeline.
              </p>

              <Link
                to={`/trials/${trialId}/participants/${participantId}/visits/create`}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B2239] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#123552]"
              >
                <Plus className="h-4 w-4" />
                Schedule First Visit
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-225 w-full">
              <thead>
                <tr className="border-b border-subtle bg-hover">
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                    Visit
                  </th>

                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                    Scheduled
                  </th>

                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                    Actual
                  </th>

                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                    Status
                  </th>

                  <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-muted">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-(--color-border-subtle)]">
                {visits.map((visit) => (
                  <tr
                    key={visit.id}
                    className="transition hover:bg-hover"
                  >
                    {/* Visit */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
                          <CalendarCheck2 className="h-4 w-4" />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-primary">
                            {visit.visitName}
                          </p>

                          <p className="mt-0.5 text-xs text-muted">
                            Visit {visit.visitNumber}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Scheduled */}
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="text-sm font-medium text-secondary">
                        {formatDate(visit.scheduledDate)}
                      </div>
                    </td>

                    {/* Actual */}
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="text-sm text-secondary">
                        {formatDate(visit.actualDate)}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="whitespace-nowrap px-6 py-4">
                      <StatusBadge status={visit.status} />
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/trials/${trialId}/participants/${participantId}/visits/${visit.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-app bg-card px-3 py-1.5 text-xs font-semibold text-secondary transition hover:bg-hover hover:border-cyan-300 dark:hover:border-cyan-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>

                        {visit.status === "SCHEDULED" && (
                          <button
                            type="button"
                            disabled={
                              updatingVisitId === visit.id
                            }
                            onClick={() =>
                              statusMutation.mutate({
                                visitId: visit.id,
                                status: "COMPLETED",
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/40 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {updatingVisitId === visit.id ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Updating
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Complete
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Summary Card                                                               */
/* -------------------------------------------------------------------------- */

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-app bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {label}
          </p>

          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-primary">
            {value}
          </p>
        </div>

        <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
          {icon}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Status Badge                                                               */
/* -------------------------------------------------------------------------- */

function StatusBadge({
  status,
}: {
  status: VisitStatus;
}) {
  const styles: Record<
    VisitStatus,
    {
      wrapper: string;
      icon: React.ReactNode;
    }
  > = {
    SCHEDULED: {
      wrapper:
        "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300",
      icon: <Clock3 className="h-3.5 w-3.5" />,
    },

    COMPLETED: {
      wrapper:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",
      icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    },

    MISSED: {
      wrapper:
        "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300",
      icon: <XCircle className="h-3.5 w-3.5" />,
    },

    CANCELLED: {
      wrapper:
        "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
      icon: <XCircle className="h-3.5 w-3.5" />,
    },
  };

  const current = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${current.wrapper}`}
    >
      {current.icon}

      {status.replaceAll("_", " ")}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Date Formatter                                                             */
/* -------------------------------------------------------------------------- */

function formatDate(date?: string | null) {
  if (!date) {
    return "—";
  }

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}






