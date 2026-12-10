import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Edit3,
  FileText,
  Mail,
  MapPin,
  Save,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

import {
  useMonitoringVisit,
  useChangeMonitoringVisitStatus,
  useUpdateMonitoringVisit,
} from "../../hooks/useMonitoring";

export default function MonitoringDetails() {
  const {
    trialId,
    monitoringVisitId,
  } = useParams<{
    trialId: string;
    monitoringVisitId: string;
  }>();

  const [errorMessage, setErrorMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const [editVisitType, setEditVisitType] = useState("");
  const [editPlannedDate, setEditPlannedDate] = useState("");
  const [editActualDate, setEditActualDate] = useState("");
  const [editSummary, setEditSummary] = useState("");
  const [editFollowUpRequired, setEditFollowUpRequired] =
    useState(false);

  const {
    data: visit,
    isLoading,
    isError,
  } = useMonitoringVisit(
    trialId,
    monitoringVisitId
  );

  const statusMutation =
    useChangeMonitoringVisitStatus(
      trialId!,
      monitoringVisitId!
    );

  const updateMutation =
    useUpdateMonitoringVisit(
      trialId!,
      monitoringVisitId!
    );

  if (!trialId || !monitoringVisitId) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-5 text-sm font-medium text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          Monitoring visit information is missing.
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="h-5 w-40 animate-pulse rounded bg-hover" />

        <div className="h-32 animate-pulse rounded-2xl bg-card" />

        <div className="grid gap-5 md:grid-cols-2">
          <div className="h-28 animate-pulse rounded-2xl bg-card" />
          <div className="h-28 animate-pulse rounded-2xl bg-card" />
          <div className="h-28 animate-pulse rounded-2xl bg-card" />
          <div className="h-28 animate-pulse rounded-2xl bg-card" />
        </div>
      </div>
    );
  }

  if (isError || !visit) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-5 text-sm font-medium text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          Monitoring visit not found.
        </div>
      </div>
    );
  }

  function startEditing() {
    if (!visit) return;

    setErrorMessage("");

    setEditVisitType(visit.visitType);

    setEditPlannedDate(
      visit.plannedDate
        ? new Date(visit.plannedDate)
            .toISOString()
            .slice(0, 10)
        : ""
    );

    setEditActualDate(
      visit.actualDate
        ? new Date(visit.actualDate)
            .toISOString()
            .slice(0, 10)
        : ""
    );

    setEditSummary(visit.summary ?? "");
    setEditFollowUpRequired(visit.followUpRequired);

    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setErrorMessage("");
  }

  async function handleUpdate(
    event: React.FormEvent
  ) {
    event.preventDefault();
    setErrorMessage("");

    if (!editVisitType.trim()) {
      setErrorMessage("Visit type is required.");
      return;
    }

    if (!editPlannedDate) {
      setErrorMessage("Planned date is required.");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        visitType: editVisitType.trim(),
        plannedDate: editPlannedDate,
        actualDate: editActualDate || undefined,
        summary: editSummary.trim() || undefined,
        followUpRequired: editFollowUpRequired,
      });

      setIsEditing(false);
    } catch (error: unknown) {
      const typedError = error as {
        response?: {
          data?: {
            message?: unknown;
          };
        };
        message?: unknown;
      };

      setErrorMessage(
        (typeof typedError.response?.data?.message === "string"
          ? typedError.response.data.message
          : undefined) ??
          (typeof typedError.message === "string"
            ? typedError.message
            : undefined) ??
          "Failed to update monitoring visit."
      );
    }
  }

  async function changeStatus(
    status: "COMPLETED" | "CANCELLED"
  ) {
    setErrorMessage("");

    try {
      await statusMutation.mutateAsync(status);
    } catch (error: unknown) {
      const typedError = error as {
        response?: {
          data?: {
            message?: unknown;
          };
        };
        message?: unknown;
      };

      setErrorMessage(
        (typeof typedError.response?.data?.message === "string"
          ? typedError.response.data.message
          : undefined) ??
          (typeof typedError.message === "string"
            ? typedError.message
            : undefined) ??
          "Failed to update status."
      );
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Back */}
      <Link
        to={`/trials/${trialId}/monitoring`}
        className="
          inline-flex
          items-center
          gap-2
          text-sm
          font-medium
          text-secondary
          transition-colors
          hover:text-cyan-700
          dark:hover:text-cyan-300
        "
      >
        <ArrowLeft size={16} />
        Back to Monitoring
      </Link>

      {/* Header */}
      <div className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
        <div className="relative px-5 py-6 md:px-7 md:py-7">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-4">
              <div
                className="
                  flex
                  h-12
                  w-12
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-cyan-50
                  text-cyan-700
                  dark:bg-cyan-950/40
                  dark:text-cyan-300
                "
              >
                <ClipboardCheck size={22} />
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                    Monitoring Visit
                  </span>

                  <span className="text-muted">•</span>

                  <span className="text-xs text-secondary">
                    {visit.visitType}
                  </span>
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">
                  Monitoring Visit
                </h1>

                <p className="mt-2 text-sm text-secondary">
                  Monitoring activity for{" "}
                  <span className="font-medium text-primary">
                    {visit.site?.name ?? visit.siteId}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={visit.status} />

              <button
                type="button"
                onClick={startEditing}
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  border
                  border-cyan-200
                  bg-cyan-50
                  px-4
                  py-2
                  text-sm
                  font-semibold
                  text-cyan-700
                  transition
                  hover:bg-cyan-100
                  dark:border-cyan-800
                  dark:bg-cyan-950/40
                  dark:text-cyan-300
                  dark:hover:bg-cyan-900/50
                "
              >
                <Edit3 size={16} />
                Edit Visit
              </button>
            </div>
          </div>
        </div>

        {/* Quick information */}
        <div className="grid border-t border-subtle sm:grid-cols-3">
          <QuickStat
            icon={<MapPin size={17} />}
            label="Site"
            value={visit.site?.name ?? visit.siteId}
          />

          <QuickStat
            icon={<CalendarDays size={17} />}
            label="Planned Date"
            value={formatDate(visit.plannedDate)}
          />

          <QuickStat
            icon={<UserRound size={17} />}
            label="Monitor"
            value={visit.monitor?.name ?? visit.monitorId}
          />
        </div>
      </div>

      {/* Error */}
      {errorMessage && (
        <div
          className="
            flex
            items-start
            gap-3
            rounded-xl
            border
            border-red-200
            bg-red-50
            px-4
            py-3.5
            text-sm
            text-red-700
            dark:border-red-800
            dark:bg-red-950/40
            dark:text-red-300
          "
        >
          <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-500 dark:bg-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Edit Form */}
      {isEditing && (
        <section className="overflow-hidden rounded-2xl border border-cyan-200 bg-card shadow-sm dark:border-cyan-900">
          <div className="border-b border-subtle bg-hover px-5 py-5 md:px-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div
                  className="
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-cyan-50
                    text-cyan-700
                    dark:bg-cyan-950/40
                    dark:text-cyan-300
                  "
                >
                  <Edit3 size={18} />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-primary">
                    Edit Monitoring Visit
                  </h2>

                  <p className="mt-1 text-sm text-secondary">
                    Update the schedule, outcome, and monitoring notes.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={cancelEditing}
                disabled={updateMutation.isPending}
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-app
                  bg-card
                  text-secondary
                  transition
                  hover:bg-hover
                  hover:text-primary
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
                aria-label="Cancel editing"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          <form
            onSubmit={handleUpdate}
            className="space-y-6 p-5 md:p-6"
          >
            {/* Visit Details */}
            <div className="grid gap-5 md:grid-cols-2">
              {/* Visit Type */}
              <div>
                <label
                  htmlFor="editVisitType"
                  className="field-label"
                >
                  Visit Type{" "}
                  <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <ClipboardCheck
                    size={17}
                    className="
                      pointer-events-none
                      absolute
                      left-3.5
                      top-3.5
                      text-muted
                    "
                  />

                  <input
                    id="editVisitType"
                    value={editVisitType}
                    onChange={(event) =>
                      setEditVisitType(event.target.value)
                    }
                    placeholder="e.g. Routine Monitoring"
                    className="field-input pl-10"
                  />
                </div>
              </div>

              {/* Planned Date */}
              <div>
                <label
                  htmlFor="editPlannedDate"
                  className="field-label"
                >
                  Planned Date{" "}
                  <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="
                      pointer-events-none
                      absolute
                      left-3.5
                      top-3.5
                      text-muted
                    "
                  />

                  <input
                    id="editPlannedDate"
                    type="date"
                    value={editPlannedDate}
                    onChange={(event) =>
                      setEditPlannedDate(event.target.value)
                    }
                    className="field-input pl-10"
                  />
                </div>
              </div>

              {/* Actual Date */}
              <div>
                <label
                  htmlFor="editActualDate"
                  className="field-label"
                >
                  Actual Date
                </label>

                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="
                      pointer-events-none
                      absolute
                      left-3.5
                      top-3.5
                      text-muted
                    "
                  />

                  <input
                    id="editActualDate"
                    type="date"
                    value={editActualDate}
                    onChange={(event) =>
                      setEditActualDate(event.target.value)
                    }
                    className="field-input pl-10"
                  />
                </div>

                <p className="mt-1.5 text-xs text-muted">
                  Leave empty if the visit has not occurred yet.
                </p>
              </div>

              {/* Follow-up */}
              <div className="flex items-end">
                <label
                  className="
                    flex
                    w-full
                    cursor-pointer
                    items-start
                    gap-3
                    rounded-xl
                    border
                    border-app
                    bg-hover
                    p-4
                    transition
                    hover:border-cyan-300
                    dark:hover:border-cyan-800
                  "
                >
                  <input
                    type="checkbox"
                    checked={editFollowUpRequired}
                    onChange={(event) =>
                      setEditFollowUpRequired(
                        event.target.checked
                      )
                    }
                    className="
                      mt-0.5
                      h-4
                      w-4
                      rounded
                      border-slate-300
                      text-cyan-700
                      focus:ring-cyan-600
                      dark:border-slate-600
                    "
                  />

                  <span>
                    <span className="flex items-center gap-2 text-sm font-semibold text-primary">
                      <Clock3
                        size={16}
                        className="text-cyan-700 dark:text-cyan-300"
                      />
                      Follow-up required
                    </span>

                    <span className="mt-1 block text-xs leading-5 text-secondary">
                      Additional action or follow-up is expected after
                      monitoring.
                    </span>
                  </span>
                </label>
              </div>
            </div>

            {/* Summary */}
            <div>
              <label
                htmlFor="editSummary"
                className="field-label"
              >
                Visit Summary
              </label>

              <textarea
                id="editSummary"
                value={editSummary}
                onChange={(event) =>
                  setEditSummary(event.target.value)
                }
                rows={5}
                placeholder="Add monitoring observations, findings, or notes..."
                className="field-input resize-y leading-6"
              />
            </div>

            {/* Read-only assignment */}
            <div className="grid gap-4 border-t border-subtle pt-5 md:grid-cols-2">
              <ReadOnlyField
                icon={<MapPin size={16} />}
                label="Site"
                value={visit.site?.name ?? visit.siteId}
              />

              <ReadOnlyField
                icon={<UserRound size={16} />}
                label="Monitor"
                value={visit.monitor?.name ?? visit.monitorId}
              />
            </div>

            {/* Form Footer */}
            <div className="flex flex-col-reverse gap-3 border-t border-subtle pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cancelEditing}
                disabled={updateMutation.isPending}
                className="
                  inline-flex
                  h-11
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-app
                  bg-card
                  px-5
                  text-sm
                  font-semibold
                  text-secondary
                  transition
                  hover:bg-hover
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="
                  inline-flex
                  h-11
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-[#08746F]
                  px-6
                  text-sm
                  font-semibold
                  text-white
                  shadow-sm
                  transition
                  hover:bg-[#076761]
                  focus:outline-none
                  focus:ring-4
                  focus:ring-[#08746F]/15
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                <Save size={17} />

                {updateMutation.isPending
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Information */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-primary">
            Visit Information
          </h2>

          <p className="mt-1 text-sm text-secondary">
            Key details associated with this monitoring activity.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Info
            icon={<MapPin size={17} />}
            label="Site"
            value={visit.site?.name ?? visit.siteId}
          />

          <Info
            icon={<MapPin size={17} />}
            label="Site City"
            value={visit.site?.city ?? "—"}
          />

          <Info
            icon={<UserRound size={17} />}
            label="Monitor"
            value={visit.monitor?.name ?? visit.monitorId}
          />

          <Info
            icon={<Mail size={17} />}
            label="Monitor Email"
            value={visit.monitor?.email ?? "—"}
          />

          <Info
            icon={<ClipboardCheck size={17} />}
            label="Visit Type"
            value={visit.visitType}
          />

          <Info
            icon={<CalendarDays size={17} />}
            label="Planned Date"
            value={formatDate(visit.plannedDate)}
          />

          <Info
            icon={<CalendarDays size={17} />}
            label="Actual Date"
            value={formatDate(visit.actualDate)}
          />

          <Info
            icon={
              visit.followUpRequired ? (
                <Clock3 size={17} />
              ) : (
                <CheckCircle2 size={17} />
              )
            }
            label="Follow-up"
            value={
              visit.followUpRequired
                ? "Required"
                : "Not Required"
            }
          />
        </div>
      </section>

      {/* Summary */}
      <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
        <div className="flex items-center gap-3 border-b border-subtle px-5 py-4 md:px-6">
          <div
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-lg
              bg-cyan-50
              text-cyan-700
              dark:bg-cyan-950/40
              dark:text-cyan-300
            "
          >
            <FileText size={17} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-primary">
              Visit Summary
            </h2>

            <p className="text-xs text-secondary">
              Notes and observations associated with this visit.
            </p>
          </div>
        </div>

        <div className="px-5 py-5 md:px-6">
          <p className="whitespace-pre-wrap text-sm leading-7 text-secondary">
            {visit.summary || "No summary provided."}
          </p>
        </div>
      </section>

      {/* Actions */}
      {visit.status === "PLANNED" && (
        <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
          <div className="border-b border-subtle px-5 py-4 md:px-6">
            <h2 className="text-sm font-semibold text-primary">
              Visit Actions
            </h2>

            <p className="mt-1 text-xs text-secondary">
              Update the monitoring visit once its outcome is known.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-5 py-5 sm:flex-row md:px-6">
            <button
              type="button"
              onClick={() => changeStatus("COMPLETED")}
              disabled={statusMutation.isPending}
              className="
                inline-flex
                h-11
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-[#08746F]
                px-5
                text-sm
                font-semibold
                text-white
                transition
                hover:bg-[#076761]
                focus:outline-none
                focus:ring-4
                focus:ring-[#08746F]/15
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <CheckCircle2 size={17} />

              {statusMutation.isPending
                ? "Updating..."
                : "Mark as Completed"}
            </button>

            <button
              type="button"
              onClick={() => changeStatus("CANCELLED")}
              disabled={statusMutation.isPending}
              className="
                inline-flex
                h-11
                items-center
                justify-center
                gap-2
                rounded-xl
                border
                border-red-200
                bg-card
                px-5
                text-sm
                font-semibold
                text-red-600
                transition
                hover:bg-red-50
                dark:border-red-800
                dark:text-red-400
                dark:hover:bg-red-950/40
                focus:outline-none
                focus:ring-4
                focus:ring-red-100
                dark:focus:ring-red-900/40
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <XCircle size={17} />

              {statusMutation.isPending
                ? "Updating..."
                : "Cancel Visit"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function Info({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-app
        bg-card
        p-5
        shadow-sm
        transition
        hover:border-(--color-text-muted)]
      "
    >
      <div className="flex items-start gap-3">
        <div
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-lg
            bg-hover
            text-cyan-700
            dark:text-cyan-300
          "
        >
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {label}
          </p>

          <p className="mt-1 wrap-break-words text-sm font-semibold text-primary">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

function QuickStat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="border-subtle px-5 py-4 sm:border-r md:px-6">
      <div className="flex items-center gap-2 text-muted">
        {icon}

        <span className="text-xs font-medium uppercase tracking-wide">
          {label}
        </span>
      </div>

      <p className="mt-2 truncate text-sm font-semibold text-primary">
        {value}
      </p>
    </div>
  );
}

function ReadOnlyField({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-app bg-hover px-4 py-3">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
        {icon}
        {label}
      </div>

      <p className="mt-1.5 text-sm font-semibold text-primary">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted">
        Assignment cannot be changed from this form.
      </p>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const config = getStatusConfig(status);

  return (
    <span
      className={`
        inline-flex
        w-fit
        items-center
        gap-2
        rounded-full
        border
        px-3.5
        py-1.5
        text-xs
        font-semibold
        ${config.className}
      `}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`}
      />

      {status.replaceAll("_", " ")}
    </span>
  );
}

function getStatusConfig(status: string) {
  switch (status) {
    case "COMPLETED":
      return {
        className:
          "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",
        dotClass: "bg-emerald-500 dark:bg-emerald-400",
      };

    case "CANCELLED":
      return {
        className:
          "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300",
        dotClass: "bg-red-500 dark:bg-red-400",
      };

    case "PLANNED":
    default:
      return {
        className:
          "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
        dotClass: "bg-amber-500 dark:bg-amber-400",
      };
  }
}

function formatDate(date?: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}