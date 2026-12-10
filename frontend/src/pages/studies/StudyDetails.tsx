import {
  ArrowLeft,
  CalendarDays,
  CheckCircle,
  ExternalLink,
  FileText,
  RotateCcw,
  Send,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";

import { useNavigate, useParams } from "react-router-dom";

import {
  useApproveStudy,
  useRejectStudy,
  useResubmitStudy,
  useStudies,
  useSubmitStudy,
} from "../../hooks/useStudies";

import { useAuth } from "../../context/useAuth";
import StatusBadge from "../../components/common/StatusBadge";

export default function StudyDetails() {
  const { studyId } = useParams<{
    studyId: string;
  }>();

  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    data: studies = [],
    isLoading,
  } = useStudies();

  const submitMutation = useSubmitStudy();
  const approveMutation = useApproveStudy();
  const rejectMutation = useRejectStudy();
  const resubmitMutation = useResubmitStudy();

  const study = studies.find(
    (item) => item.id === studyId
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-4 w-28 animate-pulse rounded bg-hover" />

        <div className="rounded-2xl border border-app bg-card p-7 shadow-sm">
          <div className="animate-pulse space-y-4">
            <div className="h-4 w-32 rounded bg-hover" />
            <div className="h-9 w-3/4 rounded bg-hover" />
            <div className="h-4 w-56 rounded bg-hover" />
          </div>
        </div>

        <div className="h-72 animate-pulse rounded-2xl border border-app bg-card" />
      </div>
    );
  }

  if (!study) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => navigate("/studies")}
          className="
            inline-flex
            items-center
            gap-2
            text-xs
            font-bold
            uppercase
            tracking-wide
            text-cyan-700
            transition
            hover:text-cyan-800
            dark:text-cyan-300
            dark:hover:text-cyan-200
          "
        >
          <ArrowLeft size={14} />
          Back to Studies
        </button>

        <div className="rounded-2xl border border-app bg-card px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-hover text-secondary">
            <FileText size={24} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-primary">
            Study not found
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-secondary">
            The requested clinical study protocol could not be located.
          </p>
        </div>
      </div>
    );
  }

  const isAdmin = user?.role === "ADMIN";
  const isCoordinator = user?.role === "COORDINATOR";

  const handleApprove = async () => {
    try {
      const result = await approveMutation.mutateAsync(
        study.id
      );

      if (result.trial?.id) {
        localStorage.setItem(
          "activeTrialId",
          result.trial.id
        );

        navigate(`/trials/${result.trial.id}`);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleReject = async () => {
    const reason = window.prompt(
      "Enter rejection reason:"
    );

    if (!reason?.trim()) {
      return;
    }

    try {
      await rejectMutation.mutateAsync({
        studyId: study.id,
        reason: reason.trim(),
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <section className="rounded-2xl border border-app bg-card p-6 shadow-sm md:p-7">
        <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-start">
          <div className="flex items-start gap-4">
            <button
              type="button"
              onClick={() => navigate("/studies")}
              className="
                mt-1
                rounded-xl
                border
                border-app
                bg-card
                p-2.5
                text-secondary
                transition
                hover:bg-hover
                hover:text-primary
              "
              title="Back to studies"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
                  <FileText size={12} />
                  Study Protocol
                </span>

                <StatusBadge status={study.status} />
              </div>

              <h1 className="mt-3 max-w-4xl text-2xl font-black tracking-tight text-primary md:text-3xl">
                {study.title}
              </h1>

              <p className="mt-2 break-all font-mono text-[11px] text-muted">
                Study ID: {study.id}
              </p>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-wrap items-center gap-2 xl:max-w-md xl:justify-end">
            {isCoordinator &&
              study.status === "DRAFT" && (
                <button
                  type="button"
                  onClick={() =>
                    submitMutation.mutate(study.id)
                  }
                  disabled={submitMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B2239] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#123653] disabled:opacity-50"
                >
                  <Send size={15} />

                  {submitMutation.isPending
                    ? "Submitting..."
                    : "Submit Protocol"}
                </button>
              )}

            {isAdmin &&
              study.status === "UNDER_REVIEW" && (
                <>
                  <button
                    type="button"
                    onClick={handleReject}
                    disabled={rejectMutation.isPending}
                    className="
                      inline-flex
                      items-center
                      gap-2
                      rounded-xl
                      border
                      border-red-200
                      bg-red-50
                      px-4
                      py-2.5
                      text-xs
                      font-bold
                      text-red-700
                      transition
                      hover:bg-red-100
                      disabled:opacity-50
                      dark:border-red-800
                      dark:bg-red-950/40
                      dark:text-red-300
                      dark:hover:bg-red-950/60
                    "
                  >
                    <XCircle size={15} />
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={handleApprove}
                    disabled={approveMutation.isPending}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle size={15} />

                    {approveMutation.isPending
                      ? "Approving..."
                      : "Approve & Create Trial"}
                  </button>
                </>
              )}

            {isCoordinator &&
              study.status === "REJECTED" && (
                <button
                  type="button"
                  onClick={() =>
                    resubmitMutation.mutate(study.id)
                  }
                  disabled={resubmitMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-700 disabled:opacity-50"
                >
                  <RotateCcw size={15} />

                  {resubmitMutation.isPending
                    ? "Resubmitting..."
                    : "Resubmit Protocol"}
                </button>
              )}
          </div>
        </div>
      </section>

      {/* REJECTION REASON */}
      {study.rejectionReason && (
        <section className="rounded-2xl border border-red-200 bg-red-50/70 p-5 dark:border-red-800 dark:bg-red-950/40">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-red-100 p-2.5 text-red-600 dark:bg-red-900/40 dark:text-red-300">
              <XCircle size={18} />
            </div>

            <div>
              <p className="text-sm font-extrabold text-red-900 dark:text-red-300">
                Rejection Feedback
              </p>

              <p className="mt-1.5 text-sm leading-relaxed text-red-700 dark:text-red-400">
                {study.rejectionReason}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* OVERVIEW */}
      <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
        <SectionHeader
          icon={FileText}
          eyebrow="Protocol Description"
          title="Study Overview"
          description="Core objective and planning information for this clinical study."
        />

        <div className="p-6 md:p-7">
          <div className="rounded-xl border border-subtle bg-hover p-5">
            <p className="text-sm leading-7 text-secondary">
              {study.objective}
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoCard
              icon={FileText}
              label="Study Type"
              value={formatStatus(study.studyType)}
            />

            <InfoCard
              icon={Users}
              label="Target Participants"
              value={String(study.targetParticipants)}
            />

            <InfoCard
              icon={CalendarDays}
              label="Planned Duration"
              value={`${study.plannedDurationMonths} months`}
            />

            <InfoCard
              icon={CalendarDays}
              label="Expected Start"
              value={new Date(
                study.expectedStartDate
              ).toLocaleDateString()}
            />
          </div>
        </div>
      </section>

      {/* PEOPLE */}
      <section className="grid gap-6 lg:grid-cols-2">
        <PersonCard
          icon={ShieldCheck}
          eyebrow="Lead Personnel"
          title="Principal Investigator"
          name={study.principalInvestigator.name}
          email={study.principalInvestigator.email}
          role={study.principalInvestigator.role}
        />

        <PersonCard
          icon={FileText}
          eyebrow="Registration Origin"
          title="Created By"
          name={study.createdBy.name}
          email={study.createdBy.email}
          role={study.createdBy.role}
        />
      </section>

      {/* TRIAL */}
      {study.trial && (
        <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/60 shadow-sm dark:border-emerald-800 dark:bg-emerald-950/30">
          <div className="p-6 md:p-7">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">
                  <CheckCircle size={13} />
                  Associated Trial
                </div>

                <h2 className="mt-2 text-xl font-black text-emerald-950 dark:text-emerald-100">
                  {study.trial.trialCode}
                </h2>

                <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300">
                  Operational status:{" "}
                  <span className="font-bold">
                    {formatStatus(study.trial.status)}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  localStorage.setItem(
                    "activeTrialId",
                    study.trial!.id
                  );

                  navigate(
                    `/trials/${study.trial!.id}`
                  );
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800"
              >
                Open Trial Workspace
                <ExternalLink size={15} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* PLANNED SITES */}
      <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
        <SectionHeader
          icon={Users}
          eyebrow="Execution Planning"
          title="Planned Sites"
          description="Research locations identified during study planning."
        />

        <div className="p-6 md:p-7">
          {study.plannedSites.length === 0 ? (
            <div className="rounded-xl border border-dashed border-app bg-hover px-5 py-8 text-center">
              <p className="text-sm font-semibold text-secondary">
                No planned sites recorded.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {study.plannedSites.map(
                (site, index) => (
                  <div
                    key={`${site}-${index}`}
                    className="rounded-xl border border-subtle bg-hover p-4"
                  >
                    <p className="text-[10px] font-black uppercase tracking-wider text-muted">
                      Site {index + 1}
                    </p>

                    <p className="mt-1.5 text-sm font-bold text-primary">
                      {site}
                    </p>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  eyebrow,
  title,
  description,
}: {
  icon: typeof FileText;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-subtle bg-hover px-6 py-5 md:px-7">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
          <Icon size={18} />
        </div>

        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">
            {eyebrow}
          </p>

          <h2 className="mt-1 text-sm font-extrabold text-primary">
            {title}
          </h2>

          <p className="mt-0.5 text-xs leading-relaxed text-secondary">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof FileText;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-subtle bg-hover p-4">
      <div className="flex items-center gap-2 text-muted">
        <Icon size={15} />

        <p className="text-[10px] font-black uppercase tracking-wider">
          {label}
        </p>
      </div>

      <p className="mt-2 text-sm font-extrabold text-primary">
        {value}
      </p>
    </div>
  );
}

function PersonCard({
  icon: Icon,
  eyebrow,
  title,
  name,
  email,
  role,
}: {
  icon: typeof FileText;
  eyebrow: string;
  title: string;
  name: string;
  email: string;
  role: string;
}) {
  return (
    <section className="rounded-2xl border border-app bg-card p-6 shadow-sm md:p-7">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
          <Icon size={18} />
        </div>

        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">
            {eyebrow}
          </p>

          <h2 className="mt-1 text-sm font-extrabold text-primary">
            {title}
          </h2>
        </div>
      </div>

      <div className="mt-6 border-t border-subtle pt-5">
        <p className="text-base font-extrabold text-primary">
          {name}
        </p>

        <p className="mt-1 break-all text-sm text-secondary">
          {email}
        </p>

        <span className="mt-3 inline-flex rounded-lg border border-app bg-hover px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-secondary">
          {role}
        </span>
      </div>
    </section>
  );
}

function formatStatus(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}