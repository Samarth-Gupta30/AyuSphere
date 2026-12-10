import { type FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardPlus,
  FileText,
  Hash,
  Loader2,
  XCircle,
} from "lucide-react";

import { useCreateVisit } from "../../hooks/useVisits";

export default function CreateVisit() {
  const { trialId, participantId } = useParams<{
    trialId: string;
    participantId: string;
  }>();

  const navigate = useNavigate();

  const [visitName, setVisitName] = useState("");
  const [visitNumber, setVisitNumber] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const mutation = useCreateVisit(
    trialId ?? "",
    participantId ?? ""
  );

  if (!trialId || !participantId) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-red-200 bg-card p-8 text-center shadow-sm dark:border-red-800">
          <XCircle className="mx-auto mb-4 h-10 w-10 text-red-500 dark:text-red-400" />

          <h2 className="text-lg font-semibold text-primary">
            Visit information is incomplete
          </h2>

          <p className="mt-2 text-sm text-secondary">
            Trial ID or Participant ID is missing from the URL.
          </p>

          <button
            type="button"
            onClick={() => navigate("/trials")}
            className="mt-6 rounded-xl bg-[#0B2239] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#123552]"
          >
            Back to Trials
          </button>
        </div>
      </div>
    );
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setErrorMessage("");

    const trimmedName = visitName.trim();
    const number = Number(visitNumber);

    if (!trimmedName) {
      setErrorMessage("Visit name is required.");
      return;
    }

    if (!Number.isInteger(number) || number <= 0) {
      setErrorMessage(
        "Visit number must be a whole number greater than 0."
      );
      return;
    }

    if (!scheduledDate) {
      setErrorMessage("Scheduled date is required.");
      return;
    }

    try {
      await mutation.mutateAsync({
        visitName: trimmedName,
        visitNumber: number,
        scheduledDate,
        notes: notes.trim() || undefined,
      });

      navigate(
        `/trials/${trialId}/participants/${participantId}/visits`
      );
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "Failed to schedule visit."
      );
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Back navigation */}
      <Link
        to={`/trials/${trialId}/participants/${participantId}/visits`}
        className="inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-cyan-700 dark:hover:text-cyan-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Visits
      </Link>

      {/* Page header */}
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-cyan-50 p-2.5 dark:bg-cyan-950/40">
          <ClipboardPlus className="h-6 w-6 text-cyan-700 dark:text-cyan-300" />
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-primary">
            Schedule Visit
          </h1>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-secondary">
            Create a scheduled visit for this participant and add any
            relevant clinical notes.
          </p>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm"
      >
        {/* Form header */}
        <div className="border-b border-subtle bg-hover px-5 py-4 md:px-6">
          <h2 className="text-sm font-semibold text-primary">
            Visit Information
          </h2>

          <p className="mt-0.5 text-xs text-muted">
            Enter the planned visit details
          </p>
        </div>

        <div className="space-y-6 p-5 md:p-6">
          {/* Error */}
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/40"
            >
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500 dark:text-red-400" />

              <div>
                <p className="text-sm font-semibold text-red-800 dark:text-red-200">
                  Unable to schedule visit
                </p>

                <p className="mt-0.5 text-sm text-red-700 dark:text-red-300">
                  {errorMessage}
                </p>
              </div>
            </div>
          )}

          {/* Visit Name */}
          <div>
            <label
              htmlFor="visitName"
              className="mb-2 block text-sm font-medium text-secondary"
            >
              Visit Name
              <span className="ml-1 text-red-500 dark:text-red-400">
                *
              </span>
            </label>

            <div className="relative">
              <ClipboardPlus className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />

              <input
                id="visitName"
                type="text"
                value={visitName}
                onChange={(event) =>
                  setVisitName(event.target.value)
                }
                placeholder="e.g. Baseline Visit"
                autoComplete="off"
                className="field-input pl-10"
              />
            </div>

            <p className="mt-1.5 text-xs text-muted">
              Use a clear clinical name for this visit.
            </p>
          </div>

          {/* Visit Number + Date */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="visitNumber"
                className="mb-2 block text-sm font-medium text-secondary"
              >
                Visit Number
                <span className="ml-1 text-red-500 dark:text-red-400">
                  *
                </span>
              </label>

              <div className="relative">
                <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />

                <input
                  id="visitNumber"
                  type="number"
                  min="1"
                  step="1"
                  value={visitNumber}
                  onChange={(event) =>
                    setVisitNumber(event.target.value)
                  }
                  placeholder="e.g. 1"
                  className="field-input pl-10"
                />
              </div>

              <p className="mt-1.5 text-xs text-muted">
                Enter the sequence number of the visit.
              </p>
            </div>

            <div>
              <label
                htmlFor="scheduledDate"
                className="mb-2 block text-sm font-medium text-secondary"
              >
                Scheduled Date
                <span className="ml-1 text-red-500 dark:text-red-400">
                  *
                </span>
              </label>

              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />

                <input
                  id="scheduledDate"
                  type="date"
                  value={scheduledDate}
                  onChange={(event) =>
                    setScheduledDate(event.target.value)
                  }
                  className="field-input pl-10"
                />
              </div>

              <p className="mt-1.5 text-xs text-muted">
                Select the planned date for this visit.
              </p>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="notes"
              className="mb-2 block text-sm font-medium text-secondary"
            >
              Notes
            </label>

            <div className="relative">
              <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />

              <textarea
                id="notes"
                value={notes}
                onChange={(event) =>
                  setNotes(event.target.value)
                }
                rows={5}
                placeholder="Add any relevant visit notes..."
                className="field-input resize-y pl-10 leading-6"
              />
            </div>

            <p className="mt-1.5 text-xs text-muted">
              Optional information related to the scheduled visit.
            </p>
          </div>
        </div>

        {/* Form actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-subtle bg-hover px-5 py-4 sm:flex-row sm:justify-end md:px-6">
          <Link
            to={`/trials/${trialId}/participants/${participantId}/visits`}
            className="inline-flex items-center justify-center rounded-xl border border-app bg-card px-5 py-2.5 text-sm font-medium text-secondary transition hover:bg-hover"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#123552] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Scheduling...
              </>
            ) : (
              <>
                <CalendarDays className="h-4 w-4" />
                Schedule Visit
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}