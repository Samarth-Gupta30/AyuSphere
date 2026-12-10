import {
  type FormEvent,
  useState,
} from "react";

import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Edit3,
  FileWarning,
  Save,
  ShieldAlert,
  UserRound,
  X,
} from "lucide-react";

import {
  Link,
 
  useParams,
} from "react-router-dom";

import {
  useChangeProtocolDeviationStatus,
  useProtocolDeviation,
  useUpdateProtocolDeviation,
} from "../../hooks/useProtocolDeviations";

import type {
  ProtocolDeviationSeverity,
  ProtocolDeviationStatus,
} from "../../api/protocolDeviation.api";

export default function ProtocolDeviationDetails() {
  const {
    trialId,
    deviationId,
  } = useParams<{
    trialId: string;
    deviationId: string;
  }>();

  

  const {
    data: deviation,
    isLoading,
    isError,
  } = useProtocolDeviation(
    trialId,
    deviationId
  );

  const updateMutation =
    useUpdateProtocolDeviation(
      trialId ?? "",
      deviationId ?? ""
    );

  const statusMutation =
    useChangeProtocolDeviationStatus(
      trialId ?? "",
      deviationId ?? ""
    );

  const [isEditing, setIsEditing] =
    useState(false);

  const [title, setTitle] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [severity, setSeverity] =
    useState<ProtocolDeviationSeverity>(
      "MINOR"
    );

  const [occurredAt, setOccurredAt] =
    useState("");

  const [resolutionNotes, setResolutionNotes] =
    useState("");

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  function loadDeviationIntoForm() {
    setTitle(deviation?.title ?? "");
    setDescription(deviation?.description ?? "");
    setSeverity(deviation?.severity ?? "MINOR");

    setOccurredAt(
      formatDateTimeLocal(
        deviation?.occurredAt??""
      )
    );

    setResolutionNotes(
      deviation?.resolutionNotes ?? ""
    );
  }

  if (!trialId || !deviationId) {
    return (
      <div className="page-wrap">
        <div className="error-box">
          Trial ID or deviation ID is missing.
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="page-wrap">
        <div className="space-y-5">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-hover" />

          <div className="h-24 animate-pulse rounded-2xl bg-hover" />

          <div className="h-80 animate-pulse rounded-2xl bg-hover" />
        </div>
      </div>
    );
  }

  if (isError || !deviation) {
    return (
      <div className="page-wrap">
        <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-6 dark:border-red-800 dark:bg-red-950/40">
          <AlertTriangle
            className="text-red-500 dark:text-red-400"
            size={25}
          />

          <p className="mt-3 font-bold text-red-700 dark:text-red-300">
            Unable to load protocol deviation
          </p>

          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            The deviation could not be found or
            could not be loaded.
          </p>

          <Link
            to={`/trials/${trialId}/deviations`}
            className="
              mt-4
              inline-flex
              items-center
              gap-2
              text-sm
              font-bold
              text-teal-600
              dark:text-teal-400
            "
          >
            <ArrowLeft size={15} />
            Back to deviations
          </Link>
        </div>
      </div>
    );
  }

  async function handleUpdate(
    event: FormEvent
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !title.trim() ||
      !description.trim() ||
      !occurredAt
    ) {
      setError(
        "Title, description and occurred date are required."
      );

      return;
    }

    try {
      await updateMutation.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        severity,
        occurredAt,
        resolutionNotes:
          resolutionNotes.trim() || undefined,
      });

      setIsEditing(false);
      setSuccess(
        "Protocol deviation updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update protocol deviation."
      );
    }
  }

  async function handleStatusChange(
    status: ProtocolDeviationStatus
  ) {
    setError("");
    setSuccess("");

    try {
      await statusMutation.mutateAsync({
        status,
      });

      setSuccess(
        `Deviation status changed to ${formatStatus(
          status
        )}.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to change deviation status."
      );
    }
  }

  function cancelEditing() {
    setTitle(deviation?.title ?? "");
    setDescription(deviation?.description ?? "");
    setSeverity(deviation?.severity ?? "MINOR");

    setOccurredAt(
      formatDateTimeLocal(
        deviation?.occurredAt ?? ""
      )
    );

    setResolutionNotes(
      deviation?.resolutionNotes ?? ""
    );

    setError("");
    setIsEditing(false);
  }

  return (
    <div className="page-wrap">
      {/* HEADER */}

      <div className="mb-7">
        <Link
          to={`/trials/${trialId}/deviations`}
          className="
            mb-5
            inline-flex
            items-center
            gap-2
            text-sm
            font-bold
            text-teal-600
            transition
            hover:text-teal-700
            dark:text-teal-400
            dark:hover:text-teal-300
          "
        >
          <ArrowLeft size={16} />
          Back to Deviations
        </Link>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#171A1F] text-teal-400">
                <FileWarning size={18} />
              </div>

              <span className="eyebrow">
                DEVIATION RECORD
              </span>
            </div>

            <h1 className="page-title">
              {deviation.title}
            </h1>

            <p className="page-subtitle max-w-3xl">
              Review the deviation, maintain its
              resolution record and manage its
              compliance lifecycle.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <SeverityBadge
              severity={deviation.severity}
            />

            <StatusBadge
              status={deviation.status}
            />
          </div>
        </div>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 dark:border-red-800 dark:bg-red-950/40">
          <AlertTriangle
            size={18}
            className="mt-0.5 shrink-0 text-red-500 dark:text-red-400"
          />

          <p className="text-sm font-bold text-red-700 dark:text-red-300">
            {error}
          </p>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 dark:border-emerald-800 dark:bg-emerald-950/40">
          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
          />

          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
            {success}
          </p>
        </div>
      )}

      {/* MAIN GRID */}

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        {/* MAIN RECORD */}

        <div className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
          {/* RECORD HEADER */}

          <div className="flex flex-col gap-4 border-b border-subtle bg-hover px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[.14em] text-[#A05A36] dark:text-orange-300">
                Deviation details
              </p>

              <p className="mt-1 text-sm text-secondary">
                Clinical event and protocol exception
                record.
              </p>
            </div>

            {!isEditing ? (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setSuccess("");
                  loadDeviationIntoForm();
                  setIsEditing(true);
                }}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-app
                  bg-card
                  px-4
                  py-2.5
                  text-sm
                  font-bold
                  text-secondary
                  transition
                  hover:bg-hover
                  hover:text-primary
                "
              >
                <Edit3 size={15} />
                Edit deviation
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="
                    inline-flex
                    items-center
                    gap-2
                    rounded-xl
                    border
                    border-app
                    bg-card
                    px-4
                    py-2.5
                    text-sm
                    font-bold
                    text-secondary
                    transition
                    hover:bg-hover
                  "
                >
                  <X size={15} />
                  Cancel
                </button>
              </div>
            )}
          </div>

          {isEditing ? (
            <form
              onSubmit={handleUpdate}
              className="space-y-6 p-6"
            >
              <FormField label="Deviation title">
                <input
                  value={title}
                  onChange={(event) =>
                    setTitle(event.target.value)
                  }
                  className="field-input"
                />
              </FormField>

              <FormField label="Description">
                <textarea
                  value={description}
                  onChange={(event) =>
                    setDescription(
                      event.target.value
                    )
                  }
                  rows={8}
                  className="field-input min-h-45 resize-y"
                />
              </FormField>

              <div className="grid gap-5 md:grid-cols-2">
                <FormField label="Severity">
                  <select
                    value={severity}
                    onChange={(event) =>
                      setSeverity(
                        event.target
                          .value as ProtocolDeviationSeverity
                      )
                    }
                    className="
                      field-input
                      dark:bg-slate-900
                      dark:text-slate-100
                    "
                  >
                    <option
                      value="MINOR"
                      className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                    >
                      Minor
                    </option>

                    <option
                      value="MAJOR"
                      className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                    >
                      Major
                    </option>

                    <option
                      value="CRITICAL"
                      className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                    >
                      Critical
                    </option>
                  </select>
                </FormField>

                <FormField label="Occurred at">
                  <div className="relative">
                    <CalendarClock
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    />

                    <input
                      type="datetime-local"
                      value={occurredAt}
                      onChange={(event) =>
                        setOccurredAt(
                          event.target.value
                        )
                      }
                      className="field-input pl-10"
                    />
                  </div>
                </FormField>
              </div>

              <FormField
                label="Resolution notes"
                hint="Add or update the documented resolution notes when applicable."
              >
                <textarea
                  value={resolutionNotes}
                  onChange={(event) =>
                    setResolutionNotes(
                      event.target.value
                    )
                  }
                  rows={5}
                  placeholder="Enter resolution notes..."
                  className="field-input resize-y"
                />
              </FormField>

              <div className="flex justify-end border-t border-subtle pt-5">
                <button
                  type="submit"
                  disabled={
                    updateMutation.isPending
                  }
                  className="
                    inline-flex
                    items-center
                    gap-2
                    rounded-xl
                    bg-[#171A1F]
                    px-5
                    py-3
                    text-sm
                    font-bold
                    text-white
                    transition
                    hover:bg-[#30353D]
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  <Save size={16} />

                  {updateMutation.isPending
                    ? "Saving..."
                    : "Save changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-7 p-6">
              {/* DESCRIPTION */}

              <section>
                <p className="mb-2 text-[10px] font-black uppercase tracking-wider text-muted">
                  Description
                </p>

                <p className="whitespace-pre-wrap text-sm leading-7 text-secondary">
                  {deviation.description}
                </p>
              </section>

              {/* CONTEXT */}

              <div className="grid gap-5 border-t border-subtle pt-6 sm:grid-cols-2">
                <InfoItem
                  label="Site"
                  value={
                    deviation.site?.name ??
                    deviation.siteId
                  }
                />

                <InfoItem
                  label="Participant"
                  value={
                    deviation.participant
                      ?.participantCode ??
                    deviation.participantId ??
                    "Not linked"
                  }
                />

                <InfoItem
                  label="Occurred"
                  value={formatDate(
                    deviation.occurredAt
                  )}
                />

                <InfoItem
                  label="Created"
                  value={formatDate(
                    deviation.createdAt
                  )}
                />
              </div>

              {/* RESOLUTION */}

              {(deviation.resolutionNotes ||
                deviation.resolvedAt) && (
                <section className="border-t border-subtle pt-6">
                  <p className="mb-2 text-[10px] font-black uppercase tracking-wider text-muted">
                    Resolution
                  </p>

                  {deviation.resolutionNotes && (
                    <p className="whitespace-pre-wrap text-sm leading-7 text-secondary">
                      {deviation.resolutionNotes}
                    </p>
                  )}

                  {deviation.resolvedAt && (
                    <p className="mt-3 text-xs text-muted">
                      Resolved on{" "}
                      {formatDate(
                        deviation.resolvedAt
                      )}
                    </p>
                  )}
                </section>
              )}
            </div>
          )}
        </div>

        {/* SIDE PANEL */}

        <div className="space-y-5">
          {/* STATUS */}

          <div className="rounded-2xl border border-app bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-muted">
                  Current status
                </p>

                <div className="mt-2">
                  <StatusBadge
                    status={deviation.status}
                  />
                </div>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-hover text-secondary">
                <ShieldAlert size={18} />
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {deviation.status === "OPEN" && (
                <StatusButton
                  label="Move to review"
                  onClick={() =>
                    handleStatusChange(
                      "UNDER_REVIEW"
                    )
                  }
                  loading={
                    statusMutation.isPending
                  }
                />
              )}

              {deviation.status ===
                "UNDER_REVIEW" && (
                <StatusButton
                  label="Mark as resolved"
                  onClick={() =>
                    handleStatusChange(
                      "RESOLVED"
                    )
                  }
                  loading={
                    statusMutation.isPending
                  }
                  tone="green"
                />
              )}

              {deviation.status === "RESOLVED" && (
                <StatusButton
                  label="Close deviation"
                  onClick={() =>
                    handleStatusChange(
                      "CLOSED"
                    )
                  }
                  loading={
                    statusMutation.isPending
                  }
                  tone="dark"
                />
              )}
            </div>
          </div>

          {/* SEVERITY */}

          <div className="rounded-2xl border border-app bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-hover text-secondary">
                <ShieldAlert size={18} />
              </div>

              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-muted">
                  Severity
                </p>

                <div className="mt-1">
                  <SeverityBadge
                    severity={
                      deviation.severity
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          {/* REPORTED BY */}

          <div className="rounded-2xl border border-app bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-hover text-secondary">
                <UserRound size={18} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-wider text-muted">
                  Reported by
                </p>

                <p className="mt-1 truncate text-sm font-bold text-primary">
                  {deviation.reportedBy?.name ??
                    deviation.reportedById}
                </p>

                {deviation.reportedBy?.email && (
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {deviation.reportedBy.email}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* AUDIT */}

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-800 dark:bg-emerald-950/30">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-emerald-600 shadow-sm dark:text-emerald-300">
                <CheckCircle2 size={17} />
              </div>

              <div>
                <p className="text-sm font-black text-emerald-900 dark:text-emerald-200">
                  Audit protected
                </p>

                <p className="mt-1 text-xs leading-5 text-emerald-800/70 dark:text-emerald-300/80">
                  Updates and status changes are
                  handled through the trial deviation
                  workflow and can be reflected in
                  the audit trail.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   FORM FIELD
========================================================= */

function FormField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="field-label">
        {label}
      </label>

      {children}

      {hint && (
        <p className="mt-1.5 text-[11px] leading-5 text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

/* =========================================================
   INFO ITEM
========================================================= */

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-black uppercase tracking-wider text-muted">
        {label}
      </p>

      <p className="mt-1.5 text-sm font-semibold text-primary">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   STATUS BUTTON
========================================================= */

function StatusButton({
  label,
  onClick,
  loading,
  tone = "teal",
}: {
  label: string;
  onClick: () => void;
  loading: boolean;
  tone?: "teal" | "green" | "dark";
}) {
  const styles = {
    teal:
      "bg-[#171A1F] text-white hover:bg-[#30353D]",

    green:
      "bg-emerald-600 text-white hover:bg-emerald-700",

    dark:
      "bg-slate-800 text-white hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={`
        w-full
        rounded-xl
        px-4
        py-2.5
        text-sm
        font-bold
        transition
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${styles[tone]}
      `}
    >
      {loading
        ? "Updating..."
        : label}
    </button>
  );
}

/* =========================================================
   SEVERITY
========================================================= */

function SeverityBadge({
  severity,
}: {
  severity: ProtocolDeviationSeverity;
}) {
  const styles: Record<
    ProtocolDeviationSeverity,
    string
  > = {
    MINOR:
      "bg-slate-100 text-slate-600 dark:bg-slate-800/60 dark:text-slate-300",

    MAJOR:
      "bg-[#FFF1E8] text-[#B95228] dark:bg-orange-950/40 dark:text-orange-300",

    CRITICAL:
      "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${styles[severity]}`}
    >
      {severity}
    </span>
  );
}

/* =========================================================
   STATUS
========================================================= */

function StatusBadge({
  status,
}: {
  status: ProtocolDeviationStatus;
}) {
  const styles: Record<
    ProtocolDeviationStatus,
    string
  > = {
    OPEN:
      "bg-[#FFF1E8] text-[#B95228] dark:bg-orange-950/40 dark:text-orange-300",

    UNDER_REVIEW:
      "bg-[#FFF8E8] text-[#A66B19] dark:bg-amber-950/40 dark:text-amber-300",

    RESOLVED:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",

    CLOSED:
      "bg-slate-100 text-slate-600 dark:bg-slate-800/60 dark:text-slate-300",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${styles[status]}`}
    >
      {formatStatus(status)}
    </span>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function formatStatus(
  status: ProtocolDeviationStatus
) {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString(
    undefined,
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  );
}

function formatDateTimeLocal(
  value: string
) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");
  const day = String(
    date.getDate()
  ).padStart(2, "0");
  const hours = String(
    date.getHours()
  ).padStart(2, "0");
  const minutes = String(
    date.getMinutes()
  ).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}