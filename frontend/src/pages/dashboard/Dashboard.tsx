
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  Clock3,
  Database,
  FileWarning,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";

import StatCard from "../../components/dashboard/StatCard";
import RecruitmentCard from "../../components/dashboard/RecruitmentCard";
import StatusBadge from "../../components/common/StatusBadge";

import { useDashboard } from "../../hooks/useDashboard";
import { useRecruitment } from "../../hooks/useRecruitment";

export default function Dashboard() {
  /*
   * Current active trial.
   *
   * The selected trial is stored by the trial workspace flow.
   */
  const trialId =
    localStorage.getItem("activeTrialId") || "";

  const {
    data,
    isLoading,
    isError,
  } = useDashboard(trialId);

  const recruitmentQuery =
    useRecruitment(trialId);

  const recruitment = recruitmentQuery.data
    ? {
        target:
          recruitmentQuery.data.recruitmentTarget,
        enrolled:
          recruitmentQuery.data.enrolled,
        completed:
          recruitmentQuery.data.completed,
        withdrawn:
          recruitmentQuery.data.withdrawn,
        percentage:
          recruitmentQuery.data.progressPercentage,
      }
    : data?.recruitment;

  /* =========================================================
     NO ACTIVE TRIAL
  ========================================================== */

  if (!trialId) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-app bg-card p-8 text-center shadow-sm transition-colors">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
            <Database size={25} />
          </div>

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">
            Trial Workspace
          </p>

          <h2 className="mt-2 text-xl font-bold tracking-tight text-primary">
            No Active Trial Selected
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-secondary">
            Select a clinical trial from the Trials
            workspace to view operational metrics,
            recruitment progress and risk indicators.
          </p>

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-subtle pt-5 text-xs font-semibold text-muted">
            <span>Open a trial to continue</span>
            <ArrowRight size={14} />
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     LOADING
  ========================================================== */

  if (isLoading) {
    return (
      <div className="space-y-7">
        {/* Header skeleton */}
        <div className="overflow-hidden rounded-2xl border border-app bg-[#0B2239] p-7">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-40 rounded bg-white/10" />
            <div className="h-9 w-2/3 rounded bg-white/10" />
            <div className="h-4 w-1/2 rounded bg-white/10" />
          </div>
        </div>

        {/* KPI skeletons */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="
                h-32
                animate-pulse
                rounded-xl
                border
                border-app
                bg-card
              "
            />
          ))}
        </div>

        {/* Main skeleton */}
        <div className="grid gap-6 xl:grid-cols-3">
          <div className="h-72 animate-pulse rounded-xl border border-app bg-card xl:col-span-2" />
          <div className="h-72 animate-pulse rounded-xl border border-app bg-card" />
        </div>
      </div>
    );
  }

  /* =========================================================
     ERROR
  ========================================================== */

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-800 dark:bg-red-950/40">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300">
            <AlertTriangle size={18} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-red-800 dark:text-red-200">
              Unable to load clinical dashboard
            </h3>

            <p className="mt-1 text-sm leading-5 text-red-600 dark:text-red-300">
              Please verify your trial access and try
              again. If the issue continues, check that
              the backend services are available.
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

      <section className="relative overflow-hidden rounded-2xl bg-[#0B2239] p-6 text-white shadow-sm md:p-7">
        {/* Decorative elements */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-56 w-56 rounded-full bg-teal-400/5 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                <Sparkles size={12} />
                Active Clinical Trial
              </span>

              <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] font-medium text-slate-300">
                {data.trial.trialCode}
              </span>
            </div>

            <h1 className="mt-4 max-w-3xl text-2xl font-bold tracking-tight text-white md:text-3xl">
              {data.trial.title}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Operational overview of recruitment,
              visits, milestones, monitoring and clinical
              trial risk indicators.
            </p>
          </div>

          <div className="shrink-0 self-start rounded-xl border border-white/10 bg-white/5 p-2 lg:self-center">
            <StatusBadge status={data.trial.status} />
          </div>
        </div>
      </section>

      {/* =====================================================
          KPI CARDS
      ====================================================== */}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">
              Trial Overview
            </p>

            <h2 className="mt-1 text-base font-bold text-primary">
              Operational Metrics
            </h2>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Participants"
            value={data.overview.participants}
            icon={Users}
            description="Total active subjects enrolled"
            accent="teal"
          />

          <StatCard
            title="Active Sites"
            value={data.overview.sites}
            icon={Building2}
            description="Investigational sites"
            accent="navy"
          />

          <StatCard
            title="Scheduled Visits"
            value={data.overview.visits}
            icon={CalendarCheck}
            description={`${data.visits.overdue} overdue visits require action`}
            accent="green"
          />

          <StatCard
            title="Trial Milestones"
            value={data.overview.milestones}
            icon={Activity}
            description={`${data.milestones.overdue} key targets overdue`}
            accent="amber"
          />
        </div>
      </section>

      {/* =====================================================
          RECRUITMENT + RISK
      ====================================================== */}

      <section className="grid gap-6 xl:grid-cols-3">
        {/* Recruitment */}
        <div className="min-w-0 xl:col-span-2">
          <div className="relative overflow-hidden rounded-xl border border-app bg-card shadow-sm transition-colors">
            <div className="border-b border-subtle px-5 py-4 md:px-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">
                    Recruitment
                  </p>

                  <h2 className="mt-1 text-base font-bold text-primary">
                    Participant Recruitment
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    recruitmentQuery.refetch()
                  }
                  disabled={
                    recruitmentQuery.isFetching
                  }
                  className="
                    inline-flex
                    items-center
                    gap-1.5
                    rounded-lg
                    border
                    border-app
                    bg-card
                    px-3
                    py-2
                    text-xs
                    font-semibold
                    text-secondary
                    transition
                    hover:bg-hover
                    hover:text-primary
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                  title="Refresh recruitment metrics"
                >
                  <RefreshCw
                    size={13}
                    className={
                      recruitmentQuery.isFetching
                        ? "animate-spin text-cyan-700 dark:text-cyan-300"
                        : ""
                    }
                  />

                  <span className="hidden sm:inline">
                    Refresh
                  </span>
                </button>
              </div>
            </div>

            <div className="p-1">
              {recruitment && (
                <RecruitmentCard
                  {...recruitment}
                />
              )}
            </div>
          </div>
        </div>

        {/* Risk */}
        <div className="flex flex-col rounded-xl border border-app bg-card shadow-sm transition-colors">
          <div className="border-b border-subtle px-5 py-4 md:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300">
                <AlertTriangle size={17} />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">
                  Attention
                </p>

                <h2 className="mt-0.5 text-base font-bold text-primary">
                  Trial Risk Alerts
                </h2>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-2.5 p-5 md:p-6">
            <AlertRow
              icon={Clock3}
              label="Overdue Visits"
              value={data.visits.overdue}
              danger={data.visits.overdue > 0}
            />

            <AlertRow
              icon={FileWarning}
              label="Open Protocol Deviations"
              value={
                data.protocolDeviations.open
              }
              danger={
                data.protocolDeviations.open > 0
              }
            />

            <AlertRow
              icon={Database}
              label="Open Data Queries"
              value={data.dataQueries.open}
              danger={
                data.dataQueries.open > 0
              }
            />

            <AlertRow
              icon={ShieldAlert}
              label="Unresolved Safety Events"
              value={data.safetyEvents.open}
              danger={
                data.safetyEvents.open > 0
              }
            />
          </div>

          <div className="flex items-center justify-between border-t border-subtle px-5 py-3.5 text-[11px] font-medium text-muted md:px-6">
            <span>Automated risk indicators</span>

            <TrendingUp
              size={14}
              className="text-cyan-700 dark:text-cyan-300"
            />
          </div>
        </div>
      </section>

      {/* =====================================================
          OPERATIONAL METRICS
      ====================================================== */}

      <section>
        <div className="mb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">
            Operations
          </p>

          <h2 className="mt-1 text-base font-bold text-primary">
            Clinical Activity
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MiniMetric
            title="Monitoring Visits"
            value={data.overview.monitoringVisits}
            icon={ClipboardCheck}
          />

          <MiniMetric
            title="Protocol Deviations"
            value={
              data.overview.protocolDeviations
            }
            icon={FileWarning}
          />

          <MiniMetric
            title="Data Queries"
            value={data.overview.dataQueries}
            icon={Database}
          />

          <MiniMetric
            title="Safety Events"
            value={data.overview.safetyEvents}
            icon={ShieldAlert}
          />
        </div>
      </section>

      {/* =====================================================
          SITE PERFORMANCE
      ====================================================== */}

      <section className="overflow-hidden rounded-xl border border-app bg-card shadow-sm transition-colors">
        <div className="flex flex-col justify-between gap-3 border-b border-subtle bg-hover p-5 md:flex-row md:items-center md:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">
              Operational Intelligence
            </p>

            <h2 className="mt-1 text-base font-bold text-primary">
              Site Performance
            </h2>

            <p className="mt-1 text-xs text-secondary">
              Operational activity across active
              investigational sites.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-app bg-card px-3 py-1.5 text-xs font-semibold text-secondary">
            <Building2
              size={13}
              className="text-cyan-700 dark:text-cyan-300"
            />

            <span>
              {data.sites.length} Active Sites
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-225 text-left">
            <thead>
              <tr className="border-b border-subtle bg-hover text-[10px] font-bold uppercase tracking-wider text-muted">
                <th className="px-6 py-3.5">
                  Site
                </th>

                <th className="px-6 py-3.5">
                  Status
                </th>

                <th className="px-6 py-3.5">
                  Participants
                </th>

                <th className="px-6 py-3.5">
                  Monitoring
                </th>

                <th className="px-6 py-3.5">
                  Deviations
                </th>

                <th className="px-6 py-3.5">
                  Queries
                </th>

                <th className="px-6 py-3.5">
                  Safety
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-(--color-border-subtle)">
              {data.sites.map((site) => (
                <tr
                  key={site.siteId}
                  className="transition-colors hover:bg-hover"
                >
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-primary">
                      {site.name}
                    </p>

                    <p className="mt-0.5 text-xs text-muted">
                      {site.city}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge
                      status={site.status}
                    />
                  </td>

                  <td className="px-6 py-4">
                    <MetricValue
                      value={site.participants}
                    />
                  </td>

                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-secondary">
                      {site.monitoringVisits}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={
                        site.protocolDeviations > 0
                          ? "text-sm font-bold text-amber-700 dark:text-amber-300"
                          : "text-sm font-medium text-secondary"
                      }
                    >
                      {site.protocolDeviations}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={
                        site.dataQueries > 0
                          ? "text-sm font-bold text-amber-700 dark:text-amber-300"
                          : "text-sm font-medium text-secondary"
                      }
                    >
                      {site.dataQueries}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={
                        site.safetyEvents > 0
                          ? "text-sm font-bold text-red-600 dark:text-red-300"
                          : "text-sm font-medium text-secondary"
                      }
                    >
                      {site.safetyEvents}
                    </span>
                  </td>
                </tr>
              ))}

              {data.sites.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center"
                  >
                    <Building2
                      size={22}
                      className="mx-auto text-muted"
                    />

                    <p className="mt-3 text-sm font-semibold text-secondary">
                      No sites available
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      Site performance will appear here
                      once sites are added to the trial.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* =====================================================
          FOOTER
      ====================================================== */}

      <div className="flex flex-col gap-2 border-t border-app px-1 pt-4 text-[11px] font-medium text-muted sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          AIIA Clinical Trial Management System
        </span>

        <span>
          Last refreshed:{" "}
          {new Date(
            data.generatedAt
          ).toLocaleString()}
        </span>
      </div>
    </div>
  );
}

