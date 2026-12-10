import { type FormEvent, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  FileText,
  History,
  Save,
  ShieldAlert,
  User,
  XCircle,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import {
  useChangeSafetyEventStatus,
  useSafetyEvent,
  useUpdateSafetyEvent,
} from "../../hooks/useSafetyEvents";
import type { SafetyEventStatus } from "../../api/safetyEvent.api";

function formatDate(value?: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatDateTimeForInput(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().slice(0, 16);
}

function getStatusClasses(status: SafetyEventStatus) {
  switch (status) {
    case "OPEN":
      return "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300";

    case "UNDER_REVIEW":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300";

    case "RESOLVED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300";

    case "CLOSED":
      return "border-app bg-hover text-secondary";

    default:
      return "border-app bg-hover text-secondary";
  }
}

export default function SafetyEventDetails() {
  const { trialId, safetyEventId } = useParams<{
    trialId: string;
    safetyEventId: string;
  }>();

  const {
    data: safetyEvent,
    isLoading,
    isError,
  } = useSafetyEvent(trialId, safetyEventId);

  const updateMutation = useUpdateSafetyEvent(
    trialId ?? "",
    safetyEventId ?? ""
  );

  const statusMutation = useChangeSafetyEventStatus(
    trialId ?? "",
    safetyEventId ?? ""
  );

  const [editing, setEditing] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("");
  const [isSerious, setIsSerious] = useState(false);
  const [occurredAt, setOccurredAt] = useState("");
  const [followUpNotes, setFollowUpNotes] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState("");

  const [selectedStatus, setSelectedStatus] = useState<
    SafetyEventStatus | ""
  >("");

  const [actionError, setActionError] = useState("");

  function startEditing() {
    if (!safetyEvent) return;

    setTitle(safetyEvent.title);
    setDescription(safetyEvent.description);
    setSeverity(safetyEvent.severity ?? "");
    setIsSerious(safetyEvent.isSerious);
    setOccurredAt(
      formatDateTimeForInput(safetyEvent.occurredAt)
    );
    setFollowUpNotes(safetyEvent.followUpNotes ?? "");
    setResolutionNotes(safetyEvent.resolutionNotes ?? "");
    setActionError("");
    setEditing(true);
  }

  async function handleUpdate(event: FormEvent) {
    event.preventDefault();
    setActionError("");

    if (!title.trim()) {
      setActionError("Title is required.");
      return;
    }

    if (!description.trim()) {
      setActionError("Description is required.");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        severity: severity.trim()
          ? severity.trim()
          : undefined,
        isSerious,
        occurredAt: occurredAt
          ? new Date(occurredAt).toISOString()
          : undefined,
        followUpNotes: followUpNotes.trim()
          ? followUpNotes.trim()
          : undefined,
        resolutionNotes: resolutionNotes.trim()
          ? resolutionNotes.trim()
          : undefined,
      });

      setEditing(false);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Failed to update safety event."
      );
    }
  }

  async function handleStatusChange() {
    if (!selectedStatus) {
      setActionError("Select a status first.");
      return;
    }

    if (
      selectedStatus === "RESOLVED" &&
      !resolutionNotes.trim()
    ) {
      setActionError(
        "Resolution notes are required before resolving."
      );
      return;
    }

    setActionError("");

    try {
      await statusMutation.mutateAsync({
        status: selectedStatus,
        resolutionNotes: resolutionNotes.trim()
          ? resolutionNotes.trim()
          : undefined,
      });

      setSelectedStatus("");
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Failed to change safety event status."
      );
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="h-6 w-44 animate-pulse rounded bg-hover" />

        <div className="h-36 animate-pulse rounded-2xl bg-hover" />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="h-72 animate-pulse rounded-2xl bg-hover lg:col-span-2" />
          <div className="h-72 animate-pulse rounded-2xl bg-hover" />
        </div>
      </div>
    );
  }

  if (isError || !safetyEvent) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="error-box max-w-md px-6 py-6 text-center">
          <AlertCircle className="mx-auto mb-3 h-7 w-7" />

          <h2 className="font-semibold">
            Unable to load safety event
          </h2>

          <p className="mt-1 text-sm">
            The safety event could not be found or loaded.
          </p>

          <Link
            to={`/trials/${trialId}/safety-events`}
            className="
              mt-4
              inline-flex
              items-center
              gap-2
              text-sm
              font-semibold
              text-red-700
              hover:text-red-900
              dark:text-red-300
              dark:hover:text-red-200
            "
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Safety Events
          </Link>
        </div>
      </div>
    );
  }

  const availableStatuses: SafetyEventStatus[] =
    safetyEvent.status === "OPEN"
      ? ["UNDER_REVIEW", "CLOSED"]
      : safetyEvent.status === "UNDER_REVIEW"
        ? ["RESOLVED", "CLOSED"]
        : safetyEvent.status === "RESOLVED"
          ? ["CLOSED"]
          : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Breadcrumb / Back */}
      <Link
        to={`/trials/${trialId}/safety-events`}
        className="
          inline-flex
          items-center
          gap-2
          text-sm
          font-medium
          text-secondary
          transition
          hover:text-cyan-700
          dark:hover:text-cyan-300
        "
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Safety Events
      </Link>

      {/* Header */}
      <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
        <div className="border-b border-subtle px-5 py-5 md:px-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4">
              <div
                className={`
                  flex
                  h-12
                  w-12
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  ${
                    safetyEvent.isSerious
                      ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                      : "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300"
                  }
                `}
              >
                {safetyEvent.isSerious ? (
                  <ShieldAlert className="h-6 w-6" />
                ) : (
                  <FileText className="h-6 w-6" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight text-primary">
                    {safetyEvent.title}
                  </h1>

                  {safetyEvent.isSerious && (
                    <span
                      className="
                        inline-flex
                        items-center
                        gap-1
                        rounded-full
                        border
                        border-amber-200
                        bg-amber-50
                        px-2.5
                        py-1
                        text-xs
                        font-semibold
                        text-amber-700
                        dark:border-amber-800
                        dark:bg-amber-950/40
                        dark:text-amber-300
                      "
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Serious
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                      safetyEvent.status
                    )}`}
                  >
                    {safetyEvent.status === "OPEN" ? (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    ) : safetyEvent.status === "UNDER_REVIEW" ? (
                      <Clock3 className="h-3.5 w-3.5" />
                    ) : safetyEvent.status === "RESOLVED" ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}

                    {safetyEvent.status.replace("_", " ")}
                  </span>

                  {safetyEvent.severity && (
                    <span className="rounded-full border border-app bg-hover px-2.5 py-1 text-xs font-semibold text-secondary">
                      {safetyEvent.severity}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {safetyEvent.status !== "CLOSED" && (
              <button
                type="button"
                onClick={startEditing}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-cyan-200
                  bg-cyan-50
                  px-4
                  py-2.5
                  text-sm
                  font-semibold
                  text-cyan-700
                  transition
                  hover:bg-cyan-100
                  dark:border-cyan-800
                  dark:bg-cyan-950/40
                  dark:text-cyan-300
                  dark:hover:bg-cyan-900/40
                "
              >
                <Edit3 className="h-4 w-4" />
                Edit Event
              </button>
            )}
          </div>
        </div>

        {/* Quick metadata */}
        <div className="grid divide-y divide-(--color-border-subtle)] md:grid-cols-4 md:divide-x md:divide-y-0">
          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Site
            </p>

            <p className="mt-1.5 font-semibold text-primary">
              {safetyEvent.site?.name ?? safetyEvent.siteId}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Participant
            </p>

            <p className="mt-1.5 font-semibold text-primary">
              {safetyEvent.participant?.participantCode ??
                safetyEvent.participant?.name ??
                safetyEvent.participantId}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Occurred
            </p>

            <p className="mt-1.5 font-semibold text-primary">
              {formatDate(safetyEvent.occurredAt)}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Reported By
            </p>

            <p className="mt-1.5 font-semibold text-primary">
              {safetyEvent.reportedBy?.name ??
                safetyEvent.reportedById}
            </p>
          </div>
        </div>
      </section>

      {actionError && (
        <div className="error-box flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="text-sm font-semibold">
              Action could not be completed
            </p>

            <p className="mt-0.5 text-sm">
              {actionError}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main */}
        <div className="space-y-6 lg:col-span-2">
          {editing ? (
            <form
              onSubmit={handleUpdate}
              className="rounded-2xl border border-cyan-200 bg-card shadow-sm dark:border-cyan-800"
            >
              <div className="border-b border-subtle bg-hover px-5 py-4">
                <h2 className="font-semibold text-primary">
                  Edit Safety Event
                </h2>

                <p className="mt-1 text-sm text-secondary">
                  Update the event details and follow-up information.
                </p>
              </div>

              <div className="space-y-5 p-5">
                <div>
                  <label className="field-label">
                    Title
                  </label>

                  <input
                    value={title}
                    onChange={(event) =>
                      setTitle(event.target.value)
                    }
                    className="field-input"
                  />
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                  <div>
                    <label className="field-label">
                      Severity
                    </label>

                    <input
                      value={severity}
                      onChange={(event) =>
                        setSeverity(event.target.value)
                      }
                      className="field-input"
                    />
                  </div>

                  <div>
                    <label className="field-label">
                      Occurred At
                    </label>

                    <input
                      type="datetime-local"
                      value={occurredAt}
                      onChange={(event) =>
                        setOccurredAt(event.target.value)
                      }
                      className="field-input"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-app bg-hover px-4 py-3">
                    <input
                      type="checkbox"
                      checked={isSerious}
                      onChange={(event) =>
                        setIsSerious(event.target.checked)
                      }
                      className="
                        h-4
                        w-4
                        rounded
                        border-app
                        text-cyan-600
                        focus:ring-cyan-500
                      "
                    />

                    <span className="text-sm font-semibold text-primary">
                      Serious event
                    </span>
                  </label>
                </div>

                <div>
                  <label className="field-label">
                    Description
                  </label>

                  <textarea
                    rows={5}
                    value={description}
                    onChange={(event) =>
                      setDescription(event.target.value)
                    }
                    className="field-input resize-y py-3 leading-6"
                  />
                </div>

                <div>
                  <label className="field-label">
                    Follow-up Notes
                  </label>

                  <textarea
                    rows={4}
                    value={followUpNotes}
                    onChange={(event) =>
                      setFollowUpNotes(event.target.value)
                    }
                    className="field-input resize-y py-3 leading-6"
                  />
                </div>

                <div>
                  <label className="field-label">
                    Resolution Notes
                  </label>

                  <textarea
                    rows={4}
                    value={resolutionNotes}
                    onChange={(event) =>
                      setResolutionNotes(event.target.value)
                    }
                    className="field-input resize-y py-3 leading-6"
                  />
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-subtle pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="
                      rounded-xl
                      border
                      border-app
                      bg-card
                      px-4
                      py-2.5
                      text-sm
                      font-semibold
                      text-secondary
                      hover:bg-hover
                    "
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      bg-[#0B2239]
                      px-4
                      py-2.5
                      text-sm
                      font-semibold
                      text-white
                      hover:bg-[#123653]
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                    "
                  >
                    <Save className="h-4 w-4" />

                    {updateMutation.isPending
                      ? "Saving..."
                      : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <>
              {/* Description */}
              <section className="rounded-2xl border border-app bg-card shadow-sm">
                <div className="flex items-center gap-2 border-b border-subtle px-5 py-4">
                  <FileText className="h-4 w-4 text-cyan-700 dark:text-cyan-300" />

                  <h2 className="font-semibold text-primary">
                    Event Description
                  </h2>
                </div>

                <div className="p-5">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-secondary">
                    {safetyEvent.description}
                  </p>
                </div>
              </section>

              {/* Follow-up / resolution */}
              <div className="grid gap-6 md:grid-cols-2">
                <section className="rounded-2xl border border-app bg-card shadow-sm">
                  <div className="border-b border-subtle px-5 py-4">
                    <h2 className="font-semibold text-primary">
                      Follow-up
                    </h2>
                  </div>

                  <div className="p-5">
                    <p className="whitespace-pre-wrap text-sm leading-6 text-secondary">
                      {safetyEvent.followUpNotes ||
                        "No follow-up notes recorded."}
                    </p>
                  </div>
                </section>

                <section className="rounded-2xl border border-app bg-card shadow-sm">
                  <div className="border-b border-subtle px-5 py-4">
                    <h2 className="font-semibold text-primary">
                      Resolution
                    </h2>
                  </div>

                  <div className="p-5">
                    <p className="whitespace-pre-wrap text-sm leading-6 text-secondary">
                      {safetyEvent.resolutionNotes ||
                        "No resolution notes recorded."}
                    </p>

                    {safetyEvent.resolvedAt && (
                      <p className="mt-3 text-xs text-muted">
                        Resolved on{" "}
                        {formatDate(safetyEvent.resolvedAt)}
                      </p>
                    )}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* Audit timeline */}
          <section className="rounded-2xl border border-app bg-card shadow-sm">
            <div className="flex items-center gap-2 border-b border-subtle px-5 py-4">
              <History className="h-4 w-4 text-cyan-700 dark:text-cyan-300" />

              <div>
                <h2 className="font-semibold text-primary">
                  Safety Event Timeline
                </h2>

                <p className="text-xs text-muted">
                  Recorded changes and safety actions
                </p>
              </div>
            </div>

            <div className="p-5">
              {safetyEvent.auditLogs?.length ? (
                <div className="space-y-5">
                  {safetyEvent.auditLogs?.map((log, index) => (
                    <div
                      key={log.id}
                      className="relative flex gap-4"
                    >
                      {index !==
                        (safetyEvent.auditLogs?.length ?? 0) - 1 && (
                        <div className="absolute left-1.75 top-5 h-full w-px bg-(--color-border)]" />
                      )}

                      <div className="relative z-10 mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-cyan-500 bg-card" />

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-primary">
                          {log.action}
                        </p>

                        {log.reason && (
                          <p className="mt-1 text-sm leading-6 text-secondary">
                            {log.reason}
                          </p>
                        )}

                        <p className="mt-1 text-xs text-muted">
                          {formatDate(log.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">
                  No timeline entries available.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Status workflow */}
          <section className="rounded-2xl border border-app bg-card shadow-sm">
            <div className="border-b border-subtle px-5 py-4">
              <h2 className="font-semibold text-primary">
                Status Workflow
              </h2>

              <p className="mt-1 text-xs text-muted">
                Move the event through its review lifecycle
              </p>
            </div>

            <div className="space-y-4 p-5">
              {safetyEvent.status === "CLOSED" ? (
                <div className="rounded-xl border border-app bg-hover p-4 text-sm text-secondary">
                  This safety event is closed and no further workflow
                  action is available.
                </div>
              ) : (
                <>
                  <div>
                    <label className="field-label">
                      Next Status
                    </label>

                    <select
                      value={selectedStatus}
                      onChange={(event) =>
                        setSelectedStatus(
                          event.target.value as
                            | SafetyEventStatus
                            | ""
                        )
                      }
                      className="field-input"
                    >
                      <option value="">Select status</option>

                      {availableStatuses.map((status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="field-label">
                      Resolution Notes
                    </label>

                    <textarea
                      rows={4}
                      value={resolutionNotes}
                      onChange={(event) =>
                        setResolutionNotes(event.target.value)
                      }
                      placeholder="Required when resolving..."
                      className="field-input resize-y py-3 leading-6"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleStatusChange}
                    disabled={
                      !selectedStatus ||
                      statusMutation.isPending
                    }
                    className="
                      w-full
                      rounded-xl
                      bg-cyan-700
                      px-4
                      py-2.5
                      text-sm
                      font-semibold
                      text-white
                      transition
                      hover:bg-cyan-800
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    {statusMutation.isPending
                      ? "Updating..."
                      : "Update Status"}
                  </button>
                </>
              )}
            </div>
          </section>

          {/* People */}
          <section className="rounded-2xl border border-app bg-card shadow-sm">
            <div className="border-b border-subtle px-5 py-4">
              <h2 className="font-semibold text-primary">
                People
              </h2>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-hover p-2 text-secondary">
                  <User className="h-4 w-4" />
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Reported By
                  </p>

                  <p className="mt-0.5 text-sm font-semibold text-primary">
                    {safetyEvent.reportedBy?.name ??
                      safetyEvent.reportedById}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-hover p-2 text-secondary">
                  <User className="h-4 w-4" />
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Participant
                  </p>

                  <p className="mt-0.5 text-sm font-semibold text-primary">
                    {safetyEvent.participant?.participantCode ??
                      safetyEvent.participant?.name ??
                      safetyEvent.participantId}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Record metadata */}
          <section className="rounded-2xl border border-app bg-card shadow-sm">
            <div className="border-b border-subtle px-5 py-4">
              <h2 className="font-semibold text-primary">
                Record Metadata
              </h2>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex gap-3">
                <CalendarDays className="mt-0.5 h-4 w-4 text-muted" />

                <div>
                  <p className="text-xs text-muted">
                    Created
                  </p>

                  <p className="text-sm font-medium text-primary">
                    {formatDate(safetyEvent.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <Clock3 className="mt-0.5 h-4 w-4 text-muted" />

                <div>
                  <p className="text-xs text-muted">
                    Last Updated
                  </p>

                  <p className="text-sm font-medium text-primary">
                    {formatDate(safetyEvent.updatedAt)}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}