import {
  Activity,
  ArrowLeft,
  BarChart3,
  CalendarCheck2,
  ChevronRight,
  ClipboardCheck,
  Database,
  FileWarning,
  ShieldAlert,
  Users,
  UserRoundCog,
} from "lucide-react";

import { useEffect } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";



import { useTrial } from "../../hooks/useTrials";

export default function TrialDetails() {
  const { trialId } = useParams<{
    trialId: string;
  }>();

  const navigate = useNavigate();

  /*
   * Keep the currently opened trial in localStorage.
   *
   * This allows the Sidebar to know which trial workspace
   * should be displayed.
   */
  useEffect(() => {
    if (trialId) {
      localStorage.setItem(
        "activeTrialId",
        trialId
      );
    }
  }, [trialId]);

  const {
    data: trial,
    isLoading,
    isError,
  } = useTrial(trialId);

  /*
   * Loading state
   */
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-4 w-28 animate-pulse rounded bg-hover" />

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="h-4 w-32 animate-pulse rounded bg-hover" />
            <div className="h-9 w-72 animate-pulse rounded bg-hover" />
            <div className="h-4 w-24 animate-pulse rounded bg-hover" />
          </div>

          <div className="h-9 w-24 animate-pulse rounded-full bg-hover" />
        </div>

        <div className="h-40 animate-pulse rounded-xl border border-app bg-card shadow-sm" />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(
            (item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-xl border border-app bg-card shadow-sm"
              />
            )
          )}
        </div>
      </div>
    );
  }

  /*
   * Error state
   */
  if (isError || !trial) {
    return (
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={() => navigate("/trials")}
          className="
            mb-5
            flex
            items-center
            gap-2
            text-sm
            font-semibold
            text-cyan-700
            transition
            hover:text-cyan-800
            dark:text-cyan-300
            dark:hover:text-cyan-200
          "
        >
          <ArrowLeft size={16} />
          Back to Trials
        </button>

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
                rounded-lg
                bg-red-100
                p-2
                text-red-600
                dark:bg-red-900/50
                dark:text-red-300
              "
            >
              <ShieldAlert size={18} />
            </div>

            <div>
              <h2 className="font-semibold text-red-800 dark:text-red-200">
                Unable to load this trial
              </h2>

              <p className="mt-1 text-sm leading-5 text-red-600 dark:text-red-300">
                The trial could not be loaded. Please
                return to the trial list and try again.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const trialName =
    trial.name ||
    trial.title ||
    trial.trialCode ||
    trial.id;

  return (
    <div className="space-y-7">
      {/* =========================================================
          HEADER
      ========================================================== */}

      <section>
        <button
          type="button"
          onClick={() => navigate("/trials")}
          className="
            mb-5
            flex
            items-center
            gap-2
            text-sm
            font-semibold
            text-secondary
            transition
            hover:text-cyan-700
            dark:hover:text-cyan-300
          "
        >
          <ArrowLeft size={16} />
          Back to Trials
        </button>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="min-w-0">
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
                Trial Workspace
              </span>

              {trial.trialCode && (
                <span className="text-xs font-medium text-muted">
                  {trial.trialCode}
                </span>
              )}
            </div>

            <h1 className="truncate text-2xl font-bold tracking-tight text-primary md:text-3xl">
              {trialName}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-secondary">
              Manage sites, participants, monitoring,
              milestones and clinical trial operations
              from this workspace.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className="
                flex
                items-center
                gap-2
                rounded-full
                border
                border-cyan-200
                bg-cyan-50
                px-3.5
                py-2
                text-xs
                font-bold
                text-cyan-700
                dark:border-cyan-800
                dark:bg-cyan-950/40
                dark:text-cyan-300
              "
            >
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
              {trial.status}
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================
          TRIAL INFORMATION
      ========================================================== */}

      <section className="rounded-xl border border-app bg-card shadow-sm">
        <div className="border-b border-subtle px-5 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-hover text-secondary">
              <CalendarCheck2 size={17} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-primary">
                Trial Information
              </h2>

              <p className="mt-0.5 text-xs text-muted">
                Core information about this clinical trial
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 px-5 py-5 md:grid-cols-2 lg:grid-cols-4 md:px-6">
          <Info
            label="Trial ID"
            value={trial.id}
          />

          <Info
            label="Study"
            value={
              trial.study?.title ||
              trial.studyId ||
              "—"
            }
          />

          <Info
            label="Status"
            value={trial.status || "—"}
          />

          <Info
            label="Created"
            value={
              trial.createdAt
                ? new Date(
                    trial.createdAt
                  ).toLocaleDateString()
                : "—"
            }
          />
        </div>
      </section>

      {/* =========================================================
          WORKSPACE MODULES
      ========================================================== */}

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-bold text-primary">
              Trial Workspace
            </h2>

            <p className="mt-1 text-sm text-secondary">
              Access operational modules for this trial.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <WorkspaceCard
            icon={UserRoundCog}
            title="Trial Members"
            description="Manage coordinators and monitors assigned to this trial."
            onClick={() =>
              navigate(
                `/trials/${trial.id}/members`
              )
            }
          />

          <WorkspaceCard
            icon={Database}
            title="Sites"
            description="Manage clinical sites participating in this trial."
            onClick={() =>
              navigate(
                `/trials/${trial.id}/sites`
              )
            }
          />

          <WorkspaceCard
            icon={Users}
            title="Participants"
            description="Manage participant recruitment, consent and enrollment."
            onClick={() =>
              navigate(
                `/trials/${trial.id}/participants`
              )
            }
          />

          <WorkspaceCard
            icon={Activity}
            title="Milestones"
            description="Track important milestones and trial progress."
            onClick={() =>
              navigate(
                `/trials/${trial.id}/milestones`
              )
            }
          />

          <WorkspaceCard
            icon={ClipboardCheck}
            title="Monitoring"
            description="Review monitoring visits and site oversight activities."
            onClick={() =>
              navigate(
                `/trials/${trial.id}/monitoring`
              )
            }
          />

          <WorkspaceCard
            icon={FileWarning}
            title="Protocol Deviations"
            description="Record and monitor deviations from the approved protocol."
            onClick={() =>
              navigate(
                `/trials/${trial.id}/deviations`
              )
            }
          />

          <WorkspaceCard
            icon={BarChart3}
            title="Data Queries"
            description="Manage clinical data queries and their resolution."
            onClick={() =>
              navigate(
                `/trials/${trial.id}/data-queries`
              )
            }
          />

          <WorkspaceCard
            icon={ShieldAlert}
            title="Safety Events"
            description="Track safety events and their review status."
            onClick={() =>
              navigate(
                `/trials/${trial.id}/safety-events`
              )
            }
          />
        </div>
      </section>

      {/* =========================================================
          VISIT HIERARCHY NOTE
      ========================================================== */}

      <section
        className="
          rounded-xl
          border
          border-cyan-200
          bg-cyan-50/70
          p-4
          dark:border-cyan-800
          dark:bg-cyan-950/30
        "
      >
        <div className="flex items-start gap-3">
          <div
            className="
              mt-0.5
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-lg
              bg-cyan-100
              text-cyan-700
              dark:bg-cyan-900/50
              dark:text-cyan-300
            "
          >
            <Users size={16} />
          </div>

          <div>
            <p className="text-sm font-semibold text-primary">
              Participant visits
            </p>

            <p className="mt-1 text-xs leading-5 text-secondary">
              Visits are managed inside each participant's
              workspace. Open Participants, select a
              participant, and then open their Visits.
            </p>

            <button
              type="button"
              onClick={() =>
                navigate(
                  `/trials/${trial.id}/participants`
                )
              }
              className="
                mt-2
                flex
                items-center
                gap-1
                text-xs
                font-bold
                text-cyan-700
                transition
                hover:text-cyan-800
                dark:text-cyan-300
                dark:hover:text-cyan-200
              "
            >
              Open Participants
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* =============================================================
   INFO FIELD
============================================================= */

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
        {label}
      </p>

      <p
        className="mt-1.5 truncate text-sm font-semibold text-primary"
        title={value}
      >
        {value}
      </p>
    </div>
  );
}