/* =============================================================
   ALERT ROW
============================================================= */

function AlertRow({
  icon: Icon,
  label,
  value,
  danger,
}: {
  icon: typeof AlertTriangle;
  label: string;
  value: number;
  danger: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between rounded-xl border p-3 transition ${
        danger
          ? "border-red-200 bg-red-50/60 dark:border-red-900/60 dark:bg-red-950/30"
          : "border-subtle bg-hover"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            danger
              ? "bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300"
              : "bg-card text-secondary"
          }`}
        >
          <Icon size={15} />
        </div>

        <span
          className={`truncate text-xs font-semibold ${
            danger
              ? "text-red-800 dark:text-red-200"
              : "text-secondary"
          }`}
        >
          {label}
        </span>
      </div>

      <span
        className={`ml-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${
          danger
            ? "bg-red-600 text-white dark:bg-red-500"
            : "bg-hover text-secondary"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

/* =============================================================
   MINI METRIC
============================================================= */

function MiniMetric({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: typeof Activity;
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-app bg-card p-5 shadow-sm transition hover:border-(--color-text-muted) hover:shadow-md">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
        <Icon size={20} />
      </div>

      <div className="min-w-0">
        <p className="truncate text-[10px] font-bold uppercase tracking-wider text-muted">
          {title}
        </p>

        <p className="mt-0.5 text-2xl font-bold tracking-tight text-primary">
          {value}
        </p>
      </div>
    </div>
  );
}

/* =============================================================
   TABLE METRIC
============================================================= */

function MetricValue({
  value,
}: {
  value: number;
}) {
  return (
    <span className="text-sm font-bold text-primary">
      {value}
    </span>
  );
}
