
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import BrandMark from "../components/common/BrandMark";

export default function Landing() {
  return (
    <div className="min-h-screen overflow-hidden bg-page text-primary">
      {/* Header */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-6 md:px-8">
        <BrandMark />

        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="
              rounded-xl
              px-4
              py-2.5
              text-sm
              font-bold
              text-secondary
              transition
              hover:text-primary
            "
          >
            Sign in
          </Link>

          <Link
            to="/register"
            className="
              rounded-xl
              bg-[#0B2239]
              px-4
              py-2.5
              text-sm
              font-bold
              text-white
              shadow-sm
              transition
              hover:bg-[#123A5A]
            "
          >
            Open workspace
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-12 md:px-8 md:pt-20 lg:grid-cols-2 lg:pb-28 lg:pt-24">
          <div>
            <div
              className="
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-cyan-200
                bg-cyan-50
                px-3
                py-1.5
                text-[10px]
                font-black
                uppercase
                tracking-[0.18em]
                text-cyan-800
                shadow-sm
                dark:border-cyan-800
                dark:bg-cyan-950/40
                dark:text-cyan-300
              "
            >
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-600 dark:bg-cyan-400" />

              Clinical operations platform
            </div>

            <h1
              className="
                mt-6
                max-w-3xl
                text-5xl
                font-black
                leading-[0.98]
                tracking-[-0.06em]
                text-primary
                sm:text-6xl
                lg:text-[68px]
              "
            >
              Make every trial action{" "}
              <span className="text-cyan-700 dark:text-cyan-400">
                traceable.
              </span>
            </h1>

            <p
              className="
                mt-7
                max-w-xl
                text-base
                leading-7
                text-secondary
                sm:text-lg
              "
            >
              ACTMS connects study governance with day-to-day clinical
              trial execution — from participant recruitment and visits to
              monitoring, safety events, and audit history.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="
                  group
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  bg-[#0B2239]
                  px-5
                  py-3.5
                  text-sm
                  font-extrabold
                  text-white
                  shadow-xl
                  shadow-[#0B2239]/15
                  transition
                  hover:bg-[#123A5A]
                "
              >
                Start workspace

                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/login"
                className="
                  rounded-xl
                  border
                  border-app
                  bg-card
                  px-5
                  py-3.5
                  text-sm
                  font-bold
                  text-primary
                  shadow-sm
                  transition
                  hover:bg-hover
                "
              >
                Sign in
              </Link>
            </div>

            <div className="mt-10 grid max-w-xl gap-4 sm:grid-cols-3">
              <Feature
                icon={<ShieldCheck size={16} />}
                title="Role-based"
                text="Controlled workspace access"
              />

              <Feature
                icon={<GitBranch size={16} />}
                title="Workflow-driven"
                text="Structured trial operations"
              />

              <Feature
                icon={<Activity size={16} />}
                title="Audit-ready"
                text="Traceable operational history"
              />
            </div>
          </div>

          {/* Product Preview */}
          <div className="relative">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyan-200/30 blur-3xl dark:bg-cyan-500/10" />

            <div className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-slate-300/30 blur-3xl dark:bg-slate-700/20" />

            {/* Intentionally dark product preview */}
            <div className="relative rounded-[28px] border border-slate-700 bg-[#0B2239] p-3 shadow-[0_30px_80px_-25px_rgba(11,34,57,0.55)]">
              <div className="rounded-[22px] border border-white/10 bg-[#102D46] p-5 sm:p-6">
                {/* Preview header */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10">
                        <Activity
                          size={16}
                          className="text-cyan-300"
                        />
                      </div>

                      <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">
                        Active trial
                      </p>
                    </div>

                    <h2 className="mt-3 text-2xl font-black tracking-tight text-white">
                      AYU-2026-014
                    </h2>

                    <p className="mt-1 text-xs text-slate-400">
                      Ayurveda clinical research workspace
                    </p>
                  </div>

                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[9px] font-bold text-emerald-300">
                    RECRUITING
                  </span>
                </div>

                {/* Stats */}
                <div className="mt-7 grid grid-cols-3 gap-3">
                  <PreviewStat
                    icon={<Users size={14} />}
                    label="Participants"
                    value="128"
                  />

                  <PreviewStat
                    icon={<GitBranch size={14} />}
                    label="Sites"
                    value="08"
                  />

                  <PreviewStat
                    icon={<Activity size={14} />}
                    label="Open risks"
                    value="06"
                  />
                </div>

                {/* Recruitment */}
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">
                        Recruitment progress
                      </p>

                      <p className="mt-1 text-[10px] text-slate-500">
                        Current participant enrollment
                      </p>
                    </div>

                    <span className="text-sm font-black text-cyan-300">
                      64%
                    </span>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-[64%] rounded-full bg-cyan-500" />
                  </div>
                </div>

                {/* Activity */}
                <div className="mt-4 grid gap-2">
                  <ActivityRow
                    title="Participant enrolled"
                    meta="Site ACTMS-04 · 12 min ago"
                  />

                  <ActivityRow
                    title="Monitoring visit completed"
                    meta="Site ACTMS-02 · 48 min ago"
                  />

                  <ActivityRow
                    title="Safety event updated"
                    meta="Trial workspace · 1 hr ago"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product capabilities */}
        <section
          className="
            border-y
            border-subtle
            bg-surface
          "
        >
          <div className="mx-auto max-w-7xl px-5 py-14 md:px-8">
            <div className="max-w-2xl">
              <p
                className="
                  text-[10px]
                  font-black
                  uppercase
                  tracking-[0.18em]
                  text-cyan-700
                  dark:text-cyan-400
                "
              >
                Built around the trial lifecycle
              </p>

              <h2
                className="
                  mt-3
                  text-3xl
                  font-black
                  tracking-[-0.04em]
                  text-primary
                "
              >
                One operational workspace for the complete trial.
              </h2>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <Capability
                title="Study governance"
                text="Manage study submission, review, approval and trial creation through a structured workflow."
              />

              <Capability
                title="Clinical execution"
                text="Coordinate sites, participants, visits, milestones and monitoring activities from the trial workspace."
              />

              <Capability
                title="Risk & oversight"
                text="Track protocol deviations, data queries, safety events and audit activity in one place."
              />
            </div>
          </div>
        </section>
      </main>

      <footer
        className="
          mx-auto
          flex
          max-w-7xl
          items-center
          justify-between
          px-5
          py-8
          text-xs
          text-muted
          md:px-8
        "
      >
        <span>ACTMS</span>

        <span>Clinical Trial Management System</span>
      </footer>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Feature                                                                    */
/* -------------------------------------------------------------------------- */

function Feature({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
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
          bg-cyan-50
          text-cyan-700
          dark:bg-cyan-950/40
          dark:text-cyan-300
        "
      >
        {icon}
      </div>

      <div>
        <p className="text-xs font-extrabold text-primary">
          {title}
        </p>

        <p className="mt-1 text-[11px] leading-4 text-secondary">
          {text}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Preview Stat                                                               */
/* -------------------------------------------------------------------------- */

function PreviewStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
      <div className="flex items-center gap-2 text-slate-500">
        {icon}

        <p className="text-[9px]">{label}</p>
      </div>

      <p className="mt-2 text-2xl font-black text-white">
        {value}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Activity Row                                                               */
/* -------------------------------------------------------------------------- */

function ActivityRow({
  title,
  meta,
}: {
  title: string;
  meta: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-3">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cyan-500/10">
        <CheckCircle2
          size={14}
          className="text-cyan-300"
        />
      </div>

      <div className="min-w-0">
        <p className="truncate text-xs font-bold text-slate-200">
          {title}
        </p>

        <p className="mt-0.5 truncate text-[10px] text-slate-500">
          {meta}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Capability                                                                 */
/* -------------------------------------------------------------------------- */

function Capability({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-app
        bg-card
        p-5
        shadow-sm
        transition
        hover:border-(--color-text-muted)]
      "
    >
      <div className="mb-4 h-1 w-10 rounded-full bg-cyan-600 dark:bg-cyan-400" />

      <h3 className="text-sm font-black text-primary">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-secondary">
        {text}
      </p>
    </div>
  );
}