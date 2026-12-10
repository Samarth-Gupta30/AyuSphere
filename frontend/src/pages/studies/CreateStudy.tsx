import {
  ArrowLeft,
  CalendarDays,
  FileText,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { useCreateStudy } from "../../hooks/useStudies";
import { useUsers } from "../../hooks/useUsers";
import type { CreateStudyRequest } from "../../api/study.api";

type FormData = CreateStudyRequest;

export default function CreateStudy() {
  const navigate = useNavigate();

  const createMutation = useCreateStudy();

  const {
    data: users = [],
    isLoading: usersLoading,
  } = useUsers();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      title: "",
      objective: "",
      studyType: "INTERVENTIONAL",
      intervention: "",
      targetParticipants: 1,
      plannedDurationMonths: 1,
      expectedStartDate: "",
      plannedSites: [""],
      principalInvestigatorId: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "plannedSites" as never,
  });

  const onSubmit = async (data: FormData) => {
    try {
      const study = await createMutation.mutateAsync(data);
      navigate(`/studies/${study.id}`);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      {/* HEADER */}
      <section>
        <button
          type="button"
          onClick={() => navigate("/studies")}
          className="
            mb-5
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

        <div className="flex items-start gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0B2239] text-white sm:flex">
            <FileText size={21} />
          </div>

          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300">
              Protocol Operations
            </p>

            <h1 className="mt-1 text-2xl font-black tracking-tight text-primary md:text-3xl">
              Create Study
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">
              Register a new clinical research study and define its initial
              operational plan.
            </p>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* BASIC INFORMATION */}
        <FormSection
          icon={FileText}
          eyebrow="Protocol Definition"
          title="Basic Information"
          description="Enter the primary metadata and objective of the clinical study."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <FieldLabel label="Study Title" required />

              <input
                {...register("title", {
                  required: "Study title is required",
                })}
                placeholder="Enter formal study title"
                className={inputClass(!!errors.title)}
              />

              <FieldError message={errors.title?.message} />
            </div>

            <div className="md:col-span-2">
              <FieldLabel label="Objective" required />

              <textarea
                {...register("objective", {
                  required: "Objective is required",
                })}
                rows={5}
                placeholder="Describe the primary objective and expected outcomes of the study..."
                className={`${inputClass(
                  !!errors.objective
                )} resize-none`}
              />

              <FieldError message={errors.objective?.message} />
            </div>

            <div>
              <FieldLabel label="Study Type" />

              <select
                {...register("studyType")}
                className={selectClass}
              >
                <option value="INTERVENTIONAL">
                  Interventional
                </option>

                <option value="OBSERVATIONAL">
                  Observational
                </option>
              </select>
            </div>

            <div>
              <FieldLabel label="Intervention" />

              <input
                {...register("intervention")}
                placeholder="e.g. Ayurvedic formulation, Drug X"
                className={inputClass()}
              />
            </div>
          </div>
        </FormSection>

        {/* PLANNING */}
        <FormSection
          icon={CalendarDays}
          eyebrow="Operational Planning"
          title="Study Planning"
          description="Define enrollment targets, duration, and expected study start."
        >
          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <FieldLabel label="Target Participants" />

              <input
                type="number"
                min="1"
                {...register("targetParticipants", {
                  required: true,
                  valueAsNumber: true,
                  min: 1,
                })}
                className={inputClass()}
              />
            </div>

            <div>
              <FieldLabel label="Duration (Months)" />

              <input
                type="number"
                min="1"
                {...register("plannedDurationMonths", {
                  required: true,
                  valueAsNumber: true,
                  min: 1,
                })}
                className={inputClass()}
              />
            </div>

            <div>
              <FieldLabel label="Expected Start Date" required />

              <input
                type="date"
                {...register("expectedStartDate", {
                  required: "Start date is required",
                })}
                className={inputClass(
                  !!errors.expectedStartDate
                )}
              />

              <FieldError
                message={errors.expectedStartDate?.message}
              />
            </div>
          </div>
        </FormSection>

        {/* PRINCIPAL INVESTIGATOR */}
        <FormSection
          icon={ShieldCheck}
          eyebrow="Lead Personnel"
          title="Principal Investigator"
          description="Select the designated investigator responsible for this study."
        >
          <select
            {...register("principalInvestigatorId", {
              required: "Principal investigator is required",
            })}
            disabled={usersLoading}
            className={selectClass}
          >
            <option value="">
              {usersLoading
                ? "Loading users..."
                : "Select principal investigator"}
            </option>

            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} — {user.email} ({user.role})
              </option>
            ))}
          </select>

          <FieldError
            message={errors.principalInvestigatorId?.message}
          />
        </FormSection>

        {/* PLANNED SITES */}
        <FormSection
          icon={Users}
          eyebrow="Execution Planning"
          title="Planned Sites"
          description="Add the research locations planned for study execution."
          action={
            <button
              type="button"
              onClick={() => append("" as never)}
              className="
                inline-flex
                items-center
                gap-1.5
                rounded-xl
                border
                border-app
                bg-card
                px-3.5
                py-2
                text-xs
                font-bold
                text-secondary
                transition
                hover:border-cyan-500
                hover:bg-hover
                hover:text-cyan-700
                dark:hover:text-cyan-300
              "
            >
              <Plus size={15} />
              Add Site
            </button>
          }
        >
          <div className="space-y-3">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="flex gap-2.5"
              >
                <div className="flex-1">
                  <input
                    {...register(
                      `plannedSites.${index}` as const
                    )}
                    placeholder={`Site location ${index + 1}`}
                    className={inputClass()}
                  />
                </div>

                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="
                      rounded-xl
                      border
                      border-red-200
                      bg-card
                      px-3
                      text-red-600
                      transition
                      hover:bg-red-50
                      hover:text-red-700
                      dark:border-red-800
                      dark:bg-red-950/30
                      dark:text-red-400
                      dark:hover:bg-red-950/50
                      dark:hover:text-red-300
                    "
                    title="Remove site"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </FormSection>

        {/* ERROR */}
        {createMutation.isError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/40">
            <p className="text-sm font-bold text-red-800 dark:text-red-300">
              Unable to create study
            </p>

            <p className="mt-1 text-xs leading-relaxed text-red-600 dark:text-red-400">
              Please verify the entered information and your access
              permissions, then try again.
            </p>
          </div>
        )}

        {/* ACTIONS */}
        <div className="flex flex-col-reverse gap-3 border-t border-app pt-6 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate("/studies")}
            className="
              rounded-xl
              border
              border-app
              bg-card
              px-5
              py-2.5
              text-sm
              font-bold
              text-secondary
              transition
              hover:bg-hover
              hover:text-primary
            "
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={createMutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#123653] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileText size={16} />

            {createMutation.isPending
              ? "Creating..."
              : "Create Study"}
          </button>
        </div>
      </form>
    </div>
  );
}

