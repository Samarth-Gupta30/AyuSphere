import { type FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useCreateMonitoringVisit } from "../../hooks/useMonitoring";
import { useSites } from "../../hooks/useSites";

export default function CreateMonitoringVisit() {
  const { trialId } = useParams<{
    trialId: string;
  }>();

  const navigate = useNavigate();

  const [siteId, setSiteId] = useState("");
  const [monitorId, setMonitorId] = useState("");
  const [visitType, setVisitType] = useState("");
  const [plannedDate, setPlannedDate] = useState("");
  const [summary, setSummary] = useState("");

  const [
    followUpRequired,
    setFollowUpRequired,
  ] = useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const mutation =
    useCreateMonitoringVisit(trialId!);

  const {
    data: sites = [],
  } = useSites(trialId!);

  if (!trialId) {
    return (
      <div className="error-box">
        Trial ID is missing.
      </div>
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setErrorMessage("");

    if (!siteId) {
      setErrorMessage(
        "Please select a site."
      );
      return;
    }

    if (!monitorId.trim()) {
      setErrorMessage(
        "Monitor ID is required."
      );
      return;
    }

    if (!visitType.trim()) {
      setErrorMessage(
        "Visit type is required."
      );
      return;
    }

    if (!plannedDate) {
      setErrorMessage(
        "Planned date is required."
      );
      return;
    }

    try {
      await mutation.mutateAsync({
        siteId,
        monitorId: monitorId.trim(),
        visitType: visitType.trim(),
        plannedDate,
        summary:
          summary.trim() || undefined,
        followUpRequired,
      });

      navigate(
        `/trials/${trialId}/monitoring`
      );
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to create monitoring visit."
      );
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      {/* Back */}
      <Link
        to={`/trials/${trialId}/monitoring`}
        className="
          text-sm
          font-medium
          text-secondary
          transition-colors
          hover:text-cyan-700
          dark:hover:text-cyan-300
        "
      >
        ← Back to Monitoring
      </Link>

      {/* Header */}
      <div className="mb-6 mt-4">
        <div
          className="
            mb-2
            inline-flex
            items-center
            rounded-full
            border
            border-cyan-200
            bg-cyan-50
            px-3
            py-1
            text-xs
            font-semibold
            text-cyan-700
            dark:border-cyan-800
            dark:bg-cyan-950/40
            dark:text-cyan-300
          "
        >
          Monitoring Operations
        </div>

        <h1
          className="
            text-2xl
            font-bold
            tracking-tight
            text-primary
          "
        >
          Schedule Monitoring Visit
        </h1>

        <p className="mt-1 text-sm text-secondary">
          Create and schedule a monitoring visit
          for a trial site.
        </p>
      </div>

      {/* Form */}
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
        {/* Form Header */}
        <div
          className="
            border-b
            border-subtle
            bg-hover
            px-6
            py-4
          "
        >
          <h2
            className="
              text-sm
              font-bold
              uppercase
              tracking-wide
              text-primary
            "
          >
            Visit Details
          </h2>

          <p className="mt-1 text-xs text-secondary">
            Provide the details required to schedule
            this monitoring activity.
          </p>
        </div>

        <div className="p-6">
          {/* Error */}
          {errorMessage && (
            <div
              className="
                mb-5
                rounded-xl
                border
                border-red-200
                bg-red-50
                p-3
                text-sm
                text-red-700
                dark:border-red-800
                dark:bg-red-950/40
                dark:text-red-300
              "
            >
              {errorMessage}
            </div>
          )}

          {/* Site */}
          <div className="mb-5">
            <label className="field-label">
              Site
              <span className="ml-1 text-red-500 dark:text-red-400">
                *
              </span>
            </label>

            <select
              value={siteId}
              onChange={(e) =>
                setSiteId(e.target.value)
              }
              className="field-input"
            >
              <option value="">
                Select site
              </option>

              {sites.map((site) => (
                <option
                  key={site.id}
                  value={site.id}
                >
                  {site.name}
                </option>
              ))}
            </select>
          </div>

          {/* Monitor ID */}
          <div className="mb-5">
            <label className="field-label">
              Monitor User ID
              <span className="ml-1 text-red-500 dark:text-red-400">
                *
              </span>
            </label>

            <input
              value={monitorId}
              onChange={(e) =>
                setMonitorId(e.target.value)
              }
              placeholder="Trial member Monitor ID"
              className="field-input"
            />

            <p className="mt-1.5 text-xs text-secondary">
              The backend verifies that this user
              has MONITOR role and belongs to this
              trial.
            </p>
          </div>

          {/* Visit Type */}
          <div className="mb-5">
            <label className="field-label">
              Visit Type
              <span className="ml-1 text-red-500 dark:text-red-400">
                *
              </span>
            </label>

            <input
              value={visitType}
              onChange={(e) =>
                setVisitType(e.target.value)
              }
              placeholder="Use your backend monitoring visit type"
              className="field-input"
            />

            <p className="mt-1.5 text-xs text-secondary">
              Enter the monitoring visit type
              expected by your backend.
            </p>
          </div>

          {/* Planned Date */}
          <div className="mb-5">
            <label className="field-label">
              Planned Date
              <span className="ml-1 text-red-500 dark:text-red-400">
                *
              </span>
            </label>

            <input
              type="date"
              value={plannedDate}
              onChange={(e) =>
                setPlannedDate(e.target.value)
              }
              className="field-input"
            />
          </div>

          {/* Summary */}
          <div className="mb-5">
            <label className="field-label">
              Summary
            </label>

            <textarea
              value={summary}
              onChange={(e) =>
                setSummary(e.target.value)
              }
              rows={4}
              placeholder="Optional monitoring visit summary..."
              className="field-input resize-none"
            />

            <p className="mt-1.5 text-xs text-muted">
              Optional notes or context for the
              monitoring visit.
            </p>
          </div>

          {/* Follow-up */}
          <label
            className="
              mb-6
              flex
              cursor-pointer
              items-center
              gap-3
              rounded-xl
              border
              border-app
              bg-hover
              p-4
              transition-colors
              hover:border-cyan-300
              hover:bg-cyan-50
              dark:hover:border-cyan-800
              dark:hover:bg-cyan-950/30
            "
          >
            <input
              type="checkbox"
              checked={followUpRequired}
              onChange={(e) =>
                setFollowUpRequired(
                  e.target.checked
                )
              }
              className="
                h-4
                w-4
                rounded
                border-app
                text-cyan-600
                focus:ring-cyan-600
              "
            />

            <div>
              <p
                className="
                  text-sm
                  font-semibold
                  text-primary
                "
              >
                Follow-up required
              </p>

              <p className="mt-0.5 text-xs text-secondary">
                Mark this visit if additional
                monitoring action will be required.
              </p>
            </div>
          </label>

          {/* Footer */}
          <div
            className="
              flex
              flex-col-reverse
              gap-3
              border-t
              border-subtle
              pt-5
              sm:flex-row
              sm:justify-end
            "
          >
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/trials/${trialId}/monitoring`
                )
              }
              className="
                rounded-lg
                border
                border-app
                bg-card
                px-5
                py-2.5
                text-sm
                font-semibold
                text-secondary
                transition-colors
                hover:bg-hover
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="
                rounded-lg
                bg-[#08746F]
                px-5
                py-2.5
                text-sm
                font-semibold
                text-white
                shadow-sm
                transition-all
                hover:bg-[#076761]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {mutation.isPending
                ? "Scheduling..."
                : "Schedule Monitoring Visit"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}