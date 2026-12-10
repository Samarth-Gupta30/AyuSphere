import { useMemo, useState } from "react";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileWarning,
  Plus,
  Search,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useProtocolDeviations,
} from "../../hooks/useProtocolDeviations";

import type {
  ProtocolDeviation,
  ProtocolDeviationSeverity,
  ProtocolDeviationStatus,
} from "../../api/protocolDeviation.api";

export default function ProtocolDeviations() {
  const { trialId } =
    useParams<{ trialId: string }>();

  const navigate = useNavigate();

  const {
    data: deviations = [],
    isLoading,
    isError,
  } = useProtocolDeviations(trialId);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<ProtocolDeviationStatus | "ALL">(
      "ALL"
    );

  const [severityFilter, setSeverityFilter] =
    useState<
      ProtocolDeviationSeverity | "ALL"
    >("ALL");

  const openCount = deviations.filter(
    (item) => item.status === "OPEN"
  ).length;

  const reviewCount = deviations.filter(
    (item) => item.status === "UNDER_REVIEW"
  ).length;

  const resolvedCount = deviations.filter(
    (item) =>
      item.status === "RESOLVED" ||
      item.status === "CLOSED"
  ).length;

  const criticalCount = deviations.filter(
    (item) => item.severity === "CRITICAL"
  ).length;

  const filteredDeviations = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLowerCase();

    return deviations.filter((deviation) => {
      const matchesSearch =
        !normalizedSearch ||
        deviation.title
          .toLowerCase()
          .includes(normalizedSearch) ||
        deviation.description
          .toLowerCase()
          .includes(normalizedSearch) ||
        deviation.site?.name
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        deviation.participant?.participantCode
          ?.toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" ||
        deviation.status === statusFilter;

      const matchesSeverity =
        severityFilter === "ALL" ||
        deviation.severity === severityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesSeverity
      );
    });
  }, [
    deviations,
    search,
    statusFilter,
    severityFilter,
  ]);

  if (!trialId) {
    return (
      <div className="page-wrap">
        <div className="error-box">
          Trial ID is missing.
        </div>
      </div>
    );
  }

  const hasFilters =
    search.trim() !== "" ||
    statusFilter !== "ALL" ||
    severityFilter !== "ALL";

  function clearFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setSeverityFilter("ALL");
  }

  return (
    <div className="page-wrap">
      {/* HEADER */}

      <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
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
            Protocol Deviations
          </h1>

          <p className="page-subtitle max-w-2xl">
            Track, review and resolve deviations
            from the approved trial protocol with
            complete audit visibility.
          </p>
        </div>

        <Link
          to={`/trials/${trialId}/deviations/create`}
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
          "
        >
          <Plus size={17} />
          Create deviation
        </Link>
      </div>

      {/* KPI STRIP */}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Open"
          value={openCount}
          icon={<AlertTriangle size={17} />}
          tone="orange"
        />

        <StatCard
          label="Under review"
          value={reviewCount}
          icon={<Clock3 size={17} />}
          tone="gold"
        />

        <StatCard
          label="Resolved"
          value={resolvedCount}
          icon={<CheckCircle2 size={17} />}
          tone="green"
        />

        <StatCard
          label="Critical"
          value={criticalCount}
          icon={<ShieldAlert size={17} />}
          tone="dark"
        />
      </div>

      {/* MAIN WORKSPACE */}

      <div className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
        {/* TOOLBAR */}

        <div className="border-b border-subtle bg-hover p-4 md:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full max-w-xl">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search title, description or site..."
                className="
                  w-full
                  rounded-xl
                  border
                  border-app
                  bg-input
                  py-2.5
                  pl-10
                  pr-4
                  text-sm
                  text-primary
                  outline-none
                  transition
                  placeholder:text-muted
                  focus:border-teal-500
                  focus:ring-4
                  focus:ring-teal-500/10
                "
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              {/* STATUS */}

              <div className="relative">
                <SlidersHorizontal
                  size={14}
                  className="
                    pointer-events-none
                    absolute
                    left-3
                    top-1/2
                    -translate-y-1/2
                    text-muted
                  "
                />

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as
                        | ProtocolDeviationStatus
                        | "ALL"
                    )
                  }
                  className="
                    w-full
                    appearance-none
                    rounded-xl
                    border
                    border-app
                    bg-input
                    py-2.5
                    pl-9
                    pr-9
                    text-xs
                    font-bold
                    text-primary
                    outline-none
                    transition
                    focus:border-teal-500
                    sm:w-40
                    dark:bg-slate-900
                    dark:text-slate-100
                  "
                >
                  <option
                    value="ALL"
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    All statuses
                  </option>

                  <option
                    value="OPEN"
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    Open
                  </option>

                  <option
                    value="UNDER_REVIEW"
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    Under review
                  </option>

                  <option
                    value="RESOLVED"
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    Resolved
                  </option>

                  <option
                    value="CLOSED"
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    Closed
                  </option>
                </select>
              </div>

              {/* SEVERITY */}

              <select
                value={severityFilter}
                onChange={(event) =>
                  setSeverityFilter(
                    event.target.value as
                      | ProtocolDeviationSeverity
                      | "ALL"
                  )
                }
                className="
                  rounded-xl
                  border
                  border-app
                  bg-input
                  px-4
                  py-2.5
                  text-xs
                  font-bold
                  text-primary
                  outline-none
                  transition
                  focus:border-teal-500
                  sm:w-36
                  dark:bg-slate-900
                  dark:text-slate-100
                "
              >
                <option
                  value="ALL"
                  className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                >
                  All severity
                </option>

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
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-muted">
              <span className="font-bold text-secondary">
                {filteredDeviations.length}
              </span>

              {filteredDeviations.length === 1
                ? "deviation"
                : "deviations"}{" "}
              shown
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="
                  text-xs
                  font-bold
                  text-teal-600
                  transition
                  hover:text-teal-700
                  dark:text-teal-400
                  dark:hover:text-teal-300
                "
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* LOADING */}

        {isLoading && <LoadingState />}

        {/* ERROR */}

        {isError && <ErrorState />}

        {/* EMPTY */}

        {!isLoading &&
          !isError &&
          deviations.length === 0 && (
            <EmptyState trialId={trialId} />
          )}

        {/* FILTERED EMPTY */}

        {!isLoading &&
          !isError &&
          deviations.length > 0 &&
          filteredDeviations.length === 0 && (
            <FilteredEmptyState
              onClear={clearFilters}
            />
          )}

        {/* TABLE */}

        {!isLoading &&
          !isError &&
          filteredDeviations.length > 0 && (
            <DeviationTable
              deviations={filteredDeviations}
              trialId={trialId}
              navigate={navigate}
            />
          )}
      </div>
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone:
    | "orange"
    | "gold"
    | "green"
    | "dark";
}) {
  const styles = {
    orange:
      "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300",

    gold:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",

    green:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",

    dark:
      "bg-hover text-secondary",
  };

  return (
    <div className="rounded-2xl border border-app bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold text-secondary">
          {label}
        </span>

        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${styles[tone]}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-3 text-2xl font-black tracking-tight text-primary">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({
  trialId,
}: {
  trialId: string;
}) {
  return (
    <div className="flex min-h-105 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF1E8] text-teal-500 dark:bg-teal-950/40 dark:text-teal-300">
        <FileWarning size={28} />
      </div>

      <h3 className="mt-5 text-lg font-black text-primary">
        No protocol deviations yet
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-secondary">
        Deviations identified during trial
        execution will appear here for review,
        resolution and audit tracking.
      </p>

      <Link
        to={`/trials/${trialId}/deviations/create`}
        className="
          mt-6
          inline-flex
          items-center
          gap-2
          rounded-xl
          bg-[#171A1F]
          px-4
          py-3
          text-sm
          font-bold
          text-white
          transition
          hover:bg-[#30353D]
        "
      >
        <Plus size={16} />
        Create first deviation
      </Link>
    </div>
  );
}

/* =========================================================
   FILTERED EMPTY
========================================================= */

function FilteredEmptyState({
  onClear,
}: {
  onClear: () => void;
}) {
  return (
    <div className="flex min-h-75 flex-col items-center justify-center px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-hover text-muted">
        <Search size={20} />
      </div>

      <h3 className="mt-4 text-base font-black text-primary">
        No matching deviations
      </h3>

      <p className="mt-1 max-w-sm text-sm text-secondary">
        Try changing your search or filter
        criteria.
      </p>

      <button
        type="button"
        onClick={onClear}
        className="
          mt-4
          rounded-xl
          border
          border-app
          bg-card
          px-4
          py-2.5
          text-xs
          font-bold
          text-secondary
          transition
          hover:bg-hover
          hover:text-primary
        "
      >
        Clear filters
      </button>
    </div>
  );
}

/* =========================================================
   LOADING
========================================================= */

function LoadingState() {
  return (
    <div className="space-y-3 p-5">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="h-16 animate-pulse rounded-xl bg-hover"
        />
      ))}
    </div>
  );
}

