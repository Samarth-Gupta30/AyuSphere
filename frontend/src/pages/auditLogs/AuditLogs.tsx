import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  FileEdit,
  FilePlus2,
  Filter,
  Search,
  ShieldAlert,
  UserRound,
  XCircle,
} from "lucide-react";

import { useMemo, useState } from "react";

import { useAuditLogs } from "../../hooks/useAuditLogs";
import type { AuditLog } from "../../api/auditLog.api";

/* =============================================================
   TYPES
============================================================= */

type ActionConfig = {
  label: string;
  shortAction: string;
  icon: typeof Activity;
  color: string;
  bg: string;
  border: string;
};

/* =============================================================
   ACTION CONFIG
============================================================= */

const getActionConfig = (
  action: string
): ActionConfig => {
  if (action.includes("STATUS_CHANGED")) {
    return {
      label:
        action
          .replace("_STATUS_CHANGED", "")
          .replaceAll("_", " ")
          .replace(/\b\w/g, (c) =>
            c.toUpperCase()
          ) + " Status Changed",
      shortAction: "STATUS_CHANGED",
      icon: Activity,
      color:
        "text-cyan-700 dark:text-cyan-300",
      bg:
        "bg-cyan-50 dark:bg-cyan-950/40",
      border:
        "border-cyan-100 dark:border-cyan-800",
    };
  }

  if (action.includes("CREATED")) {
    return {
      label:
        action
          .replace("_CREATED", "")
          .replaceAll("_", " ")
          .replace(/\b\w/g, (c) =>
            c.toUpperCase()
          ) + " Created",
      shortAction: "CREATED",
      icon: FilePlus2,
      color:
        "text-emerald-700 dark:text-emerald-300",
      bg:
        "bg-emerald-50 dark:bg-emerald-950/40",
      border:
        "border-emerald-100 dark:border-emerald-800",
    };
  }

  if (action.includes("UPDATED")) {
    return {
      label:
        action
          .replace("_UPDATED", "")
          .replaceAll("_", " ")
          .replace(/\b\w/g, (c) =>
            c.toUpperCase()
          ) + " Updated",
      shortAction: "UPDATED",
      icon: FileEdit,
      color:
        "text-blue-700 dark:text-blue-300",
      bg:
        "bg-blue-50 dark:bg-blue-950/40",
      border:
        "border-blue-100 dark:border-blue-800",
    };
  }

  if (action.includes("APPROVED")) {
    return {
      label: "Study Approved",
      shortAction: "APPROVED",
      icon: CheckCircle2,
      color:
        "text-emerald-700 dark:text-emerald-300",
      bg:
        "bg-emerald-50 dark:bg-emerald-950/40",
      border:
        "border-emerald-100 dark:border-emerald-800",
    };
  }

  if (action.includes("REJECTED")) {
    return {
      label: "Study Rejected",
      shortAction: "REJECTED",
      icon: XCircle,
      color:
        "text-red-700 dark:text-red-300",
      bg:
        "bg-red-50 dark:bg-red-950/40",
      border:
        "border-red-100 dark:border-red-800",
    };
  }

  if (action.includes("WITHDRAWN")) {
    return {
      label: "Participant Withdrawn",
      shortAction: "WITHDRAWN",
      icon: UserRound,
      color:
        "text-red-700 dark:text-red-300",
      bg:
        "bg-red-50 dark:bg-red-950/40",
      border:
        "border-red-100 dark:border-red-800",
    };
  }

  if (action.includes("SAFETY_EVENT")) {
    return {
      label: "Safety Event",
      shortAction: action
        .replace("SAFETY_EVENT_", "")
        .replaceAll("_", " "),
      icon: ShieldAlert,
      color:
        "text-amber-700 dark:text-amber-300",
      bg:
        "bg-amber-50 dark:bg-amber-950/40",
      border:
        "border-amber-100 dark:border-amber-800",
    };
  }

  if (action.includes("PROTOCOL_DEVIATION")) {
    return {
      label: "Protocol Deviation",
      shortAction: action
        .replace("PROTOCOL_DEVIATION_", "")
        .replaceAll("_", " "),
      icon: AlertTriangle,
      color:
        "text-amber-700 dark:text-amber-300",
      bg:
        "bg-amber-50 dark:bg-amber-950/40",
      border:
        "border-amber-100 dark:border-amber-800",
    };
  }

  return {
    label: action
      .replaceAll("_", " ")
      .replace(/\b\w/g, (c) =>
        c.toUpperCase()
      ),
    shortAction: action,
    icon: ClipboardList,
    color:
      "text-secondary",
    bg:
      "bg-hover",
    border:
      "border-app",
  };
};

