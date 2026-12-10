import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  FileWarning,
  Plus,
  Search,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { useSafetyEvents } from "../../hooks/useSafetyEvents";

type SafetyEventStatus =
  | "OPEN"
  | "UNDER_REVIEW"
  | "RESOLVED"
  | "CLOSED";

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

function getStatusIcon(status: SafetyEventStatus) {
  switch (status) {
    case "OPEN":
      return AlertTriangle;

    case "UNDER_REVIEW":
      return Clock3;

    case "RESOLVED":
      return CheckCircle2;

    case "CLOSED":
      return XCircle;

    default:
      return Clock3;
  }
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function SafetyEventList() {
  const { trialId } = useParams<{ trialId: string }>();

  const {
    data: events = [],
    isLoading,
    isError,
  } = useSafetyEvents(trialId);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState<
    "ALL" | SafetyEventStatus
  >("ALL");

  const [severityFilter, setSeverityFilter] =
    useState("ALL");

  const severities = useMemo(() => {
    const values = events
      .map((event) => event.severity?.trim())
      .filter(
        (value): value is string => Boolean(value)
      );

    return Array.from(new Set(values)).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [events]);

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return events.filter((event) => {
      const matchesSearch =
        !normalizedSearch ||
        event.title
          .toLowerCase()
          .includes(normalizedSearch) ||
        event.description
          .toLowerCase()
          .includes(normalizedSearch) ||
        event.site?.name
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        event.participant?.participantCode
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        event.participant?.name
          ?.toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" ||
        event.status === statusFilter;

      const matchesSeverity =
        severityFilter === "ALL" ||
        event.severity?.trim() === severityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesSeverity
      );
    });
  }, [
    events,
    search,
    statusFilter,
    severityFilter,
  ]);

  const total = events.length;

  const open = events.filter(
    (event) => event.status === "OPEN"
  ).length;

  const underReview = events.filter(
    (event) => event.status === "UNDER_REVIEW"
  ).length;

  const serious = events.filter(
    (event) => event.isSerious
  ).length;

  const resolved = events.filter(
    (event) =>
      event.status === "RESOLVED" ||
      event.status === "CLOSED"
  ).length;

  if (!trialId) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="error-box px-6 py-5 text-center">
          <AlertCircle className="mx-auto mb-2 h-6 w-6" />

          <p className="font-medium">
            Trial ID is missing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-xl
                bg-red-50
                text-red-700
                dark:bg-red-950/40
                dark:text-red-300
              "
            >
              <ShieldAlert className="h-5 w-5" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-primary">
                Safety Events
              </h1>

              <p className="mt-1 text-sm text-secondary">
                Monitor, review, and track participant safety events.
              </p>
            </div>
          </div>
        </div>

        <Link
          to={`/trials/${trialId}/safety-events/create`}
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
            hover:bg-[#123653]
          "
        >
          <Plus className="h-4 w-4" />
          Report Safety Event
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-2xl border border-app bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-secondary">
              Total Events
            </p>

            <FileWarning className="h-5 w-5 text-muted" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-primary">
            {total}
          </p>
        </div>

        <div
          className="
            rounded-2xl
            border
            border-red-200
            bg-red-50
            p-5
            dark:border-red-800
            dark:bg-red-950/40
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-red-700 dark:text-red-300">
              Open
            </p>

            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-red-800 dark:text-red-200">
            {open}
          </p>
        </div>

        <div
          className="
            rounded-2xl
            border
            border-amber-200
            bg-amber-50
            p-5
            dark:border-amber-800
            dark:bg-amber-950/40
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
              Under Review
            </p>

            <Clock3 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-amber-800 dark:text-amber-200">
            {underReview}
          </p>
        </div>

        <div
          className="
            rounded-2xl
            border
            border-emerald-200
            bg-emerald-50
            p-5
            dark:border-emerald-800
            dark:bg-emerald-950/40
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
              Resolved
            </p>

            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-emerald-800 dark:text-emerald-200">
            {resolved}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-secondary">
              Serious
            </p>

            <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-primary">
            {serious}
          </p>
        </div>
      </div>

      {/* Filters */}
      <section className="rounded-2xl border border-app bg-card p-4 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-[1fr_190px_190px]">
          <div className="relative">
            <Search
              className="
                absolute
                left-3.5
                top-1/2
                h-4
                w-4
                -translate-y-1/2
                text-muted
              "
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search title, participant, site..."
              className="field-input pl-10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as
                  | "ALL"
                  | SafetyEventStatus
              )
            }
            className="field-input"
          >
            <option value="ALL">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="UNDER_REVIEW">
              Under Review
            </option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            value={severityFilter}
            onChange={(event) =>
              setSeverityFilter(event.target.value)
            }
            className="field-input"
          >
            <option value="ALL">All severities</option>

            {severities.map((severity) => (
              <option
                key={severity}
                value={severity}
              >
                {severity}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Loading */}
      {isLoading && (
        <div className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
          <div className="space-y-4 p-5">
            {Array.from({ length: 5 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-16 animate-pulse rounded-xl bg-hover"
                />
              )
            )}
          </div>
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="error-box rounded-2xl px-5 py-6 text-center">
          <AlertCircle className="mx-auto mb-2 h-6 w-6" />

          <p className="font-semibold">
            Failed to load safety events
          </p>

          <p className="mt-1 text-sm">
            Please try again or check the trial access permissions.
          </p>
        </div>
      )}

      {/* Empty */}
      {!isLoading &&
        !isError &&
        filteredEvents.length === 0 && (
          <div className="rounded-2xl border border-dashed border-app bg-card px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-hover text-secondary">
              <ShieldAlert className="h-6 w-6" />
            </div>

            <h3 className="mt-4 font-semibold text-primary">
              {events.length === 0
                ? "No safety events recorded"
                : "No matching safety events"}
            </h3>

            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-secondary">
              {events.length === 0
                ? "Safety events reported for participants will appear here."
                : "Try changing your search or filters to find the event you need."}
            </p>

            {events.length === 0 && (
              <Link
                to={`/trials/${trialId}/safety-events/create`}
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
                  hover:bg-[#123653]
                "
              >
                <Plus className="h-4 w-4" />
                Report First Event
              </Link>
            )}
          </div>
        )}

      {/* Desktop table */}
      {!isLoading &&
        !isError &&
        filteredEvents.length > 0 && (
          <>
            <div className="hidden overflow-hidden rounded-2xl border border-app bg-card shadow-sm lg:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-237.5">
                  <thead className="border-b border-subtle bg-hover">
                    <tr>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                        Event
                      </th>

                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                        Participant
                      </th>

                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                        Site
                      </th>

                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                        Severity
                      </th>

                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                        Status
                      </th>

                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                        Occurred
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-(--color-border-subtle)]">
                    {filteredEvents.map((event) => {
                      const StatusIcon = getStatusIcon(
                        event.status
                      );

                      return (
                        <tr
                          key={event.id}
                          className="
                            group
                            transition
                            hover:bg-hover
                          "
                        >
                          <td className="px-5 py-4">
                            <Link
                              to={`/trials/${trialId}/safety-events/${event.id}`}
                              className="block"
                            >
                              <div className="flex items-start gap-3">
                                <div
                                  className={`
                                    mt-0.5
                                    flex
                                    h-9
                                    w-9
                                    shrink-0
                                    items-center
                                    justify-center
                                    rounded-lg
                                    ${
                                      event.isSerious
                                        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                                        : "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300"
                                    }
                                  `}
                                >
                                  {event.isSerious ? (
                                    <ShieldAlert className="h-4 w-4" />
                                  ) : (
                                    <FileWarning className="h-4 w-4" />
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <p
                                    className="
                                      truncate
                                      font-semibold
                                      text-primary
                                      group-hover:text-cyan-700
                                      dark:group-hover:text-cyan-300
                                    "
                                  >
                                    {event.title}
                                  </p>

                                  <p className="mt-1 max-w-[320px] truncate text-xs text-muted">
                                    {event.description}
                                  </p>

                                  {event.isSerious && (
                                    <span
                                      className="
                                        mt-1.5
                                        inline-flex
                                        items-center
                                        gap-1
                                        text-[11px]
                                        font-semibold
                                        text-amber-700
                                        dark:text-amber-300
                                      "
                                    >
                                      <ShieldAlert className="h-3 w-3" />
                                      Serious event
                                    </span>
                                  )}
                                </div>
                              </div>
                            </Link>
                          </td>

                          <td className="px-5 py-4">
                            <p className="text-sm font-medium text-primary">
                              {event.participant
                                ?.participantCode ??
                                event.participant?.name ??
                                event.participantId}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <p className="text-sm text-secondary">
                              {event.site?.name ??
                                event.siteId}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            {event.severity ? (
                              <span className="inline-flex rounded-full border border-app bg-hover px-2.5 py-1 text-xs font-semibold text-secondary">
                                {event.severity}
                              </span>
                            ) : (
                              <span className="text-sm text-muted">
                                —
                              </span>
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                                event.status
                              )}`}
                            >
                              <StatusIcon className="h-3.5 w-3.5" />

                              {event.status.replace(
                                "_",
                                " "
                              )}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-sm text-secondary">
                            {formatDate(event.occurredAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile / tablet cards */}
            <div className="grid gap-4 lg:hidden">
              {filteredEvents.map((event) => {
                const StatusIcon = getStatusIcon(
                  event.status
                );

                return (
                  <Link
                    key={event.id}
                    to={`/trials/${trialId}/safety-events/${event.id}`}
                    className="
                      rounded-2xl
                      border
                      border-app
                      bg-card
                      p-5
                      shadow-sm
                      transition
                      hover:border-(--color-text-muted)]
                      hover:shadow-md
                    "
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`
                          flex
                          h-10
                          w-10
                          shrink-0
                          items-center
                          justify-center
                          rounded-xl
                          ${
                            event.isSerious
                              ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                              : "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300"
                          }
                        `}
                      >
                        {event.isSerious ? (
                          <ShieldAlert className="h-5 w-5" />
                        ) : (
                          <FileWarning className="h-5 w-5" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="font-semibold text-primary">
                            {event.title}
                          </h3>

                          {event.isSerious && (
                            <span
                              className="
                                inline-flex
                                items-center
                                gap-1
                                rounded-full
                                border
                                border-amber-200
                                bg-amber-50
                                px-2
                                py-1
                                text-[11px]
                                font-semibold
                                text-amber-700
                                dark:border-amber-800
                                dark:bg-amber-950/40
                                dark:text-amber-300
                              "
                            >
                              <ShieldAlert className="h-3 w-3" />
                              Serious
                            </span>
                          )}
                        </div>

                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-secondary">
                          {event.description}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                              event.status
                            )}`}
                          >
                            <StatusIcon className="h-3.5 w-3.5" />

                            {event.status.replace(
                              "_",
                              " "
                            )}
                          </span>

                          {event.severity && (
                            <span className="rounded-full border border-app bg-hover px-2.5 py-1 text-xs font-semibold text-secondary">
                              {event.severity}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-4 border-t border-subtle pt-4">
                      <div>
                        <p className="text-xs text-muted">
                          Participant
                        </p>

                        <p className="mt-1 truncate text-sm font-medium text-primary">
                          {event.participant
                            ?.participantCode ??
                            event.participant?.name ??
                            event.participantId}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted">
                          Occurred
                        </p>

                        <p className="mt-1 text-sm font-medium text-primary">
                          {formatDate(event.occurredAt)}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
    </div>
  );
}