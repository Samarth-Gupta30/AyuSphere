import type { ReactNode } from "react";
import { useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock3,
  FileText,
  Loader2,
  Pencil,
  Save,
  UserRound,
  XCircle,
} from "lucide-react";

import {
  useChangeParticipantStatus,
  useParticipant,
} from "../../hooks/useParticipants";

function formatDate(
  date?: string | null
) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

function getStatusClasses(
  status: string
) {
  switch (status) {
    case "ENROLLED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300";

    case "ELIGIBLE":
      return "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-300";

    case "COMPLETED":
      return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300";

    case "WITHDRAWN":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300";

    case "SCREEN_FAILED":
      return "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300";

    case "SCREENED":
    default:
      return "border-app bg-hover text-secondary";
  }
}

function getConsentClasses(
  consentGiven: boolean
) {
  return consentGiven
    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
    : "border-app bg-hover text-secondary";
}

const participantStatuses = [
  "SCREENED",
  "ELIGIBLE",
  "ENROLLED",
  "SCREEN_FAILED",
  "WITHDRAWN",
  "COMPLETED",
] as const;

export default function ParticipantDetails() {
  const {
    trialId,
    participantId,
  } = useParams<{
    trialId: string;
    participantId: string;
  }>();

  const navigate = useNavigate();

  const [selectedStatus, setSelectedStatus] =
    useState("");
  const [statusError, setStatusError] =
    useState("");

  const {
    data: participant,
    isLoading,
    isError,
    error,
  } = useParticipant(
    trialId ?? "",
    participantId ?? ""
  );

  const statusMutation =
    useChangeParticipantStatus(
      trialId ?? "",
      participantId ?? ""
    );

  const participantsPath = trialId
    ? `/trials/${trialId}/participants`
    : "/trials";

  const visitsPath =
    trialId && participantId
      ? `/trials/${trialId}/participants/${participantId}/visits`
      : "#";

  const createVisitPath =
    trialId && participantId
      ? `/trials/${trialId}/participants/${participantId}/visits/create`
      : "#";

  const editPath =
    trialId && participantId
      ? `/trials/${trialId}/participants/${participantId}/edit`
      : "#";

  if (!trialId || !participantId) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div
          className="
            max-w-md
            rounded-2xl
            border
            border-red-200
            bg-card
            p-8
            text-center
            shadow-sm
            dark:border-red-800
          "
        >
          <div
            className="
              mx-auto
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-xl
              bg-red-50
              dark:bg-red-950/40
            "
          >
            <XCircle className="h-6 w-6 text-red-500 dark:text-red-400" />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-primary">
            Invalid participant URL
          </h2>

          <p className="mt-2 text-sm leading-6 text-secondary">
            The trial or participant identifier is
            missing from the URL.
          </p>

          <button
            type="button"
            onClick={() =>
              navigate("/trials")
            }
            className="
              mt-6
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-[#0B2239]
              px-5
              py-2.5
              text-sm
              font-medium
              text-white
              transition
              hover:bg-[#123552]
            "
          >
            <ArrowLeft className="h-4 w-4" />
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
            Loading participant details...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !participant) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to load participant details.";

    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() =>
            navigate(participantsPath)
          }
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
          Back to Participants
        </button>

        <div className="rounded-2xl border border-red-200 bg-card p-8 shadow-sm dark:border-red-800">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-red-50 p-3 dark:bg-red-950/40">
              <XCircle className="h-6 w-6 text-red-500 dark:text-red-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-primary">
                Unable to load participant
              </h2>

              <p className="mt-1 text-sm text-secondary">
                {message}
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate(participantsPath)
                }
                className="
                  mt-5
                  rounded-xl
                  border
                  border-app
                  bg-card
                  px-4
                  py-2
                  text-sm
                  font-medium
                  text-secondary
                  transition
                  hover:bg-hover
                "
              >
                Go to Participants
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  async function handleStatusChange() {
    if (
      !participant ||
      !selectedStatus ||
      selectedStatus === participant.status
    ) {
      return;
    }

    setStatusError("");

    try {
      await statusMutation.mutateAsync({
        status:
          selectedStatus as typeof participant.status,
      });

      setSelectedStatus("");
    } catch (error: unknown) {
      setStatusError(
        error instanceof Error
          ? error.message
          : "Failed to update participant status."
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-app bg-card shadow-sm">
        <div className="p-5 md:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() =>
                  navigate(participantsPath)
                }
                className="
                  mt-0.5
                  rounded-xl
                  border
                  border-app
                  bg-card
                  p-2.5
                  text-secondary
                  shadow-sm
                  transition
                  hover:bg-hover
                  hover:text-primary
                "
                aria-label="Back to participants"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-700 dark:text-cyan-300">
                    Participant
                  </span>

                  <span className="text-xs text-muted">
                    /
                  </span>

                  <span className="text-xs text-secondary">
                    Trial workspace
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-semibold tracking-tight text-primary">
                    {participant.participantCode}
                  </h1>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClasses(
                      participant.status
                    )}`}
                  >
                    {participant.status.replace(
                      /_/g,
                      " "
                    )}
                  </span>
                </div>

                <p className="mt-1.5 text-sm text-secondary">
                  Participant workspace and clinical
                  trial information
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  navigate(visitsPath)
                }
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
                  hover:border-cyan-300
                  hover:bg-cyan-100
                  dark:border-cyan-800
                  dark:bg-cyan-950/40
                  dark:text-cyan-300
                  dark:hover:bg-cyan-900/40
                "
              >
                <CalendarDays className="h-4 w-4" />
                View Visits
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate(editPath)
                }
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
                  font-medium
                  text-white
                  shadow-sm
                  transition
                  hover:bg-[#123552]
                "
              >
                <Pencil className="h-4 w-4" />
                Edit Participant
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Lifecycle Status */}
      <section className="rounded-2xl border border-app bg-card shadow-sm">
        <SectionHeader
          icon={
            <Save className="h-5 w-5 text-cyan-700 dark:text-cyan-300" />
          }
          iconClassName="bg-cyan-50 dark:bg-cyan-950/40"
          title="Participant Lifecycle"
          description="Update the participant's current clinical trial status"
        />

        <div className="p-5 md:p-6">
          {statusError && (
            <div
              className="
                mb-5
                rounded-xl
                border
                border-red-200
                bg-red-50
                p-4
                dark:border-red-800
                dark:bg-red-950/40
              "
            >
              <p className="text-sm font-semibold text-red-800 dark:text-red-300">
                Unable to update status
              </p>

              <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                {statusError}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="flex-1">
              <label
                htmlFor="participantStatus"
                className="field-label"
              >
                New Status
              </label>

              <div className="relative">
                <select
                  id="participantStatus"
                  value={selectedStatus}
                  onChange={(event) =>
                    setSelectedStatus(
                      event.target.value
                    )
                  }
                  className="field-input appearance-none pr-10"
                >
                  <option value="">
                    Select a new status
                  </option>

                  {participantStatuses.map(
                    (status) => (
                      <option
                        key={status}
                        value={status}
                        disabled={
                          status ===
                          participant.status
                        }
                      >
                        {status.replace(
                          /_/g,
                          " "
                        )}
                        {status ===
                        participant.status
                          ? " — Current"
                          : ""}
                      </option>
                    )
                  )}
                </select>

                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              </div>
            </div>

            <button
              type="button"
              onClick={handleStatusChange}
              disabled={
                !selectedStatus ||
                selectedStatus ===
                  participant.status ||
                statusMutation.isPending
              }
              className="
                inline-flex
                h-11
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-[#0B2239]
                px-5
                text-sm
                font-semibold
                text-white
                transition
                hover:bg-[#123552]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {statusMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Update Status
                </>
              )}
            </button>
          </div>

          <p className="mt-3 text-xs leading-5 text-muted">
            Status changes are handled separately from
            participant information so the participant
            lifecycle remains explicit and auditable.
          </p>
        </div>
      </section>

      {/* Participant Information */}
      <section className="rounded-2xl border border-app bg-card shadow-sm">
        <SectionHeader
          icon={
            <UserRound className="h-5 w-5 text-cyan-700 dark:text-cyan-300" />
          }
          iconClassName="bg-cyan-50 dark:bg-cyan-950/40"
          title="Participant Information"
          description="Core participant and enrollment information"
        />

        <div className="grid grid-cols-1 gap-x-8 gap-y-6 p-5 sm:grid-cols-2 lg:grid-cols-3 md:p-6">
          <InfoItem
            label="Participant Code"
            value={participant.participantCode}
          />

          <InfoItem
            label="Status"
            value={
              <span
                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                  participant.status
                )}`}
              >
                {participant.status.replace(
                  /_/g,
                  " "
                )}
              </span>
            }
          />

          <InfoItem
            label="Site"
            value={getSiteName(participant)}
          />

          <InfoItem
            label="Consent"
            value={
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${getConsentClasses(
                  participant.consentGiven
                )}`}
              >
                {participant.consentGiven ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Given
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5" />
                    Not Given
                  </>
                )}
              </span>
            }
          />

          <InfoItem
            label="Consent Date"
            value={formatDate(
              participant.consentDate
            )}
          />

          <InfoItem
            label="Screening Date"
            value={formatDate(
              participant.screeningDate
            )}
          />

          <InfoItem
            label="Enrollment Date"
            value={formatDate(
              participant.enrollmentDate
            )}
          />

          <InfoItem
            label="Created"
            value={formatDate(
              participant.createdAt
            )}
          />

          <InfoItem
            label="Last Updated"
            value={formatDate(
              participant.updatedAt
            )}
          />
        </div>
      </section>

      {/* Clinical Timeline */}
      <section className="rounded-2xl border border-app bg-card shadow-sm">
        <SectionHeader
          icon={
            <FileText className="h-5 w-5 text-secondary" />
          }
          iconClassName="bg-hover"
          title="Clinical Timeline"
          description="Key participant milestones recorded during the trial"
        />

        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-3 md:p-6">
          <ClinicalDateCard
            label="Screening"
            date={participant.screeningDate}
            icon={
              <ClipboardList className="h-5 w-5" />
            }
          />

          <ClinicalDateCard
            label="Consent"
            date={participant.consentDate}
            icon={
              <CheckCircle2 className="h-5 w-5" />
            }
          />

          <ClinicalDateCard
            label="Enrollment"
            date={participant.enrollmentDate}
            icon={
              <UserRound className="h-5 w-5" />
            }
          />
        </div>
      </section>

      {/* Visits Workspace */}
      <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
        <div className="flex flex-col gap-4 border-b border-subtle px-5 py-5 md:flex-row md:items-center md:justify-between md:px-6">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-cyan-50 p-2.5 dark:bg-cyan-950/40">
              <CalendarDays className="h-5 w-5 text-cyan-700 dark:text-cyan-300" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-primary">
                  Participant Visits
                </h2>

                <span className="rounded-full bg-hover px-2 py-0.5 text-[11px] font-semibold text-muted">
                  Participant-scoped
                </span>
              </div>

              <p className="mt-1 text-xs leading-5 text-secondary">
                Manage scheduled, completed, missed and
                cancelled visits for this participant.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                navigate(createVisitPath)
              }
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
                transition
                hover:bg-[#123552]
              "
            >
              <CalendarDays className="h-4 w-4" />
              Schedule Visit
            </button>

            <button
              type="button"
              onClick={() =>
                navigate(visitsPath)
              }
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
                font-medium
                text-secondary
                transition
                hover:bg-hover
              "
            >
              View All
            </button>
          </div>
        </div>

        <div className="p-5 md:p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <VisitOverviewCard
              icon={
                <Clock3 className="h-5 w-5" />
              }
              title="Upcoming"
              description="Scheduled participant visits"
            />

            <VisitOverviewCard
              icon={
                <CheckCircle2 className="h-5 w-5" />
              }
              title="Completed"
              description="Visits completed during the trial"
            />

            <VisitOverviewCard
              icon={
                <ClipboardList className="h-5 w-5" />
              }
              title="Visit History"
              description="Review the participant's complete visit record"
            />
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-app bg-hover p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">
                  Manage this participant's visits
                </p>

                <p className="mt-1 max-w-2xl text-sm leading-6 text-secondary">
                  Open the participant-specific Visits
                  workspace to review visit status,
                  scheduled dates, actual dates, notes and
                  individual visit details.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(visitsPath)
                }
                className="
                  inline-flex
                  shrink-0
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-cyan-200
                  bg-card
                  px-4
                  py-2.5
                  text-sm
                  font-semibold
                  text-cyan-700
                  transition
                  hover:bg-cyan-50
                  dark:border-cyan-800
                  dark:text-cyan-300
                  dark:hover:bg-cyan-950/40
                "
              >
                Open Visits
                <span aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({
  icon,
  iconClassName,
  title,
  description,
}: {
  icon: ReactNode;
  iconClassName: string;
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-subtle px-5 py-4 md:px-6">
      <div className="flex items-center gap-3">
        <div
          className={`rounded-xl p-2.5 ${iconClassName}`}
        >
          {icon}
        </div>

        <div>
          <h2 className="text-base font-semibold text-primary">
            {title}
          </h2>

          <p className="text-xs text-secondary">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        {label}
      </p>

      <div className="mt-1.5 text-sm font-medium text-primary">
        {value}
      </div>
    </div>
  );
}

function ClinicalDateCard({
  label,
  date,
  icon,
}: {
  label: string;
  date?: string | null;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-app bg-hover p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-lg border border-app bg-card p-2 text-secondary shadow-sm">
          {icon}
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {label}
          </p>

          <p className="mt-0.5 text-sm font-semibold text-primary">
            {formatDate(date)}
          </p>
        </div>
      </div>
    </div>
  );
}

function VisitOverviewCard({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-app bg-hover p-4">
      <div className="flex items-start gap-3">
        <div className="rounded-lg border border-app bg-card p-2 text-cyan-700 shadow-sm dark:text-cyan-300">
          {icon}
        </div>

        <div>
          <p className="text-sm font-semibold text-primary">
            {title}
          </p>

          <p className="mt-1 text-xs leading-5 text-secondary">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

function getSiteName(participant: {
  site?: {
    name?: string;
    siteName?: string;
  };
  siteName?: string;
  siteId?: string;
}) {
  if (participant.site?.name) {
    return participant.site.name;
  }

  if (participant.site?.siteName) {
    return participant.site.siteName;
  }

  if (participant.siteName) {
    return participant.siteName;
  }

  return participant.siteId || "—";
}