function FormSection({
  icon: Icon,
  eyebrow,
  title,
  description,
  action,
  children,
}: {
  icon: typeof FileText;
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
      <div className="border-b border-subtle bg-hover px-6 py-5 md:px-7">
        <div className="flex items-start justify-between gap-4">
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

          {action}
        </div>
      </div>

      <div className="p-6 md:p-7">{children}</div>
    </section>
  );
}

function FieldLabel({
  label,
  required = false,
}: {
  label: string;
  required?: boolean;
}) {
  return (
    <label className="field-label">
      {label}

      {required && (
        <span className="ml-1 text-red-500 dark:text-red-400">
          *
        </span>
      )}
    </label>
  );
}

function FieldError({
  message,
}: {
  message?: string;
}) {
  if (!message) return null;

  return (
    <p className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
      {message}
    </p>
  );
}

function inputClass(hasError = false) {
  return `
    field-input
    rounded-xl
    px-4
    py-3
    font-medium
    transition
    focus:ring-4
    ${
      hasError
        ? "border-red-300 focus:border-red-400 focus:ring-red-100 dark:border-red-700 dark:focus:border-red-500 dark:focus:ring-red-950/50"
        : "focus:border-cyan-600 focus:ring-cyan-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-950/40"
    }
  `;
}

const selectClass = `
  field-input
  rounded-xl
  px-4
  py-3
  font-medium
  transition
  focus:ring-4
  focus:border-cyan-600
  focus:ring-cyan-100
  dark:focus:border-cyan-400
  dark:focus:ring-cyan-950/40
  disabled:cursor-not-allowed
  disabled:opacity-60
`;