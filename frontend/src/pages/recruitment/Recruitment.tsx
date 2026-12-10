import {
  AlertCircle,
  CheckCircle2,
  CircleUserRound,
  ClipboardCheck,
  Clock3,
  Target,
  TrendingUp,
  UserCheck,
  UserMinus,
  Users,
} from "lucide-react";

import { useRecruitment } from "../../hooks/useRecruitment";

export default function Recruitment() {
  const trialId = localStorage.getItem("activeTrialId") ?? undefined;

  const {
    data: recruitment,
    isLoading,
    isError,
    error,
  } = useRecruitment(trialId);

  if (!trialId) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-900/50 dark:bg-amber-950/30">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 text-amber-600 dark:text-amber-400" />

            <div>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                No trial selected
              </h2>

              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Please select a trial before viewing recruitment data.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>

        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      </div>
    );
  }

  if (isError || !recruitment) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/30">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 text-red-600 dark:text-red-400" />

            <div>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                Unable to load recruitment data
              </h2>

              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong while fetching recruitment data."}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const progress = Math.min(
    Math.max(recruitment.progressPercentage, 0),
    100
  );

  const stats = [
    {
      label: "Recruitment Target",
      value: recruitment.recruitmentTarget,
      icon: Target,
      description: "Planned participants",
    },
    {
      label: "Screened",
      value: recruitment.screened,
      icon: ClipboardCheck,
      description: "Participants screened",
    },
    {
      label: "Eligible",
      value: recruitment.eligible,
      icon: UserCheck,
      description: "Eligible participants",
    },
    {
      label: "Enrolled",
      value: recruitment.enrolled,
      icon: Users,
      description: "Currently enrolled",
    },
    {
      label: "Screen Failed",
      value: recruitment.screenFailed,
      icon: UserMinus,
      description: "Failed screening",
    },
    {
      label: "Withdrawn",
      value: recruitment.withdrawn,
      icon: CircleUserRound,
      description: "Withdrawn participants",
    },
    {
      label: "Completed",
      value: recruitment.completed,
      icon: CheckCircle2,
      description: "Completed participation",
    },
    {
      label: "Remaining",
      value: recruitment.remaining,
      icon: Clock3,
      description: "Participants still needed",
    },
  ];

  const funnel = [
    {
      label: "Screened",
      value: recruitment.screened,
      icon: ClipboardCheck,
    },
    {
      label: "Eligible",
      value: recruitment.eligible,
      icon: UserCheck,
    },
    {
      label: "Enrolled",
      value: recruitment.enrolled,
      icon: Users,
    },
    {
      label: "Completed",
      value: recruitment.completed,
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-6 bg-[#F5F8FB] p-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <span>Clinical Trial</span>
            <span>/</span>
            <span>Recruitment</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Recruitment Summary
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor participant screening, enrollment and recruitment progress.
          </p>
        </div>

        {/* Trial Badge */}
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
            <TrendingUp className="h-4 w-4 text-slate-600 dark:text-slate-300" />
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Trial
            </p>

            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {recruitment.trialCode}
            </p>
          </div>
        </div>
      </div>

      {/* Progress */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Overall Recruitment Progress
            </p>

            <div className="mt-2 flex items-end gap-2">
              <span className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {progress.toFixed(1)}%
              </span>

              <span className="mb-1 text-sm text-slate-500 dark:text-slate-400">
                of recruitment target
              </span>
            </div>
          </div>

          <div className="min-w-64 lg:w-96">
            <div className="mb-2 flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                {recruitment.enrolled} enrolled
              </span>

              <span className="text-slate-500 dark:text-slate-400">
                {recruitment.recruitmentTarget} target
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {recruitment.remaining} participant
              {recruitment.remaining === 1 ? "" : "s"} remaining to reach the
              target
            </p>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Recruitment Metrics
          </h2>

          <p className="text-sm text-slate-500 dark:text-slate-400">
            Current participant recruitment status for this trial.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:shadow-none dark:hover:border-slate-700 dark:hover:bg-slate-900/80"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {stat.label}
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
                      {stat.value}
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                    <Icon className="h-5 w-5 text-slate-600 dark:text-slate-300" />
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recruitment Funnel */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Recruitment Funnel
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Participant progression through the recruitment lifecycle.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {funnel.map((stage, index) => {
            const Icon = stage.icon;

            return (
              <div key={stage.label} className="relative">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-slate-900 dark:shadow-none">
                      <Icon className="h-5 w-5 text-slate-600 dark:text-slate-300" />
                    </div>

                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                      0{index + 1}
                    </span>
                  </div>

                  <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                    {stage.label}
                  </p>

                  <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-slate-100">
                    {stage.value}
                  </p>
                </div>

                {index < funnel.length - 1 && (
                  <div className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-xs text-slate-400 md:flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500">
                    →
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