/* =========================================================
   ERROR
========================================================= */

function ErrorState() {
  return (
    <div className="flex min-h-75 items-center justify-center p-6">
      <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-5 text-center dark:border-red-800 dark:bg-red-950/40">
        <AlertTriangle
          className="mx-auto text-red-500 dark:text-red-400"
          size={25}
        />

        <p className="mt-3 font-bold text-red-700 dark:text-red-300">
          Unable to load protocol deviations
        </p>

        <p className="mt-1 text-sm text-red-500 dark:text-red-400">
          Please refresh the page and try again.
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   TABLE
========================================================= */

function DeviationTable({
  deviations,
  trialId,
  navigate,
}: {
  deviations: ProtocolDeviation[];
  trialId: string;
  navigate: ReturnType<typeof useNavigate>;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-225">
        <thead>
          <tr className="border-b border-subtle bg-hover">
            <th className="px-5 py-3.5 text-left text-[10px] font-black uppercase tracking-wider text-muted">
              Deviation
            </th>

            <th className="px-5 py-3.5 text-left text-[10px] font-black uppercase tracking-wider text-muted">
              Site
            </th>

            <th className="px-5 py-3.5 text-left text-[10px] font-black uppercase tracking-wider text-muted">
              Severity
            </th>

            <th className="px-5 py-3.5 text-left text-[10px] font-black uppercase tracking-wider text-muted">
              Status
            </th>

            <th className="px-5 py-3.5 text-left text-[10px] font-black uppercase tracking-wider text-muted">
              Occurred
            </th>

            <th className="w-10 px-4 py-3.5" />
          </tr>
        </thead>

        <tbody>
          {deviations.map((deviation) => (
            <tr
              key={deviation.id}
              onClick={() =>
                navigate(
                  `/trials/${trialId}/deviations/${deviation.id}`
                )
              }
              className="
                group
                cursor-pointer
                border-b
                border-subtle
                transition
                hover:bg-hover
              "
            >
              <td className="px-5 py-4">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-hover text-secondary transition group-hover:bg-[#FFF1E8] group-hover:text-teal-600 dark:group-hover:bg-teal-950/40 dark:group-hover:text-teal-300">
                    <FileWarning size={16} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-bold text-primary">
                      {deviation.title}
                    </p>

                    <p className="mt-1 max-w-md truncate text-xs text-muted">
                      {deviation.description}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-5 py-4 text-sm font-medium text-secondary">
                {deviation.site?.name ?? "—"}
              </td>

              <td className="px-5 py-4">
                <SeverityBadge
                  severity={deviation.severity}
                />
              </td>

              <td className="px-5 py-4">
                <DeviationStatusBadge
                  status={deviation.status}
                />
              </td>

              <td className="px-5 py-4 text-sm text-secondary">
                {deviation.occurredAt
                  ? new Date(
                      deviation.occurredAt
                    ).toLocaleDateString()
                  : "—"}
              </td>

              <td className="px-4 py-4 text-right">
                <ChevronRight
                  size={17}
                  className="text-muted transition group-hover:translate-x-0.5 group-hover:text-teal-500"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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

function DeviationStatusBadge({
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

function formatStatus(
  status: ProtocolDeviationStatus
) {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
}