/* =============================================================
   ENTITY
============================================================= */

const getEntity = (log: AuditLog) => {
  if (log.participantId) {
    return {
      type: "Participant",
      identifier:
        log.participant?.participantCode ??
        log.participantId,
    };
  }

  if (log.visitId) {
    const visitIdentifier = log.visit
      ? `Visit ${log.visit.visitNumber} — ${log.visit.visitName}`
      : log.visitId;

    return {
      type: "Visit",
      identifier: visitIdentifier,
    };
  }

  if (log.safetyEventId) {
    return {
      type: "Safety Event",
      identifier:
        log.safetyEvent?.title ??
        log.safetyEventId,
    };
  }

  if (log.protocolDeviationId) {
    return {
      type: "Protocol Deviation",
      identifier:
        log.protocolDeviation?.title ??
        log.protocolDeviationId,
    };
  }

  if (log.dataQueryId) {
    return {
      type: "Data Query",
      identifier: log.dataQueryId,
    };
  }

  if (log.monitoringVisitId) {
    return {
      type: "Monitoring Visit",
      identifier: log.monitoringVisitId,
    };
  }

  if (log.milestoneId) {
    return {
      type: "Milestone",
      identifier:
        log.milestone?.title ??
        log.milestoneId,
    };
  }

  if (log.siteId) {
    return {
      type: "Site",
      identifier:
        log.site?.name ?? log.siteId,
    };
  }

  if (log.trialId) {
    return {
      type: "Trial",
      identifier:
        log.trial?.name ?? log.trialId,
    };
  }

  if (log.studyId) {
    return {
      type: "Study",
      identifier:
        log.study?.title ?? log.studyId,
    };
  }

  return {
    type: "System",
    identifier: undefined,
  };
};

/* =============================================================
   DATE HELPERS
============================================================= */

const formatTime = (
  timestamp: string
) => {
  return new Date(timestamp).toLocaleTimeString(
    [],
    {
      hour: "2-digit",
      minute: "2-digit",
    }
  );
};

