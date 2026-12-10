import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  Edit3,
  FileText,
  Save,
  User,
  X,
  XCircle,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import {
  useMilestone,
  useUpdateMilestone,
  useUpdateMilestoneStatus,
} from "../../hooks/useMilestones";

export default function MilestoneDetails() {
  const { trialId, milestoneId } = useParams<{
    trialId: string;
    milestoneId: string;
  }>();

  const [errorMessage, setErrorMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editType, setEditType] = useState("");
  const [editPlannedDate, setEditPlannedDate] = useState("");
  const [editResponsibleId, setEditResponsibleId] = useState("");

  const {
    data: milestone,
    isLoading,
    isError,
  } = useMilestone(trialId, milestoneId);

  const statusMutation = useUpdateMilestoneStatus(
    trialId!,
    milestoneId!
  );

  const updateMutation = useUpdateMilestone(
    trialId!,
    milestoneId!
  );

  if (!trialId || !milestoneId) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
        Milestone information is missing.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-5 w-40 animate-pulse rounded bg-hover" />

        <div className="h-32 animate-pulse rounded-2xl border border-app bg-card" />

        <div className="h-48 animate-pulse rounded-2xl border border-app bg-card" />
      </div>
    );
  }

  if (isError || !milestone) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-800 dark:bg-red-950/40">
        <p className="font-semibold text-red-800 dark:text-red-300">
          Milestone not found
        </p>

        <p className="mt-1 text-sm text-red-600 dark:text-red-400">
          The requested milestone could not be loaded.
        </p>
      </div>
    );
  }

  function startEditing() {
    if (!milestone) return;

    setErrorMessage("");

    setEditName(milestone.name);
    setEditDescription(milestone.description ?? "");
    setEditType(milestone.type);

    setEditPlannedDate(
      milestone.plannedDate
        ? new Date(milestone.plannedDate)
            .toISOString()
            .slice(0, 10)
        : ""
    );

    setEditResponsibleId(
      milestone.responsible?.id ?? ""
    );

    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setErrorMessage("");
  }

  async function handleUpdate(event: React.FormEvent) {
    event.preventDefault();

    setErrorMessage("");

    if (!editName.trim()) {
      setErrorMessage("Milestone name is required.");
      return;
    }

    if (!editType.trim()) {
      setErrorMessage("Milestone type is required.");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        name: editName.trim(),
        description: editDescription.trim() || undefined,
        type: editType.trim(),
        plannedDate: editPlannedDate || null,
        responsibleId: editResponsibleId.trim() || null,
      });

      setIsEditing(false);
    } catch (error: unknown) {
      const typedError = error as {
        response?: { data?: { message?: unknown } };
        message?: unknown;
      };

      setErrorMessage(
        (typeof typedError.response?.data?.message === "string"
          ? typedError.response.data.message
          : undefined) ??
          (typeof typedError.message === "string"
            ? typedError.message
            : undefined) ??
          "Failed to update milestone."
      );
    }
  }

  async function changeStatus(
    status:
      | "IN_PROGRESS"
      | "COMPLETED"
      | "CANCELLED"
  ) {
    setErrorMessage("");

    try {
      await statusMutation.mutateAsync(status);
    } catch (error: unknown) {
      const typedError = error as {
        response?: { data?: { message?: unknown } };
        message?: unknown;
      };

      setErrorMessage(
        (typeof typedError.response?.data?.message === "string"
          ? typedError.response.data.message
          : undefined) ??
          (typeof typedError.message === "string"
            ? typedError.message
            : undefined) ??
          "Failed to update status."
      );
    }
  }

  const isFinished =
    milestone.status === "COMPLETED" ||
    milestone.status === "CANCELLED";

  return (
    <div className="space-y-7">
      {/* Back */}
      <Link
        to={`/trials/${trialId}/milestones`}
        className="
          inline-flex
          items-center
          gap-2
          text-sm
          font-medium
          text-secondary
          transition
          hover:text-cyan-700
          dark:hover:text-cyan-300
        "
      >
        <ArrowLeft size={16} />
        Back to Milestones
      </Link>

      {/* Header */}
      <div className="rounded-2xl border border-app bg-card p-6 shadow-sm md:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-cyan-700 dark:text-cyan-300">
              <CircleDot size={15} />
              Milestone
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">
              {milestone.name}
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-secondary">
              {milestone.description ||
                "No description provided."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={milestone.status} />

            <button
              type="button"
              onClick={startEditing}
              className="
                inline-flex
                items-center
                gap-2
                rounded-xl
                border
                border-cyan-200
                bg-cyan-50
                px-4
                py-2
                text-sm
                font-semibold
                text-cyan-700
                transition
                hover:bg-cyan-100
                dark:border-cyan-800
                dark:bg-cyan-950/40
                dark:text-cyan-300
                dark:hover:bg-cyan-950/70
              "
            >
              <Edit3 size={16} />
              Edit Milestone
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 border-t border-subtle pt-5 sm:grid-cols-3">
          <MiniDetail
            icon={<CircleDot size={15} />}
            label="Type"
            value={milestone.type.replaceAll("_", " ")}
          />

          <MiniDetail
            icon={<FileText size={15} />}
            label="Source"
            value={milestone.source}
          />

          <MiniDetail
            icon={<User size={15} />}
            label="Responsible"
            value={
              milestone.responsible?.name ??
              "Unassigned"
            }
          />
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          {errorMessage}
        </div>
      )}

      {/* Edit Form */}
      {isEditing && (
        <div className="rounded-2xl border border-cyan-200 bg-card p-6 shadow-sm dark:border-cyan-800 md:p-7">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
                  <Edit3 size={17} />
                </div>

                <h2 className="text-lg font-bold text-primary">
                  Edit Milestone
                </h2>
              </div>

              <p className="mt-2 text-sm text-secondary">
                Update the milestone details below.
              </p>
            </div>

            <button
              type="button"
              onClick={cancelEditing}
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-xl
                border
                border-app
                text-secondary
                transition
                hover:bg-hover
                hover:text-primary
              "
              aria-label="Cancel editing"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleUpdate} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-secondary">
                  Milestone Name
                </label>

                <input
                  type="text"
                  value={editName}
                  onChange={(event) =>
                    setEditName(event.target.value)
                  }
                  placeholder="Enter milestone name"
                  className="
                    w-full
                    rounded-xl
                    border
                    border-app
                    bg-input
                    px-4
                    py-3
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

              {/* Type */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-secondary">
                  Milestone Type
                </label>

                <input
                  type="text"
                  value={editType}
                  onChange={(event) =>
                    setEditType(event.target.value)
                  }
                  placeholder="e.g. RECRUITMENT"
                  className="
                    w-full
                    rounded-xl
                    border
                    border-app
                    bg-input
                    px-4
                    py-3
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

              {/* Planned Date */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-secondary">
                  Planned Date
                </label>

                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />

                  <input
                    type="date"
                    value={editPlannedDate}
                    onChange={(event) =>
                      setEditPlannedDate(
                        event.target.value
                      )
                    }
                    className="
                      w-full
                      rounded-xl
                      border
                      border-app
                      bg-input
                      py-3
                      pl-11
                      pr-4
                      text-sm
                      text-primary
                      outline-none
                      transition
                      focus:border-cyan-500
                      focus:ring-2
                      focus:ring-cyan-100
                      dark:focus:ring-cyan-950
                    "
                  />
                </div>
              </div>

              {/* Responsible */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-secondary">
                  Responsible User ID
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />

                  <input
                    type="text"
                    value={editResponsibleId}
                    onChange={(event) =>
                      setEditResponsibleId(
                        event.target.value
                      )
                    }
                    placeholder="Enter responsible user ID"
                    className="
                      w-full
                      rounded-xl
                      border
                      border-app
                      bg-input
                      py-3
                      pl-11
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

                <p className="mt-1.5 text-xs text-muted">
                  Leave empty to make the milestone unassigned.
                </p>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-secondary">
                Description
              </label>

              <textarea
                value={editDescription}
                onChange={(event) =>
                  setEditDescription(event.target.value)
                }
                placeholder="Describe the milestone..."
                rows={5}
                className="
                  w-full
                  resize-none
                  rounded-xl
                  border
                  border-app
                  bg-input
                  px-4
                  py-3
                  text-sm
                  leading-6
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

            {/* Form Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-subtle pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cancelEditing}
                disabled={updateMutation.isPending}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-app
                  bg-card
                  px-5
                  py-2.5
                  text-sm
                  font-semibold
                  text-secondary
                  transition
                  hover:bg-hover
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-cyan-700
                  px-5
                  py-2.5
                  text-sm
                  font-semibold
                  text-white
                  transition
                  hover:bg-cyan-800
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                <Save size={16} />

                {updateMutation.isPending
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Information */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-primary">
            Milestone Information
          </h2>

          <p className="mt-1 text-sm text-secondary">
            Timeline, ownership, and record details.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <InfoCard
            icon={<CircleDot size={18} />}
            label="Status"
            value={milestone.status.replaceAll("_", " ")}
          />

          <InfoCard
            icon={<CalendarDays size={18} />}
            label="Planned Date"
            value={formatDate(milestone.plannedDate)}
          />

          <InfoCard
            icon={<CheckCircle2 size={18} />}
            label="Completed Date"
            value={formatDate(milestone.completedDate)}
          />

          <InfoCard
            icon={<User size={18} />}
            label="Created By"
            value={milestone.createdBy?.name ?? "—"}
          />
        </div>
      </div>

      {/* Description */}
      <div className="rounded-2xl border border-app bg-card p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-hover text-secondary">
            <FileText size={17} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-primary">
              Description
            </h2>

            <p className="text-xs text-secondary">
              Milestone context and objectives
            </p>
          </div>
        </div>

        <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-secondary">
          {milestone.description ||
            "No description provided."}
        </p>
      </div>

      {/* Actions */}
      {!isFinished && (
        <div className="rounded-2xl border border-app bg-card p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-bold text-primary">
              Milestone Actions
            </h2>

            <p className="mt-1 text-sm text-secondary">
              Update the operational status of this milestone.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {milestone.status === "PLANNED" && (
              <button
                onClick={() =>
                  changeStatus("IN_PROGRESS")
                }
                disabled={statusMutation.isPending}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-blue-200
                  bg-blue-50
                  px-4
                  py-2.5
                  text-sm
                  font-semibold
                  text-blue-700
                  transition
                  hover:bg-blue-100
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                  dark:border-blue-800
                  dark:bg-blue-950/40
                  dark:text-blue-300
                  dark:hover:bg-blue-950/70
                "
              >
                <CircleDot size={17} />
                Mark In Progress
              </button>
            )}

            <button
              onClick={() =>
                changeStatus("COMPLETED")
              }
              disabled={statusMutation.isPending}
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-emerald-600
                px-4
                py-2.5
                text-sm
                font-semibold
                text-white
                transition
                hover:bg-emerald-700
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <CheckCircle2 size={17} />
              Complete
            </button>

            <button
              onClick={() =>
                changeStatus("CANCELLED")
              }
              disabled={statusMutation.isPending}
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                rounded-xl
                border
                border-red-200
                bg-red-50
                px-4
                py-2.5
                text-sm
                font-semibold
                text-red-700
                transition
                hover:bg-red-100
                disabled:cursor-not-allowed
                disabled:opacity-50
                dark:border-red-800
                dark:bg-red-950/40
                dark:text-red-300
                dark:hover:bg-red-950/70
              "
            >
              <XCircle size={17} />
              Cancel
            </button>
          </div>
        </div>
      )}

      {isFinished && (
        <div className="rounded-2xl border border-app bg-hover p-5">
          <div className="flex items-center gap-3">
            {milestone.status === "COMPLETED" ? (
              <CheckCircle2
                size={20}
                className="text-emerald-600 dark:text-emerald-400"
              />
            ) : (
              <XCircle
                size={20}
                className="text-red-600 dark:text-red-400"
              />
            )}

            <div>
              <p className="text-sm font-semibold text-primary">
                This milestone is{" "}
                {milestone.status.toLowerCase()}.
              </p>

              <p className="mt-0.5 text-xs text-secondary">
                No further status actions are available.
              </p>
            </div>
          </div>
        </div>
      )}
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
        inline-flex
        w-fit
        rounded-full
        border
        px-3
        py-1.5
        text-xs
        font-bold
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

function MiniDetail({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-hover p-3.5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
        {icon}
        {label}
      </div>

      <p className="mt-2 text-sm font-semibold text-primary">
        {value}
      </p>
    </div>
  );
}

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-app bg-card p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {label}
          </p>

          <p className="mt-1 truncate text-sm font-semibold text-primary">
            {value}
          </p>
        </div>
      </div>
    </div>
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