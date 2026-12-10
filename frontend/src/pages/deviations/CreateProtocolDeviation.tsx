import {
  type FormEvent,
  useState,
} from "react";

import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  FileWarning,
  Info,
  Save,
  ShieldCheck,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useCreateProtocolDeviation,
} from "../../hooks/useProtocolDeviations";

import type {
  ProtocolDeviationSeverity,
} from "../../api/protocolDeviation.api";

export default function CreateProtocolDeviation() {
  const { trialId } =
    useParams<{ trialId: string }>();

  const navigate = useNavigate();

  const createMutation =
    useCreateProtocolDeviation(
      trialId ?? ""
    );

  const [siteId, setSiteId] =
    useState("");

  const [participantId, setParticipantId] =
    useState("");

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

  const [error, setError] =
    useState("");

  async function handleSubmit(
    event: FormEvent
  ) {
    event.preventDefault();

    setError("");

    if (!trialId) {
      setError("Trial ID is missing.");
      return;
    }

    if (
      !siteId.trim() ||
      !title.trim() ||
      !description.trim() ||
      !occurredAt
    ) {
      setError(
        "Site, title, description and occurred date are required."
      );

      return;
    }

    try {
      await createMutation.mutateAsync({
        siteId: siteId.trim(),
        participantId:
          participantId.trim() || undefined,
        title: title.trim(),
        description: description.trim(),
        severity,
        occurredAt,
      });

      navigate(
        `/trials/${trialId}/deviations`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create protocol deviation."
      );
    }
  }

  if (!trialId) {
    return (
      <div className="page-wrap">
        <div className="error-box">
          Trial ID is missing.
        </div>
      </div>
    );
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
                COMPLIANCE CONTROL
              </span>
            </div>

            <h1 className="page-title">
              Create Protocol Deviation
            </h1>

            <p className="page-subtitle max-w-2xl">
              Record an exception from the approved
              trial protocol for review, resolution
              and audit tracking.
            </p>
          </div>

          <div className="hidden rounded-2xl border border-app bg-card px-5 py-4 shadow-sm md:block">
            <p className="text-[10px] font-black uppercase tracking-wider text-muted">
              Current severity
            </p>

            <div className="mt-2">
              <SeverityBadge
                severity={severity}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 dark:border-red-800 dark:bg-red-950/40">
          <AlertTriangle
            size={18}
            className="mt-0.5 shrink-0 text-red-500 dark:text-red-400"
          />

          <div>
            <p className="text-sm font-bold text-red-700 dark:text-red-300">
              Unable to create deviation
            </p>

            <p className="mt-0.5 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* FORM */}

      <form
        onSubmit={handleSubmit}
        className="max-w-5xl"
      >
        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          {/* MAIN FORM */}

          <div className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
            <div className="border-b border-subtle bg-hover px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF1E8] text-teal-600 dark:bg-teal-950/40 dark:text-teal-300">
                  <FileWarning size={17} />
                </div>

                <div>
                  <p className="text-xs font-black uppercase tracking-[.14em] text-[#A05A36] dark:text-orange-300">
                    Deviation details
                  </p>

                  <p className="mt-1 text-sm text-secondary">
                    Capture the event and its clinical
                    context.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6 p-6">
              <div className="grid gap-5 md:grid-cols-2">
                <FormField
                  label="Site ID"
                  required
                  hint="The clinical site where the deviation occurred."
                >
                  <input
                    id="siteId"
                    value={siteId}
                    onChange={(event) =>
                      setSiteId(event.target.value)
                    }
                    placeholder="Enter site ID"
                    required
                    className="field-input"
                  />
                </FormField>

                <FormField
                  label="Participant ID"
                  hint="Optional. Leave blank if the event is not participant-specific."
                >
                  <input
                    id="participantId"
                    value={participantId}
                    onChange={(event) =>
                      setParticipantId(
                        event.target.value
                      )
                    }
                    placeholder="Optional participant ID"
                    className="field-input"
                  />
                </FormField>
              </div>

              <FormField
                label="Deviation title"
                required
                hint="Use a short, descriptive title that identifies the event."
              >
                <input
                  id="title"
                  value={title}
                  onChange={(event) =>
                    setTitle(event.target.value)
                  }
                  placeholder="e.g. Visit conducted outside protocol window"
                  required
                  className="field-input"
                />
              </FormField>

              <FormField
                label="Description"
                required
                hint="Describe what happened, when it happened and the relevant circumstances."
              >
                <textarea
                  id="description"
                  value={description}
                  onChange={(event) =>
                    setDescription(
                      event.target.value
                    )
                  }
                  placeholder="Describe the protocol deviation..."
                  rows={7}
                  required
                  className="field-input min-h-45 resize-y"
                />
              </FormField>

              <div className="grid gap-5 md:grid-cols-2">
                <FormField
                  label="Severity"
                  required
                  hint="Classify the potential impact of the deviation."
                >
                  <select
                    id="severity"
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

                  <div className="mt-2">
                    <SeverityBadge
                      severity={severity}
                    />
                  </div>
                </FormField>

                <FormField
                  label="Occurred at"
                  required
                  hint="Date and time when the deviation occurred."
                >
                  <div className="relative">
                    <CalendarClock
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    />

                    <input
                      id="occurredAt"
                      type="datetime-local"
                      value={occurredAt}
                      onChange={(event) =>
                        setOccurredAt(
                          event.target.value
                        )
                      }
                      required
                      className="field-input pl-10"
                    />
                  </div>
                </FormField>
              </div>
            </div>

            {/* FOOTER */}

            <div className="flex flex-col-reverse gap-3 border-t border-subtle bg-hover px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <Link
                to={`/trials/${trialId}/deviations`}
                className="
                  inline-flex
                  items-center
                  justify-center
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
                Cancel
              </Link>

              <button
                type="submit"
                disabled={
                  createMutation.isPending
                }
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-[#171A1F]
                  px-5
                  py-3
                  text-sm
                  font-bold
                  text-white
                  shadow-lg
                  shadow-black/10
                  transition
                  hover:-translate-y-0.5
                  hover:bg-[#30353D]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                  disabled:hover:translate-y-0
                "
              >
                <Save size={16} />

                {createMutation.isPending
                  ? "Creating deviation..."
                  : "Create deviation"}
              </button>
            </div>
          </div>

          {/* SIDE INFORMATION */}

          <div className="space-y-5">
            <div className="rounded-2xl border border-app bg-card p-5 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-hover text-secondary">
                <Info size={18} />
              </div>

              <h3 className="mt-4 text-sm font-black text-primary">
                Recording guidance
              </h3>

              <ul className="mt-3 space-y-3">
                <GuidanceItem>
                  Use a specific title that can be
                  understood from the deviation
                  register.
                </GuidanceItem>

                <GuidanceItem>
                  Include relevant circumstances
                  in the description.
                </GuidanceItem>

                <GuidanceItem>
                  Link a participant only when the
                  event is participant-specific.
                </GuidanceItem>
              </ul>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-800 dark:bg-emerald-950/30">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-emerald-600 shadow-sm dark:text-emerald-300">
                  <ShieldCheck size={17} />
                </div>

                <div>
                  <p className="text-sm font-black text-emerald-900 dark:text-emerald-200">
                    Audit protected
                  </p>

                  <p className="mt-1 text-xs leading-5 text-emerald-800/70 dark:text-emerald-300/80">
                    This deviation will be recorded
                    against the selected trial and
                    become part of the clinical audit
                    trail.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

/* =========================================================
   FORM FIELD
========================================================= */

function FormField({
  label,
  required = false,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="field-label">
        {label}

        {required && (
          <span className="ml-1 text-teal-500">
            *
          </span>
        )}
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
   GUIDANCE
========================================================= */

function GuidanceItem({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-2.5 text-xs leading-5 text-secondary">
      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
      <span>{children}</span>
    </li>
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