const formatDate = (
  timestamp: string
) => {
  return new Date(timestamp).toLocaleDateString(
    [],
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};

const isToday = (
  timestamp: string
) => {
  const date = new Date(timestamp);
  const today = new Date();

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

const isYesterday = (
  timestamp: string
) => {
  const date = new Date(timestamp);
  const yesterday = new Date();

  yesterday.setDate(
    yesterday.getDate() - 1
  );

  return (
    date.getDate() ===
      yesterday.getDate() &&
    date.getMonth() ===
      yesterday.getMonth() &&
    date.getFullYear() ===
      yesterday.getFullYear()
  );
};

/* =============================================================
   PAGE
============================================================= */

const AuditLogs = () => {
  const [search, setSearch] =
    useState("");

  const [actionFilter, setActionFilter] =
    useState("ALL");

  const {
    data: auditLogs = [],
    isLoading,
    isError,
    error,
  } = useAuditLogs();

  /* ===========================================================
     FILTER
  ============================================================ */

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const entity = getEntity(log);

      const searchableText = [
        log.action,
        log.reason,
        log.performedBy?.name,
        log.performedBy?.role,
        entity.type,
        entity.identifier,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        searchableText.includes(
          search.toLowerCase()
        );

      const matchesAction =
        actionFilter === "ALL" ||
        log.action.includes(actionFilter);

      return (
        matchesSearch &&
        matchesAction
      );
    });
  }, [
    auditLogs,
    search,
    actionFilter,
  ]);

  /* ===========================================================
     GROUP BY DATE
  ============================================================ */

  const groupedLogs = useMemo(() => {
    const groups: Record<
      string,
      AuditLog[]
    > = {};

    filteredLogs.forEach((log) => {
      let group = formatDate(
        log.timestamp
      );

      if (isToday(log.timestamp)) {
        group = "Today";
      } else if (
        isYesterday(log.timestamp)
      ) {
        group = "Yesterday";
      }

      if (!groups[group]) {
        groups[group] = [];
      }

      groups[group].push(log);
    });

    return groups;
  }, [filteredLogs]);

  /* ===========================================================
     LOADING
  ============================================================ */

  if (isLoading) {
    return (
      <div className="space-y-7">
        <div className="animate-pulse space-y-3">
          <div className="h-3 w-32 rounded bg-hover" />
          <div className="h-8 w-48 rounded-lg bg-hover" />
          <div className="h-4 w-96 max-w-full rounded bg-hover" />
        </div>

        <div className="h-16 animate-pulse rounded-xl border border-app bg-card" />

        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-36 animate-pulse rounded-xl border border-app bg-card"
          />
        ))}
      </div>
    );
  }

  /* ===========================================================
     ERROR
  ============================================================ */

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-800 dark:bg-red-950/40">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600 dark:bg-red-900/60 dark:text-red-300">
            <XCircle size={17} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-red-800 dark:text-red-200">
              Failed to load audit logs
            </h2>

            <p className="mt-1 text-sm leading-5 text-red-600 dark:text-red-300">
              {error instanceof Error
                ? error.message
                : "Something went wrong while loading audit logs."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* =====================================================
          HEADER
      ====================================================== */}

      <section>
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
                <Activity size={16} />
              </span>

              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">
                System Activity
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">
              Audit Logs
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-secondary">
              Track important actions and changes
              across clinical trial operations.
            </p>
          </div>

          <div className="flex w-fit items-center gap-3 rounded-xl border border-app bg-card px-4 py-3 shadow-sm">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-hover text-secondary">
              <ClipboardList size={15} />
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                Total Events
              </p>

              <p className="mt-0.5 text-lg font-bold text-primary">
                {auditLogs.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          FILTERS
      ====================================================== */}

      <section className="rounded-xl border border-app bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search activity, user, entity..."
              className="
                h-11
                w-full
                rounded-xl
                border
                border-app
                bg-input
                pl-10
                pr-4
                text-sm
                text-primary
                outline-none
                transition
                placeholder:text-muted
                focus:border-cyan-500
                focus:ring-2
                focus:ring-cyan-500/10
              "
            />
          </div>

          <div className="relative md:w-52">
            <Filter
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />

            <select
              value={actionFilter}
              onChange={(e) =>
                setActionFilter(
                  e.target.value
                )
              }
              className="
                h-11
                w-full
                appearance-none
                rounded-xl
                border
                border-app
                bg-input
                pl-10
                pr-4
                text-sm
                font-medium
                text-primary
                outline-none
                transition
                focus:border-cyan-500
                focus:ring-2
                focus:ring-cyan-500/10
              "
            >
              <option value="ALL">
                All activities
              </option>

              <option value="CREATED">
                Created
              </option>

              <option value="UPDATED">
                Updated
              </option>

              <option value="STATUS_CHANGED">
                Status Changed
              </option>

              <option value="APPROVED">
                Approved
              </option>

              <option value="REJECTED">
                Rejected
              </option>

              <option value="WITHDRAWN">
                Withdrawn
              </option>
            </select>
          </div>
        </div>

        {/* Filter summary */}
        <div className="mt-3 flex items-center justify-between border-t border-subtle pt-3 text-[11px] font-medium text-muted">
          <span>
            Showing{" "}
            <strong className="text-secondary">
              {filteredLogs.length}
            </strong>{" "}
            of{" "}
            <strong className="text-secondary">
              {auditLogs.length}
            </strong>{" "}
            events
          </span>

          {(search ||
            actionFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActionFilter("ALL");
              }}
              className="font-semibold text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* =====================================================
          EMPTY
      ====================================================== */}

      {filteredLogs.length === 0 && (
        <div className="rounded-xl border border-dashed border-app bg-card px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-hover text-secondary">
            <Activity size={21} />
          </div>

          <h3 className="mt-4 text-sm font-bold text-primary">
            No audit activity found
          </h3>

          <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-secondary">
            Try changing your search terms or
            activity filter.
          </p>
        </div>
      )}

      {/* =====================================================
          TIMELINE
      ====================================================== */}

      <div className="space-y-8">
        {Object.entries(
          groupedLogs
        ).map(([dateLabel, logs]) => (
          <section key={dateLabel}>
            {/* Date */}
            <div className="mb-5 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-600 dark:bg-cyan-400" />

                <h2 className="shrink-0 text-xs font-bold uppercase tracking-[0.14em] text-secondary">
                  {dateLabel}
                </h2>
              </div>

              <div className="h-px flex-1 bg-(--color-border)" />

              <span className="text-[10px] font-medium text-muted">
                {logs.length}{" "}
                {logs.length === 1
                  ? "event"
                  : "events"}
              </span>
            </div>

            <div className="relative">
              {/* Timeline line */}
              <div className="absolute bottom-6 left-5 top-6 w-px bg-(--color-border)" />

              <div className="space-y-4">
                {logs.map((log) => {
                  const config =
                    getActionConfig(
                      log.action
                    );

                  const Icon =
                    config.icon;

                  const entity =
                    getEntity(log);

                  return (
                    <article
                      key={log.id}
                      className="group relative flex gap-4"
                    >
                      {/* Timeline icon */}
                      <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4 border-(--color-page) bg-card">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full ${config.bg} ${config.color}`}
                        >
                          <Icon size={14} />
                        </div>
                      </div>

                      {/* Event card */}
                      <div className="min-w-0 flex-1 rounded-xl border border-app bg-card shadow-sm transition-all duration-200 hover:border-(--color-text-muted) hover:shadow-md">
                        <div className="p-5 md:p-6">
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            {/* Main content */}
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-bold text-primary md:text-base">
                                  {config.label}
                                </h3>

                                <span
                                  className={`rounded-full border px-2 py-1 text-[9px] font-bold uppercase tracking-wider ${config.bg} ${config.color} ${config.border}`}
                                >
                                  {
                                    config.shortAction
                                  }
                                </span>
                              </div>

                              <p className="mt-2 text-sm leading-6 text-secondary">
                                {getDescription(
                                  log,
                                  entity
                                )}
                              </p>

                              {/* Metadata */}
                              <div className="mt-5 grid gap-4 border-t border-subtle pt-4 sm:grid-cols-3">
                                <div>
                                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                                    Entity
                                  </p>

                                  <p className="mt-1 text-xs font-semibold text-secondary">
                                    {
                                      entity.type
                                    }
                                  </p>

                                  {entity.identifier && (
                                    <p
                                      className="mt-0.5 truncate text-[11px] text-muted"
                                      title={
                                        entity.identifier
                                      }
                                    >
                                      {
                                        entity.identifier
                                      }
                                    </p>
                                  )}
                                </div>

                                <div>
                                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                                    Performed By
                                  </p>

                                  <div className="mt-1 flex items-center gap-2">
                                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-hover">
                                      <UserRound
                                        size={11}
                                        className="text-secondary"
                                      />
                                    </div>

                                    <p className="truncate text-xs font-semibold text-secondary">
                                      {log
                                        .performedBy
                                        ?.name ??
                                        "Unknown user"}
                                    </p>
                                  </div>
                                </div>

                                <div>
                                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                                    Role
                                  </p>

                                  <p className="mt-1 text-xs font-semibold capitalize text-secondary">
                                    {log
                                      .performedBy
                                      ?.role
                                      ?.toLowerCase() ??
                                      "Unknown"}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Time */}
                            <div className="shrink-0 border-t border-subtle pt-3 lg:border-0 lg:pt-0 lg:text-right">
                              <p className="text-xs font-bold text-secondary">
                                {formatTime(
                                  log.timestamp
                                )}
                              </p>

                              <p className="mt-1 text-[10px] text-muted">
                                {formatDate(
                                  log.timestamp
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

/* =============================================================
   DESCRIPTION
============================================================= */

const getDescription = (
  log: AuditLog,
  entity: ReturnType<typeof getEntity>
) => {
  const user =
    log.performedBy?.name ??
    "A user";

  if (log.reason) {
    if (entity.identifier) {
      return `${user} performed an action on ${entity.type} ${entity.identifier}. ${log.reason}`;
    }

    return `${user} performed an action. ${log.reason}`;
  }

  if (entity.identifier) {
    return `${user} performed ${getReadableAction(
      log.action
    )} on ${entity.type} ${entity.identifier}.`;
  }

  return `${user} performed ${getReadableAction(
    log.action
  )}.`;
};

/* =============================================================
   READABLE ACTION
============================================================= */

const getReadableAction = (
  action: string
) => {
  return action
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
};

export default AuditLogs;