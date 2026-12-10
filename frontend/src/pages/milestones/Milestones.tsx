import { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Plus,
  Search,
  Target,
  XCircle,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { useMilestones } from "../../hooks/useMilestones";

export default function Milestones() {
  const { trialId } = useParams<{ trialId: string }>();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const {
    data: milestones = [],
    isLoading,
    isError,
  } = useMilestones(trialId);

  const filteredMilestones = useMemo(() => {
    const query = search.trim().toLowerCase();

    return milestones.filter((milestone) => {
      const matchesSearch =
        !query ||
        milestone.name
          .toLowerCase()
          .includes(query) ||
        milestone.type
          .toLowerCase()
          .includes(query) ||
        (milestone.description ?? "")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        milestone.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [milestones, search, statusFilter]);

  const stats = {
    total: milestones.length,

    planned: milestones.filter(
      (m) => m.status === "PLANNED"
    ).length,

    inProgress: milestones.filter(
      (m) => m.status === "IN_PROGRESS"
    ).length,

    completed: milestones.filter(
      (m) => m.status === "COMPLETED"
    ).length,

    cancelled: milestones.filter(
      (m) => m.status === "CANCELLED"
    ).length,
  };

  if (!trialId) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
        Trial ID is missing.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-hover" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="
                h-28
                animate-pulse
                rounded-2xl
                border
                border-app
                bg-card
                shadow-sm
              "
            />
          ))}
        </div>

        <div className="h-64 animate-pulse rounded-2xl border border-app bg-card shadow-sm" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-800 dark:bg-red-950/40">
        <p className="font-semibold text-red-800 dark:text-red-300">
          Failed to load milestones
        </p>

        <p className="mt-1 text-sm text-red-600 dark:text-red-400">
          Please try again.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300">
            <Target size={15} />
            Trial Operations
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">
            Milestones
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm text-secondary">
            Track important trial milestones, ownership, timelines,
            and completion progress.
          </p>
        </div>

        <Link
          to={`/trials/${trialId}/milestones/create`}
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
          <Plus size={17} />
          Create Milestone
        </Link>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Milestones"
          value={stats.total}
          icon={<Target size={19} />}
          accent="cyan"
        />

        <StatCard
          label="Planned"
          value={stats.planned}
          icon={<Clock3 size={19} />}
          accent="amber"
        />

        <StatCard
          label="In Progress"
          value={stats.inProgress}
          icon={<CalendarDays size={19} />}
          accent="blue"
        />

        <StatCard
          label="Completed"
          value={stats.completed}
          icon={<CheckCircle2 size={19} />}
          accent="green"
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-app bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search milestones..."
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
                focus:border-cyan-500
                focus:ring-2
                focus:ring-cyan-100
                dark:focus:ring-cyan-950
              "
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="
              rounded-xl
              border
              border-app
              bg-input
              px-4
              py-2.5
              text-sm
              text-secondary
              outline-none
              transition
              focus:border-cyan-500
              focus:ring-2
              focus:ring-cyan-100
              dark:focus:ring-cyan-950
            "
          >
            <option value="ALL">All Statuses</option>
            <option value="PLANNED">Planned</option>
            <option value="IN_PROGRESS">
              In Progress
            </option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {filteredMilestones.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-app bg-card px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-hover text-secondary">
            <Target size={22} />
          </div>

          <h2 className="mt-4 text-base font-semibold text-primary">
            {milestones.length === 0
              ? "No milestones yet"
              : "No matching milestones"}
          </h2>

          <p className="mx-auto mt-1 max-w-md text-sm text-secondary">
            {milestones.length === 0
              ? "Create the first milestone to start tracking this trial's progress."
              : "Try changing your search or status filter."}
          </p>

          {milestones.length === 0 && (
            <Link
              to={`/trials/${trialId}/milestones/create`}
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
                hover:bg-[#123653]
              "
            >
              <Plus size={17} />
              Create Milestone
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMilestones.map((milestone) => (
            <Link
              key={milestone.id}
              to={`/trials/${trialId}/milestones/${milestone.id}`}
              className="
                group
                block
                rounded-2xl
                border
                border-app
                bg-card
                p-5
                shadow-sm
                transition
                hover:-translate-y-0.5
                hover:bg-hover
                hover:shadow-md
              "
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-primary transition group-hover:text-cyan-700 dark:group-hover:text-cyan-300">
                      {milestone.name}
                    </h2>

                    <StatusBadge status={milestone.status} />
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-secondary">
                    {milestone.description ||
                      "No description provided."}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-secondary">
                    <span className="font-medium">
                      Type:{" "}
                      <span className="text-primary">
                        {milestone.type.replaceAll(
                          "_",
                          " "
                        )}
                      </span>
                    </span>

                    <span className="font-medium">
                      Source:{" "}
                      <span className="text-primary">
                        {milestone.source}
                      </span>
                    </span>

                    {milestone.plannedDate && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={14} />

                        {formatDate(
                          milestone.plannedDate
                        )}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 lg:border-l lg:border-(--color-border-subtle) lg:pl-6">
                  <div className="text-left lg:text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      Responsible
                    </p>

                    <p className="mt-1 text-sm font-medium text-primary">
                      {milestone.responsible?.name ??
                        "Unassigned"}
                    </p>
                  </div>

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-hover text-muted transition group-hover:bg-cyan-50 group-hover:text-cyan-600 dark:group-hover:bg-cyan-950/40 dark:group-hover:text-cyan-300">
                    →
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          Showing {filteredMilestones.length} of{" "}
          {milestones.length} milestones
        </span>

        {stats.cancelled > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <XCircle size={13} />
            {stats.cancelled} cancelled
          </span>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent: "cyan" | "amber" | "blue" | "green";
}) {
  const styles = {
    cyan:
      "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300",

    amber:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",

    blue:
      "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",

    green:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  };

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
            ${styles[accent]}
          `}
        >
          {icon}
        </div>

        <span className="text-2xl font-bold text-primary">
          {value}
        </span>
      </div>

      <p className="mt-4 text-sm font-medium text-secondary">
        {label}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PLANNED:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300",

    IN_PROGRESS:
      "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300",

    COMPLETED:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",

    CANCELLED:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300",
  };

  return (
    <span
      className={`
        rounded-full
        border
        px-2.5
        py-1
        text-[11px]
        font-semibold
        ${
          styles[status] ??
          "border-app bg-hover text-secondary"
        }
      `}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

function formatDate(date?: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}