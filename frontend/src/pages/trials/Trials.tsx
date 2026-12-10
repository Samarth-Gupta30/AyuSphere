import {
  ArrowRight,
  Beaker,
  Database,
  Users,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useTrials } from "../../hooks/useTrials";

export default function Trials() {
  const navigate = useNavigate();

  const {
    data: trials,
    isLoading,
    isError,
    error,
  } = useTrials();

  /*
   * When a trial is opened, store it as the active trial.
   *
   * Sidebar uses this value when the user is on pages
   * where trialId is not directly present in the URL.
   */
  const handleOpenTrial = (trialId: string) => {
    localStorage.setItem(
      "activeTrialId",
      trialId
    );

    navigate(`/trials/${trialId}`);
  };

  /* =========================================================
     LOADING
  ========================================================== */

  if (isLoading) {
    return (
      <div className="space-y-7">
        <div>
          <div className="h-8 w-32 animate-pulse rounded-lg bg-hover" />
          <div className="mt-3 h-4 w-72 animate-pulse rounded bg-hover" />
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="
                h-64
                animate-pulse
                rounded-xl
                border
                border-app
                bg-card
                shadow-sm
              "
            />
          ))}
        </div>
      </div>
    );
  }

  /* =========================================================
     ERROR
  ========================================================== */

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl">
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
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-lg
                bg-red-100
                text-red-600
                dark:bg-red-900/50
                dark:text-red-300
              "
            >
              <Database size={17} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-red-800 dark:text-red-200">
                Failed to load trials
              </h2>

              <p className="mt-1 text-sm leading-5 text-red-600 dark:text-red-300">
                {error instanceof Error
                  ? error.message
                  : "Unable to retrieve clinical trials."}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* =====================================================
          PAGE HEADER
      ====================================================== */}

      <section>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span
                className="
                  rounded-md
                  bg-cyan-50
                  px-2
                  py-1
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-wider
                  text-cyan-700
                  dark:bg-cyan-950/40
                  dark:text-cyan-300
                "
              >
                Clinical Research
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">
              Trials
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-secondary">
              Manage clinical trials and access their
              operational workspaces.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-muted">
            <Beaker size={15} />
            {trials?.length ?? 0}{" "}
            {trials?.length === 1
              ? "Trial"
              : "Trials"}
          </div>
        </div>
      </section>

      {/* =====================================================
          EMPTY STATE
      ====================================================== */}

      {!trials || trials.length === 0 ? (
        <div className="rounded-xl border border-app bg-card p-10 shadow-sm md:p-14">
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-hover text-secondary">
              <Beaker size={25} />
            </div>

            <h2 className="mt-5 text-lg font-bold text-primary">
              No trials available
            </h2>

            <p className="mt-2 text-sm leading-6 text-secondary">
              Approved studies will automatically create
              clinical trials. Once a trial is available,
              you can access its complete workspace here.
            </p>

            <button
              type="button"
              onClick={() => navigate("/studies")}
              className="
                mt-6
                inline-flex
                items-center
                gap-2
                rounded-xl
                bg-[#0F2A43]
                px-5
                py-2.5
                text-sm
                font-semibold
                text-white
                transition
                hover:bg-[#123653]
              "
            >
              Go to Studies
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      ) : (
        /* =====================================================
           TRIAL GRID
        ====================================================== */

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {trials.map((trial) => {
            const trialName =
              trial.name ||
              trial.title ||
              trial.trialCode ||
              trial.id;

            return (
              <article
                key={trial.id}
                className="
                  group
                  flex
                  min-h-72.5
                  flex-col
                  rounded-xl
                  border
                  border-app
                  bg-card
                  p-5
                  shadow-sm
                  transition-all
                  duration-200
                  hover:-translate-y-0.5
                  hover:border-cyan-300
                  hover:shadow-md
                "
              >
                {/* Top section */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className="
                        flex
                        h-10
                        w-10
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        bg-hover
                        text-secondary
                        transition-colors
                        group-hover:bg-cyan-50
                        group-hover:text-cyan-700
                        dark:group-hover:bg-cyan-950/40
                        dark:group-hover:text-cyan-300
                      "
                    >
                      <Beaker
                        size={19}
                        strokeWidth={1.9}
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                        Clinical Trial
                      </p>

                      <h2
                        className="mt-1 truncate text-base font-bold text-primary"
                        title={trialName}
                      >
                        {trialName}
                      </h2>
                    </div>
                  </div>

                  <span
                    className="
                      shrink-0
                      rounded-full
                      border
                      border-cyan-200
                      bg-cyan-50
                      px-2.5
                      py-1
                      text-[10px]
                      font-bold
                      uppercase
                      tracking-wide
                      text-cyan-700
                      dark:border-cyan-800
                      dark:bg-cyan-950/40
                      dark:text-cyan-300
                    "
                  >
                    {trial.status}
                  </span>
                </div>

                {/* Trial metadata */}
                <div className="mt-5 space-y-2.5">
                  {trial.trialCode && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-muted">
                        Trial Code
                      </span>

                      <span className="truncate text-xs font-semibold text-primary">
                        {trial.trialCode}
                      </span>
                    </div>
                  )}

                  {trial.study?.title && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-muted">
                        Study
                      </span>

                      <span
                        className="max-w-[65%] truncate text-right text-xs font-semibold text-primary"
                        title={trial.study.title}
                      >
                        {trial.study.title}
                      </span>
                    </div>
                  )}
                </div>

                {/* Metrics */}
                <div className="mt-5 grid grid-cols-3 gap-2">
                  <Metric
                    icon={Users}
                    value={
                      trial._count?.members ?? 0
                    }
                    label="Members"
                  />

                  <Metric
                    icon={Database}
                    value={
                      trial._count?.sites ?? 0
                    }
                    label="Sites"
                  />

                  <Metric
                    icon={Users}
                    value={
                      trial._count?.participants ?? 0
                    }
                    label="Participants"
                  />
                </div>

                {/* Action */}
                <div className="mt-auto pt-5">
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenTrial(trial.id)
                    }
                    className="
                      flex
                      w-full
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      border
                      border-cyan-600
                      px-4
                      py-2.5
                      text-xs
                      font-bold
                      text-cyan-700
                      transition-all
                      duration-200
                      hover:bg-cyan-50
                      group-hover:border-cyan-500
                      dark:border-cyan-500
                      dark:text-cyan-300
                      dark:hover:bg-cyan-950/40
                    "
                  >
                    Open Trial Workspace

                    <ArrowRight
                      size={14}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =============================================================
   METRIC
============================================================= */

function Metric({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ElementType;
  value: number;
  label: string;
}) {
  return (
    <div className="rounded-xl bg-hover px-2.5 py-3 text-center">
      <div className="mx-auto flex h-6 w-6 items-center justify-center rounded-md border border-app bg-card text-secondary shadow-sm">
        <Icon size={13} />
      </div>

      <p className="mt-1.5 text-base font-bold text-primary">
        {value}
      </p>

      <p className="text-[10px] font-medium text-secondary">
        {label}
      </p>
    </div>
  );
}