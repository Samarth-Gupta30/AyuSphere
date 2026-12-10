import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  FileText,
  Hash,
  Loader2,
  Save,
  UserRound,
  XCircle,
} from "lucide-react";

import {
  useVisit,
  useUpdateVisit,
  useUpdateVisitStatus,
} from "../../hooks/useVisits";

import type {
  UpdateVisitData,
  VisitStatus,
} from "../../api/visit.api";

export default function VisitDetails() {
  const {
    trialId,
    participantId,
    visitId,
  } = useParams<{
    trialId: string;
    participantId: string;
    visitId: string;
  }>();

  const navigate = useNavigate();

  const [errorMessage, setErrorMessage] =
    useState("");

  const [isEditing, setIsEditing] =
    useState(false);

  const [editVisitName, setEditVisitName] =
    useState("");

  const [editVisitNumber, setEditVisitNumber] =
    useState("");

  const [editScheduledDate, setEditScheduledDate] =
    useState("");

  const [editNotes, setEditNotes] =
    useState("");

  const {
    data: visit,
    isLoading,
    isError,
  } = useVisit(
    trialId,
    participantId,
    visitId
  );

  const statusMutation =
    useUpdateVisitStatus(
      trialId ?? "",
      participantId ?? "",
      visitId ?? ""
    );

  const updateMutation =
    useUpdateVisit(
      trialId ?? "",
      participantId ?? "",
      visitId ?? ""
    );

  if (
    !trialId ||
    !participantId ||
    !visitId
  ) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-red-200 bg-card p-8 text-center shadow-sm dark:border-red-800">
          <XCircle className="mx-auto mb-4 h-10 w-10 text-red-500 dark:text-red-400" />

          <h2 className="text-lg font-semibold text-primary">
            Visit information is incomplete
          </h2>

          <p className="mt-2 text-sm text-secondary">
            Trial ID, participant ID or visit ID is
            missing from the URL.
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
            Loading visit details...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !visit) {
    return (
      <div className="space-y-5">
        <Link
          to={`/trials/${trialId}/participants/${participantId}/visits`}
          className="inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-cyan-700 dark:hover:text-cyan-300"
        >
          ← Back to Visits
        </Link>

        <div className="rounded-2xl border border-red-200 bg-card p-8 shadow-sm dark:border-red-800">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-red-50 p-3 dark:bg-red-950/40">
              <XCircle className="h-6 w-6 text-red-500 dark:text-red-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-primary">
                Visit not found
              </h2>

              <p className="mt-1 text-sm text-secondary">
                The requested visit could not be loaded.
              </p>

              <Link
                to={`/trials/${trialId}/participants/${participantId}/visits`}
                className="mt-5 inline-flex rounded-xl border border-app bg-card px-4 py-2 text-sm font-medium text-secondary transition hover:bg-hover"
              >
                Return to Visits
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const loadedVisit = visit;

  function startEditing() {
    setErrorMessage("");

    setEditVisitName(
      loadedVisit.visitName
    );

    setEditVisitNumber(
      String(loadedVisit.visitNumber)
    );

    setEditScheduledDate(
      formatDateForInput(
        loadedVisit.scheduledDate
      )
    );

    setEditNotes(
      loadedVisit.notes ?? ""
    );

    setIsEditing(true);
  }

  function cancelEditing() {
    setErrorMessage("");

    setEditVisitName(
      loadedVisit.visitName
    );

    setEditVisitNumber(
      String(loadedVisit.visitNumber)
    );

    setEditScheduledDate(
      formatDateForInput(
        loadedVisit.scheduledDate
      )
    );

    setEditNotes(
      loadedVisit.notes ?? ""
    );

    setIsEditing(false);
  }

  async function handleUpdate(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setErrorMessage("");

    const trimmedName =
      editVisitName.trim();

    const visitNumber =
      Number(editVisitNumber);

    if (!trimmedName) {
      setErrorMessage(
        "Visit name is required."
      );
      return;
    }

    if (
      !Number.isInteger(visitNumber) ||
      visitNumber <= 0
    ) {
      setErrorMessage(
        "Visit number must be a whole number greater than 0."
      );
      return;
    }

    if (!editScheduledDate) {
      setErrorMessage(
        "Scheduled date is required."
      );
      return;
    }

    const payload: UpdateVisitData = {
      visitName: trimmedName,
      visitNumber,
      scheduledDate:
        editScheduledDate,
      notes:
        editNotes.trim() || null,
    };

    try {
      await updateMutation.mutateAsync(
        payload
      );

      setIsEditing(false);
    } catch (error: unknown) {
      const errorRecord =
        typeof error === "object" &&
        error !== null
          ? (error as Record<
              string,
              unknown
            >)
          : undefined;

      const response =
        typeof errorRecord?.response ===
          "object" &&
        errorRecord.response !== null
          ? (errorRecord.response as Record<
              string,
              unknown
            >)
          : undefined;

      const data =
        typeof response?.data === "object" &&
        response.data !== null
          ? (response.data as Record<
              string,
              unknown
            >)
          : undefined;

      setErrorMessage(
        (typeof data?.message === "string" &&
          data.message) ||
          (error instanceof Error
            ? error.message
            : "Failed to update visit.")
      );
    }
  }

  async function changeStatus(
    status:
      | "COMPLETED"
      | "MISSED"
      | "CANCELLED"
  ) {
    setErrorMessage("");

    try {
      await statusMutation.mutateAsync(
        status
      );
    } catch (error: unknown) {
      const errorRecord =
        typeof error === "object" &&
        error !== null
          ? (error as Record<
              string,
              unknown
            >)
          : undefined;

      const response =
        typeof errorRecord?.response ===
          "object" &&
        errorRecord.response !== null
          ? (errorRecord.response as Record<
              string,
              unknown
            >)
          : undefined;

      const data =
        typeof response?.data === "object" &&
        response.data !== null
          ? (response.data as Record<
              string,
              unknown
            >)
          : undefined;

      setErrorMessage(
        (typeof data?.message === "string" &&
          data.message) ||
          (error instanceof Error
            ? error.message
            : "Failed to update visit.")
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <Link
        to={`/trials/${trialId}/participants/${participantId}/visits`}
        className="inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-cyan-700 dark:hover:text-cyan-300"
      >
        ← Back to Visits
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-cyan-50 p-2.5 dark:bg-cyan-950/40">
            <CalendarCheck2 className="h-6 w-6 text-cyan-700 dark:text-cyan-300" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-primary">
                {visit.visitName}
              </h1>

              <StatusBadge
                status={visit.status}
              />
            </div>

            <p className="mt-1 text-sm text-secondary">
              Visit #{visit.visitNumber} · Participant
              visit record
            </p>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-app bg-card px-4 py-2.5 text-sm font-semibold text-secondary shadow-sm transition hover:bg-hover"
          >
            <Edit3 className="h-4 w-4" />
            Edit Visit
          </button>
        )}
      </div>

      {/* Error */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/40"
        >
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500 dark:text-red-400" />

          <div>
            <p className="text-sm font-semibold text-red-800 dark:text-red-200">
              Unable to update visit
            </p>

            <p className="mt-0.5 text-sm text-red-700 dark:text-red-300">
              {errorMessage}
            </p>
          </div>
        </div>
      )}

      {/* Edit Visit */}
      {isEditing && (
        <form
          onSubmit={handleUpdate}
          className="overflow-hidden rounded-2xl border border-cyan-200 bg-card shadow-sm dark:border-cyan-800"
        >
          <div className="border-b border-cyan-100 bg-cyan-50/40 px-5 py-4 dark:border-cyan-900 dark:bg-cyan-950/20 md:px-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-100 p-2.5 dark:bg-cyan-900/50">
                <Edit3 className="h-5 w-5 text-cyan-700 dark:text-cyan-300" />
              </div>

              <div>
                <h2 className="text-base font-semibold text-primary">
                  Edit Visit
                </h2>

                <p className="text-xs text-secondary">
                  Update the scheduled visit information
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-5 p-5 md:p-6">
            {/* Visit Name */}
            <div>
              <label
                htmlFor="editVisitName"
                className="mb-2 block text-sm font-medium text-secondary"
              >
                Visit Name
                <span className="ml-1 text-red-500 dark:text-red-400">
                  *
                </span>
              </label>

              <div className="relative">
                <CalendarCheck2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />

                <input
                  id="editVisitName"
                  type="text"
                  value={editVisitName}
                  onChange={(event) =>
                    setEditVisitName(
                      event.target.value
                    )
                  }
                  disabled={
                    updateMutation.isPending
                  }
                  className="field-input pl-10 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
            </div>

            {/* Visit Number + Scheduled Date */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="editVisitNumber"
                  className="mb-2 block text-sm font-medium text-secondary"
                >
                  Visit Number
                  <span className="ml-1 text-red-500 dark:text-red-400">
                    *
                  </span>
                </label>

                <div className="relative">
                  <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />

                  <input
                    id="editVisitNumber"
                    type="number"
                    min="1"
                    step="1"
                    value={editVisitNumber}
                    onChange={(event) =>
                      setEditVisitNumber(
                        event.target.value
                      )
                    }
                    disabled={
                      updateMutation.isPending
                    }
                    className="field-input pl-10 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="editScheduledDate"
                  className="mb-2 block text-sm font-medium text-secondary"
                >
                  Scheduled Date
                  <span className="ml-1 text-red-500 dark:text-red-400">
                    *
                  </span>
                </label>

                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />

                  <input
                    id="editScheduledDate"
                    type="date"
                    value={editScheduledDate}
                    onChange={(event) =>
                      setEditScheduledDate(
                        event.target.value
                      )
                    }
                    disabled={
                      updateMutation.isPending
                    }
                    className="field-input pl-10 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label
                htmlFor="editNotes"
                className="mb-2 block text-sm font-medium text-secondary"
              >
                Notes
              </label>

              <div className="relative">
                <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />

                <textarea
                  id="editNotes"
                  value={editNotes}
                  onChange={(event) =>
                    setEditNotes(
                      event.target.value
                    )
                  }
                  disabled={
                    updateMutation.isPending
                  }
                  rows={5}
                  placeholder="Add any relevant visit notes..."
                  className="field-input resize-y pl-10 leading-6 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
            </div>
          </div>

          {/* Edit actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-subtle bg-hover px-5 py-4 sm:flex-row sm:justify-end md:px-6">
            <button
              type="button"
              onClick={cancelEditing}
              disabled={
                updateMutation.isPending
              }
              className="inline-flex items-center justify-center rounded-xl border border-app bg-card px-5 py-2.5 text-sm font-medium text-secondary transition hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                updateMutation.isPending
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#123552] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Visit overview */}
      <section className="rounded-2xl border border-app bg-card shadow-sm">
        <div className="border-b border-subtle px-5 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-2.5 dark:bg-cyan-950/40">
              <CalendarDays className="h-5 w-5 text-cyan-700 dark:text-cyan-300" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-primary">
                Visit Information
              </h2>

              <p className="text-xs text-secondary">
                Schedule and status information for this visit
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4 md:p-6">
          <InfoCard
            label="Visit Number"
            value={`Visit ${visit.visitNumber}`}
            icon={
              <Hash className="h-4 w-4" />
            }
          />

          <InfoCard
            label="Scheduled Date"
            value={formatDate(
              visit.scheduledDate
            )}
            icon={
              <CalendarDays className="h-4 w-4" />
            }
          />

          <InfoCard
            label="Actual Date"
            value={formatDate(
              visit.actualDate
            )}
            icon={
              <CheckCircle2 className="h-4 w-4" />
            }
          />

          <InfoCard
            label="Status"
            value={
              <StatusBadge
                status={visit.status}
              />
            }
            icon={
              <Clock3 className="h-4 w-4" />
            }
          />
        </div>
      </section>

      {/* Participant context */}
      <section className="rounded-2xl border border-app bg-card shadow-sm">
        <div className="border-b border-subtle px-5 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-hover p-2.5">
              <UserRound className="h-5 w-5 text-secondary" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-primary">
                Participant Context
              </h2>

              <p className="text-xs text-secondary">
                This visit belongs to the selected participant
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 md:p-6">
          <InfoCard
            label="Participant ID"
            value={participantId}
            icon={
              <UserRound className="h-4 w-4" />
            }
          />

          <InfoCard
            label="Visit Record"
            value={visit.id}
            icon={
              <FileText className="h-4 w-4" />
            }
          />
        </div>
      </section>

      {/* Notes */}
      <section className="rounded-2xl border border-app bg-card shadow-sm">
        <div className="border-b border-subtle px-5 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-hover p-2.5">
              <FileText className="h-5 w-5 text-secondary" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-primary">
                Visit Notes
              </h2>

              <p className="text-xs text-secondary">
                Additional information recorded for this visit
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 md:p-6">
          {visit.notes ? (
            <p className="whitespace-pre-wrap text-sm leading-6 text-secondary">
              {visit.notes}
            </p>
          ) : (
            <div className="rounded-xl border border-dashed border-subtle bg-hover p-6 text-center">
              <FileText className="mx-auto h-6 w-6 text-muted" />

              <p className="mt-2 text-sm font-medium text-secondary">
                No notes recorded
              </p>

              <p className="mt-1 text-xs text-muted">
                No additional information has been added to
                this visit.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Actions */}
      {visit.status === "SCHEDULED" && (
        <section className="rounded-2xl border border-app bg-card shadow-sm">
          <div className="border-b border-subtle px-5 py-4 md:px-6">
            <h2 className="text-base font-semibold text-primary">
              Visit Actions
            </h2>

            <p className="mt-0.5 text-xs text-secondary">
              Update the current visit status
            </p>
          </div>

          <div className="flex flex-col gap-3 p-5 sm:flex-row md:p-6">
            <button
              type="button"
              onClick={() =>
                changeStatus("COMPLETED")
              }
              disabled={
                statusMutation.isPending
              }
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {statusMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}

              Complete Visit
            </button>

            <button
              type="button"
              onClick={() =>
                changeStatus("MISSED")
              }
              disabled={
                statusMutation.isPending
              }
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {statusMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Clock3 className="h-4 w-4" />
              )}

              Mark Missed
            </button>

            <button
              type="button"
              onClick={() =>
                changeStatus("CANCELLED")
              }
              disabled={
                statusMutation.isPending
              }
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {statusMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}

              Cancel Visit
            </button>
          </div>
        </section>
      )}

      {/* Bottom navigation */}
      <div className="flex flex-col gap-3 border-t border-app pt-5 sm:flex-row sm:justify-between">
        <Link
          to={`/trials/${trialId}/participants/${participantId}`}
          className="inline-flex items-center justify-center rounded-xl border border-app bg-card px-4 py-2.5 text-sm font-medium text-secondary transition hover:bg-hover"
        >
          Back to Participant
        </Link>

        <Link
          to={`/trials/${trialId}/participants/${participantId}/visits`}
          className="inline-flex items-center justify-center rounded-xl bg-[#0B2239] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#123552]"
        >
          View All Visits
        </Link>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Info Card                                                                  */
/* -------------------------------------------------------------------------- */

function InfoCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-app bg-hover p-4">
      <div className="flex items-start gap-3">
        <div className="rounded-lg border border-app bg-card p-2 text-secondary shadow-sm">
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {label}
          </p>

          <div className="mt-1.5 wrap-break-words text-sm font-semibold text-primary">
            {value}
          </div>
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
    string
  > = {
    SCHEDULED:
      "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300",

    COMPLETED:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",

    MISSED:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300",

    CANCELLED:
      "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  };

  const icons: Record<
    VisitStatus,
    React.ReactNode
  > = {
    SCHEDULED: (
      <Clock3 className="h-3.5 w-3.5" />
    ),

    COMPLETED: (
      <CheckCircle2 className="h-3.5 w-3.5" />
    ),

    MISSED: (
      <XCircle className="h-3.5 w-3.5" />
    ),

    CANCELLED: (
      <XCircle className="h-3.5 w-3.5" />
    ),
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {icons[status]}

      {status.replaceAll("_", " ")}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Date Formatter                                                             */
/* -------------------------------------------------------------------------- */

function formatDate(
  date?: string | null
) {
  if (!date) {
    return "—";
  }

  return new Date(date).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

/* -------------------------------------------------------------------------- */
/* Date Input Formatter                                                       */
/* -------------------------------------------------------------------------- */

function formatDateForInput(
  date?: string | null
) {
  if (!date) {
    return "";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  const year = parsedDate.getFullYear();

  const month = String(
    parsedDate.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    parsedDate.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}