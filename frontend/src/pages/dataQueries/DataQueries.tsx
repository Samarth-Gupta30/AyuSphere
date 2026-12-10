import {
  
  CheckCircle2,
  Clock3,
  Plus,
  Search,
  ShieldAlert,
  MessageSquare,
  ChevronRight,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMemo, useState } from "react";
import { useDataQueries } from "../../hooks/useDataQueries";

type StatusFilter = "ALL" | "OPEN" | "ANSWERED" | "RESOLVED";
type PriorityFilter = "ALL" | "LOW" | "NORMAL" | "HIGH" | "URGENT";

export default function DataQueries() {
  const { trialId } = useParams<{ trialId: string }>();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("ALL");

  const {
    data: dataQueries = [],
    isLoading,
    isError,
    error,
  } = useDataQueries(trialId);

  const filteredQueries = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return dataQueries.filter((query) => {
      const matchesSearch =
        !searchTerm ||
        query.question.toLowerCase().includes(searchTerm) ||
        query.site?.name?.toLowerCase().includes(searchTerm) ||
        query.participant?.participantCode
          ?.toLowerCase()
          .includes(searchTerm) ||
        query.raisedBy?.name?.toLowerCase().includes(searchTerm);

      const matchesStatus =
        statusFilter === "ALL" || query.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" || query.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [dataQueries, search, statusFilter, priorityFilter]);

  const stats = useMemo(() => {
    return {
      open: dataQueries.filter((query) => query.status === "OPEN").length,
      answered: dataQueries.filter((query) => query.status === "ANSWERED")
        .length,
      resolved: dataQueries.filter((query) => query.status === "RESOLVED")
        .length,
      urgent: dataQueries.filter((query) => query.priority === "URGENT")
        .length,
    };
  }, [dataQueries]);

  const getPriorityClass = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-900";
      case "HIGH":
        return "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-300 dark:border-orange-900";
      case "NORMAL":
        return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-900";
      case "LOW":
        return "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900";
      case "ANSWERED":
        return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-900";
      case "RESOLVED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-900";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (!trialId) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          No trial selected.
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-app bg-card p-8 text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-cyan-600" />
          <p className="text-sm text-secondary">Loading data queries...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          <p className="font-medium">Unable to load data queries</p>
          <p className="mt-1 text-sm opacity-80">
            {error instanceof Error
              ? error.message
              : "Something went wrong while loading the queries."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
            <MessageSquare size={15} />
            Clinical Data Management
          </div>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-primary">
            Data Queries
          </h1>

          <p className="mt-1 text-sm text-secondary">
            Review, respond to, and resolve clinical data queries.
          </p>
        </div>

        <Link
          to={`/trials/${trialId}/data-queries/create`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#123653] dark:bg-cyan-600 dark:hover:bg-cyan-500"
        >
          <Plus size={17} />
          Create Data Query
        </Link>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-app bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-secondary">
                Open
              </p>
              <p className="mt-2 text-2xl font-semibold text-primary">
                {stats.open}
              </p>
            </div>

            <div className="rounded-lg bg-amber-50 p-2.5 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400">
              <Clock3 size={19} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-app bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-secondary">
                Answered
              </p>
              <p className="mt-2 text-2xl font-semibold text-primary">
                {stats.answered}
              </p>
            </div>

            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400">
              <MessageSquare size={19} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-app bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-secondary">
                Resolved
              </p>
              <p className="mt-2 text-2xl font-semibold text-primary">
                {stats.resolved}
              </p>
            </div>

            <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
              <CheckCircle2 size={19} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-app bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-secondary">
                Urgent
              </p>
              <p className="mt-2 text-2xl font-semibold text-primary">
                {stats.urgent}
              </p>
            </div>

            <div className="rounded-lg bg-red-50 p-2.5 text-red-600 dark:bg-red-950/30 dark:text-red-400">
              <ShieldAlert size={19} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-app bg-card p-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search question, site, participant..."
              className="w-full rounded-lg border border-app bg-main py-2.5 pl-10 pr-3 text-sm text-primary outline-none transition placeholder:text-secondary focus:border-cyan-500"
            />
          </div>

  <select
  value={statusFilter}
  onChange={(event) =>
    setStatusFilter(event.target.value as StatusFilter)
  }
  className="rounded-lg border border-app bg-main px-3 py-2.5 text-sm text-primary outline-none focus:border-cyan-500 dark:bg-slate-900 dark:text-slate-100"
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
    value="ANSWERED"
    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
  >
    Answered
  </option>

  <option
    value="RESOLVED"
    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
  >
    Resolved
  </option>
</select>

 <select
  value={priorityFilter}
  onChange={(event) =>
    setPriorityFilter(event.target.value as PriorityFilter)
  }
  className="rounded-lg border border-app bg-main px-3 py-2.5 text-sm text-primary outline-none focus:border-cyan-500 dark:bg-slate-900 dark:text-slate-100"
>
  <option
    value="ALL"
    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
  >
    All priorities
  </option>

  <option
    value="LOW"
    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
  >
    Low
  </option>

  <option
    value="NORMAL"
    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
  >
    Normal
  </option>

  <option
    value="HIGH"
    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
  >
    High
  </option>

  <option
    value="URGENT"
    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
  >
    Urgent
  </option>
</select>       
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-app bg-card lg:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-app bg-main">
              <tr>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-secondary">
                  Query
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-secondary">
                  Site
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-secondary">
                  Participant
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-secondary">
                  Priority
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-secondary">
                  Status
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-secondary">
                  Created
                </th>
                <th className="px-5 py-3" />
              </tr>
            </thead>

            <tbody className="divide-y divide-(--border-app)">
              {filteredQueries.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm text-secondary"
                  >
                    No data queries match your filters.
                  </td>
                </tr>
              ) : (
                filteredQueries.map((query) => (
                  <tr
                    key={query.id}
                    onClick={() =>
                      navigate(
                        `/trials/${trialId}/data-queries/${query.id}`
                      )
                    }
                    className="cursor-pointer transition hover:bg-main"
                  >
                    <td className="max-w-90 px-5 py-4">
                      <p className="truncate text-sm font-medium text-primary">
                        {query.question}
                      </p>

                      <p className="mt-1 text-xs text-secondary">
                        Raised by {query.raisedBy?.name ?? "Unknown"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-primary">
                      {query.site?.name ?? "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-primary">
                      {query.participant?.participantCode ??
                        query.participant?.name ??
                        "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getPriorityClass(
                          query.priority
                        )}`}
                      >
                        {query.priority}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClass(
                          query.status
                        )}`}
                      >
                        {query.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-secondary">
                      {formatDate(query.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <ChevronRight
                        size={17}
                        className="ml-auto text-secondary"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 lg:hidden">
        {filteredQueries.length === 0 ? (
          <div className="rounded-xl border border-app bg-card p-10 text-center text-sm text-secondary">
            No data queries match your filters.
          </div>
        ) : (
          filteredQueries.map((query) => (
            <button
              key={query.id}
              type="button"
              onClick={() =>
                navigate(`/trials/${trialId}/data-queries/${query.id}`)
              }
              className="w-full rounded-xl border border-app bg-card p-4 text-left transition hover:bg-main"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-medium text-primary">
                    {query.question}
                  </p>

                  <p className="mt-2 text-xs text-secondary">
                    {query.site?.name ?? "No site"} ·{" "}
                    {query.participant?.participantCode ??
                      query.participant?.name ??
                      "No participant"}
                  </p>
                </div>

                <ChevronRight
                  size={17}
                  className="shrink-0 text-secondary"
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getPriorityClass(
                    query.priority
                  )}`}
                >
                  {query.priority}
                </span>

                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClass(
                    query.status
                  )}`}
                >
                  {query.status}
                </span>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}