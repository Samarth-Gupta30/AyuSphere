import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  CalendarDays,
  FileText,
  Target,
  User,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useCreateMilestone } from "../../hooks/useMilestones";

export default function CreateMilestone() {
  const { trialId } = useParams<{ trialId: string }>();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("");
  const [plannedDate, setPlannedDate] = useState("");
  const [responsibleId, setResponsibleId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const mutation = useCreateMilestone(trialId!);

  if (!trialId) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
        Trial ID is missing.
      </div>
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setErrorMessage("");

    if (!name.trim()) {
      setErrorMessage("Milestone name is required.");
      return;
    }

    if (!type.trim()) {
      setErrorMessage("Milestone type is required.");
      return;
    }

    try {
      await mutation.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        type: type.trim(),
        ...(plannedDate && { plannedDate }),
        ...(responsibleId && {
          responsibleId: responsibleId.trim(),
        }),
      });

      navigate(`/trials/${trialId}/milestones`);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to create milestone."
      );
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Back */}
      <Link
        to={`/trials/${trialId}/milestones`}
        className="
          mb-5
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
      <div className="mb-7">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300">
          <Target size={15} />
          Trial Operations
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">
          Create Milestone
        </h1>

        <p className="mt-2 text-sm leading-6 text-secondary">
          Define a key operational milestone and assign its planned
          timeline and responsibility.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="
          overflow-hidden
          rounded-2xl
          border
          border-app
          bg-card
          shadow-sm
        "
      >
        {/* Form header */}
        <div className="border-b border-subtle bg-hover px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
              <Target size={19} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-primary">
                Milestone Information
              </h2>

              <p className="mt-0.5 text-xs text-secondary">
                Required fields are marked with *
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-6 md:p-7">
          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
              {errorMessage}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <Field
              label="Milestone Name"
              required
              value={name}
              onChange={setName}
              placeholder="e.g. First Monitoring Visit"
            />

            <Field
              label="Milestone Type"
              required
              value={type}
              onChange={setType}
              placeholder="e.g. MONITORING"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-secondary">
              <FileText size={15} className="text-muted" />
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              placeholder="Describe the purpose or expected outcome of this milestone..."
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
                text-primary
                outline-none
                transition
                placeholder:text-muted
                focus:border-cyan-500
                focus:bg-input
                focus:ring-2
                focus:ring-cyan-100
                dark:focus:ring-cyan-950
              "
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-secondary">
                <CalendarDays size={15} className="text-muted" />
                Planned Date
              </label>

              <input
                type="date"
                value={plannedDate}
                onChange={(e) => setPlannedDate(e.target.value)}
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
                  focus:border-cyan-500
                  focus:bg-input
                  focus:ring-2
                  focus:ring-cyan-100
                  dark:focus:ring-cyan-950
                "
              />
            </div>

            <Field
              label="Responsible User ID"
              value={responsibleId}
              onChange={setResponsibleId}
              placeholder="Optional"
              icon={<User size={15} />}
            />
          </div>

          <div className="rounded-xl border border-cyan-200 bg-cyan-50/60 p-4 dark:border-cyan-800 dark:bg-cyan-950/30">
            <p className="text-xs font-semibold text-cyan-900 dark:text-cyan-200">
              Milestone workflow
            </p>

            <p className="mt-1 text-xs leading-5 text-cyan-800/80 dark:text-cyan-300/80">
              New milestones begin in the planned state and can later
              be moved to in-progress, completed, or cancelled.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-subtle bg-hover px-6 py-5 sm:flex-row sm:justify-end">
          <Link
            to={`/trials/${trialId}/milestones`}
            className="
              inline-flex
              items-center
              justify-center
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
            "
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="
              inline-flex
              items-center
              justify-center
              rounded-xl
              bg-[#0B2239]
              px-5
              py-2.5
              text-sm
              font-semibold
              text-white
              shadow-sm
              transition
              hover:bg-[#123653]
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            {mutation.isPending
              ? "Creating..."
              : "Create Milestone"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-secondary">
        {icon ?? <Target size={15} className="text-muted" />}

        {label}

        {required && (
          <span className="text-red-500">*</span>
        )}
      </label>

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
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
          focus:bg-input
          focus:ring-2
          focus:ring-cyan-100
          dark:focus:ring-cyan-950
        "
      />
    </div>
  );
}