/* =============================================================
   WORKSPACE CARD
============================================================= */

function WorkspaceCard({
  icon: Icon,
  title,
  description,
  onClick,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        group
        relative
        flex
        min-h-40
        w-full
        flex-col
        rounded-xl
        border
        border-app
        bg-card
        p-5
        text-left
        shadow-sm
        transition-all
        duration-200
        hover:-translate-y-0.5
        hover:border-cyan-300
        hover:shadow-md
        focus:outline-none
        focus:ring-2
        focus:ring-cyan-500/20
      "
    >
      {/* Icon + arrow */}
      <div className="flex items-center justify-between">
        <div
          className="
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            bg-hover
            text-secondary
            transition-colors
            duration-200
            group-hover:bg-cyan-50
            group-hover:text-cyan-700
            dark:group-hover:bg-cyan-950/40
            dark:group-hover:text-cyan-300
          "
        >
          <Icon size={19} strokeWidth={1.9} />
        </div>

        <div
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-lg
            text-muted
            transition-all
            duration-200
            group-hover:bg-cyan-50
            group-hover:text-cyan-600
            dark:group-hover:bg-cyan-950/40
            dark:group-hover:text-cyan-300
          "
        >
          <ChevronRight size={17} />
        </div>
      </div>

      {/* Content */}
      <div className="mt-5">
        <h3 className="text-sm font-bold text-primary">
          {title}
        </h3>

        <p className="mt-1.5 text-xs leading-5 text-secondary">
          {description}
        </p>
      </div>

      {/* Bottom action */}
      <div className="mt-auto pt-4">
        <span
          className="
            text-[11px]
            font-bold
            uppercase
            tracking-wider
            text-cyan-700
            opacity-0
            transition-opacity
            duration-200
            group-hover:opacity-100
            dark:text-cyan-300
          "
        >
          Open module
        </span>
      </div>
    </button>
  );
}