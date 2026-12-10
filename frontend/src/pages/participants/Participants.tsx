import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Filter,
  Loader2,
  Plus,
  Search,
  Users,
  UserRound,
} from "lucide-react";

import { useParticipants } from "../../hooks/useParticipants";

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

export default function Participants() {
  const { trialId } =
    useParams<{ trialId: string }>();

  const [searchTerm, setSearchTerm] =
    useState("");
  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const {
    data: participants = [],
    isLoading,
    isError,
    error,
  } = useParticipants(trialId ?? "");

  const filteredParticipants = useMemo(
    () => {
      const normalizedSearch =
        searchTerm.trim().toLowerCase();

      return participants.filter(
        (participant) => {
          const matchesSearch =
            !normalizedSearch ||
            participant.participantCode
              .toLowerCase()
              .includes(normalizedSearch) ||
            getSiteName(participant)
              .toLowerCase()
              .includes(normalizedSearch);

          const matchesStatus =
            statusFilter === "ALL" ||
            participant.status === statusFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    },
    [
      participants,
      searchTerm,
      statusFilter,
    ]
  );

  const summary = useMemo(() => {
    return {
      total: participants.length,

      enrolled: participants.filter(
        (participant) =>
          participant.status ===
          "ENROLLED"
      ).length,

      screened: participants.filter(
        (participant) =>
          participant.status ===
          "SCREENED"
      ).length,

      completed: participants.filter(
        (participant) =>
          participant.status ===
          "COMPLETED"
      ).length,
    };
  }, [participants]);

  if (!trialId) {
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
            <Users className="h-6 w-6 text-red-500 dark:text-red-400" />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-primary">
            Trial ID is missing
          </h2>

          <p className="mt-2 text-sm leading-6 text-secondary">
            Participants can only be viewed inside a
            selected trial.
          </p>

          <Link
            to="/trials"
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
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-app bg-card shadow-sm">
        <div className="p-5 md:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-start gap-4">
              <Link
                to={`/trials/${trialId}`}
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
                aria-label="Back to trial"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-700 dark:text-cyan-300">
                    Trial Workspace
                  </span>

                  <span className="text-xs text-muted">
                    /
                  </span>

                  <span className="text-xs font-medium text-secondary">
                    Participants
                  </span>
                </div>

                <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-primary">
                  Participants
                </h1>

                <p className="mt-1 text-sm text-secondary">
                  Manage participant enrollment,
                  screening, consent and
                  participant-level trial activity.
                </p>
              </div>
            </div>

            <Link
              to={`/trials/${trialId}/participants/create`}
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
                shadow-sm
                transition
                hover:bg-[#123552]
              "
            >
              <Plus className="h-4 w-4" />
              Add Participant
            </Link>
          </div>
        </div>
      </section>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={<Users className="h-5 w-5" />}
          label="Total Participants"
          value={summary.total}
          iconClassName="
            bg-cyan-50
            text-cyan-700
            dark:bg-cyan-950/40
            dark:text-cyan-300
          "
        />

        <SummaryCard
          icon={
            <UserRound className="h-5 w-5" />
          }
          label="Enrolled"
          value={summary.enrolled}
          iconClassName="
            bg-emerald-50
            text-emerald-700
            dark:bg-emerald-950/40
            dark:text-emerald-300
          "
        />

        <SummaryCard
          icon={
            <Filter className="h-5 w-5" />
          }
          label="Screened"
          value={summary.screened}
          iconClassName="
            bg-hover
            text-secondary
          "
        />

        <SummaryCard
          icon={
            <CalendarDays className="h-5 w-5" />
          }
          label="Completed"
          value={summary.completed}
          iconClassName="
            bg-blue-50
            text-blue-700
            dark:bg-blue-950/40
            dark:text-blue-300
          "
        />
      </section>

      {/* Main workspace */}
      <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
        {/* Toolbar */}
        <div className="border-b border-subtle p-4 md:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />

              <input
                type="search"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(
                    event.target.value
                  )
                }
                placeholder="Search participant or site..."
                className="
                  field-input
                  py-2.5
                  pl-10
                  pr-4
                "
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-secondary">
                <Filter className="h-4 w-4" />

                <span className="hidden sm:inline">
                  Status
                </span>
              </div>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value
                  )
                }
                className="
                  field-input
                  w-auto
                  py-2.5
                "
              >
                <option value="ALL">
                  All statuses
                </option>

                <option value="SCREENED">
                  Screened
                </option>

                <option value="ELIGIBLE">
                  Eligible
                </option>

                <option value="ENROLLED">
                  Enrolled
                </option>

                <option value="COMPLETED">
                  Completed
                </option>

                <option value="WITHDRAWN">
                  Withdrawn
                </option>

                <option value="SCREEN_FAILED">
                  Screen Failed
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-70 items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-secondary">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-600 dark:text-cyan-400" />

              <p className="text-sm">
                Loading participants...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {isError && !isLoading && (
          <div className="p-6">
            <div
              className="
                rounded-xl
                border
                border-red-200
                bg-red-50
                p-5
                dark:border-red-800
                dark:bg-red-950/40
              "
            >
              <p className="text-sm font-semibold text-red-800 dark:text-red-300">
                Unable to load participants
              </p>

              <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong while loading participants."}
              </p>
            </div>
          </div>
        )}

        {/* Empty */}
        {!isLoading &&
          !isError &&
          participants.length === 0 && (
            <div className="flex min-h-90 items-center justify-center p-6">
              <div className="max-w-md text-center">
                <div
                  className="
                    mx-auto
                    flex
                    h-14
                    w-14
                    items-center
                    justify-center
                    rounded-2xl
                    bg-cyan-50
                    dark:bg-cyan-950/40
                  "
                >
                  <Users className="h-7 w-7 text-cyan-700 dark:text-cyan-300" />
                </div>

                <h2 className="mt-4 text-base font-semibold text-primary">
                  No participants yet
                </h2>

                <p className="mt-1 text-sm leading-6 text-secondary">
                  Add the first participant to begin
                  tracking screening, consent,
                  enrollment and trial visits.
                </p>

                <Link
                  to={`/trials/${trialId}/participants/create`}
                  className="
                    mt-5
                    inline-flex
                    items-center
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
                  <Plus className="h-4 w-4" />
                  Add Participant
                </Link>
              </div>
            </div>
          )}

        {/* No search results */}
        {!isLoading &&
          !isError &&
          participants.length > 0 &&
          filteredParticipants.length === 0 && (
            <div className="flex min-h-70 items-center justify-center p-6">
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-hover">
                  <Search className="h-5 w-5 text-muted" />
                </div>

                <h2 className="mt-4 text-base font-semibold text-primary">
                  No matching participants
                </h2>

                <p className="mt-1 text-sm text-secondary">
                  Try changing the search term or
                  status filter.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("ALL");
                  }}
                  className="
                    mt-4
                    text-sm
                    font-semibold
                    text-cyan-700
                    hover:text-cyan-800
                    dark:text-cyan-300
                    dark:hover:text-cyan-200
                  "
                >
                  Clear filters
                </button>
              </div>
            </div>
          )}

        {/* Desktop table */}
        {!isLoading &&
          !isError &&
          filteredParticipants.length > 0 && (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-subtle bg-hover text-left">
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-muted">
                        Participant
                      </th>

                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-muted">
                        Site
                      </th>

                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-muted">
                        Status
                      </th>

                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-muted">
                        Consent
                      </th>

                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-muted">
                        Screening
                      </th>

                      <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-muted">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-(--color-border-subtle)]">
                    {filteredParticipants.map(
                      (participant) => (
                        <tr
                          key={participant.id}
                          className="
                            group
                            transition
                            hover:bg-hover
                          "
                        >
                          <td className="px-5 py-4">
                            <Link
                              to={`/trials/${trialId}/participants/${participant.id}`}
                              className="group/link flex items-center gap-3"
                            >
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
                                <UserRound className="h-4 w-4" />
                              </div>

                              <div>
                                <p className="text-sm font-semibold text-primary transition group-hover/link:text-cyan-700 dark:group-hover/link:text-cyan-300">
                                  {
                                    participant.participantCode
                                  }
                                </p>

                                <p className="mt-0.5 text-xs text-muted">
                                  Participant ID
                                </p>
                              </div>
                            </Link>
                          </td>

                          <td className="px-5 py-4">
                            <p className="text-sm font-medium text-secondary">
                              {getSiteName(
                                participant
                              )}
                            </p>
                          </td>

                          <td className="px-5 py-4">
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
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${getConsentClasses(
                                participant.consentGiven
                              )}`}
                            >
                              {participant.consentGiven ? (
                                <>
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                  Given
                                </>
                              ) : (
                                <>
                                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                                  Not Given
                                </>
                              )}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span className="text-sm text-secondary">
                              {formatDate(
                                participant.screeningDate
                              )}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right">
                            <Link
                              to={`/trials/${trialId}/participants/${participant.id}`}
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                                rounded-lg
                                px-3
                                py-2
                                text-sm
                                font-semibold
                                text-cyan-700
                                transition
                                hover:bg-cyan-50
                                dark:text-cyan-300
                                dark:hover:bg-cyan-950/40
                              "
                            >
                              View
                              <ChevronRight className="h-4 w-4" />
                            </Link>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile / tablet cards */}
              <div className="divide-y divide-(--color-border-subtle)] lg:hidden">
                {filteredParticipants.map(
                  (participant) => (
                    <Link
                      key={participant.id}
                      to={`/trials/${trialId}/participants/${participant.id}`}
                      className="
                        block
                        p-5
                        transition
                        hover:bg-hover
                      "
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
                            <UserRound className="h-5 w-5" />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-primary">
                              {
                                participant.participantCode
                              }
                            </p>

                            <p className="mt-0.5 truncate text-xs text-secondary">
                              {getSiteName(
                                participant
                              )}
                            </p>
                          </div>
                        </div>

                        <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted" />
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                            participant.status
                          )}`}
                        >
                          {participant.status.replace(
                            /_/g,
                            " "
                          )}
                        </span>

                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getConsentClasses(
                            participant.consentGiven
                          )}`}
                        >
                          Consent:{" "}
                          {participant.consentGiven
                            ? "Given"
                            : "Not Given"}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2 text-xs text-secondary">
                        <CalendarDays className="h-3.5 w-3.5" />

                        Screening:{" "}
                        {formatDate(
                          participant.screeningDate
                        )}
                      </div>
                    </Link>
                  )
                )}
              </div>
            </>
          )}
      </section>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  iconClassName,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  iconClassName: string;
}) {
  return (
    <div className="rounded-2xl border border-app bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div
          className={`
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            ${iconClassName}
          `}
        >
          {icon}
        </div>

        <span className="text-xs font-medium uppercase tracking-wide text-muted">
          Trial
        </span>
      </div>

      <p className="mt-4 text-2xl font-semibold tracking-tight text-primary">
        {value}
      </p>

      <p className="mt-1 text-sm text-secondary">
        {label}
      </p>
    </div>
  );
}