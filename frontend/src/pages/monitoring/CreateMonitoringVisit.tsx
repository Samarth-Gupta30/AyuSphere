import { type FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardCheck,
  FileText,
  MapPin,
  UserRound,
  Users,
} from "lucide-react";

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
  const [followUpRequired, setFollowUpRequired] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const mutation = useCreateMonitoringVisit(trialId!);

  const { data: sites = [] } = useSites(trialId!);

  if (!trialId) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-5 text-sm font-medium text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          Trial ID is missing.
        </div>
      </div>
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setErrorMessage("");

    if (!siteId) {
      setErrorMessage("Please select a site.");
      return;
    }

    if (!monitorId.trim()) {
      setErrorMessage("Monitor ID is required.");
      return;
    }

    if (!visitType.trim()) {
      setErrorMessage("Visit type is required.");
      return;
    }

    if (!plannedDate) {
      setErrorMessage("Planned date is required.");
      return;
    }

    try {
      await mutation.mutateAsync({
        siteId,
        monitorId: monitorId.trim(),
        visitType: visitType.trim(),
        plannedDate,
        summary: summary.trim() || undefined,
        followUpRequired,
      });

      navigate(`/trials/${trialId}/monitoring`);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to create monitoring visit."
      );
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <Link
          to={`/trials/${trialId}/monitoring`}
          className="
            mb-4
            inline-flex
            items-center
            gap-2
            text-sm
            font-medium
            text-secondary
            transition-colors
            hover:text-cyan-700
            dark:hover:text-cyan-300
          "
        >
          <ArrowLeft size={16} />
          Back to Monitoring
        </Link>

        <div>
          <div
            className="
              mb-2
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-cyan-200
              bg-cyan-50
              px-3
              py-1
              text-xs
              font-semibold
              uppercase
              tracking-wide
              text-cyan-700
              dark:border-cyan-800
              dark:bg-cyan-950/40
              dark:text-cyan-300
            "
          >
            <ClipboardCheck size={14} />
            Monitoring Operations
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">
            Schedule Monitoring Visit
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-secondary">
            Schedule an on-site monitoring activity and assign the
            responsible monitor for this trial.
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={submit}>
        <div className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
          {/* Form heading */}
          <div className="border-b border-subtle bg-hover px-5 py-5 md:px-7">
            <div className="flex items-start gap-3">
              <div
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-cyan-50
                  text-cyan-700
                  dark:bg-cyan-950/40
                  dark:text-cyan-300
                "
              >
                <ClipboardCheck size={19} />
              </div>

              <div>
                <h2 className="text-base font-semibold text-primary">
                  Visit Information
                </h2>

                <p className="mt-1 text-sm text-secondary">
                  Provide the site, monitor, schedule, and visit details.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-7 p-5 md:p-7">
            {/* Error */}
            {errorMessage && (
              <div
                className="
                  flex
                  items-start
                  gap-3
                  rounded-xl
                  border
                  border-red-200
                  bg-red-50
                  px-4
                  py-3.5
                  text-sm
                  text-red-700
                  dark:border-red-800
                  dark:bg-red-950/40
                  dark:text-red-300
                "
              >
                <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-500 dark:bg-red-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Assignment */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <MapPin
                  size={17}
                  className="text-cyan-700 dark:text-cyan-300"
                />

                <h3 className="text-sm font-semibold text-primary">
                  Assignment
                </h3>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {/* Site */}
                <div>
                  <label
                    htmlFor="site"
                    className="field-label"
                  >
                    Site <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <MapPin
                      size={17}
                      className="
                        pointer-events-none
                        absolute
                        left-3.5
                        top-1/2
                        -translate-y-1/2
                        text-muted
                      "
                    />

                    <select
                      id="site"
                      value={siteId}
                      onChange={(e) => setSiteId(e.target.value)}
                      className="field-input appearance-none pl-10"
                    >
                      <option value="">Select trial site</option>

                      {sites.map((site) => (
                        <option key={site.id} value={site.id}>
                          {site.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Monitor */}
                <div>
                  <label
                    htmlFor="monitorId"
                    className="field-label"
                  >
                    Monitor User ID{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <UserRound
                      size={17}
                      className="
                        pointer-events-none
                        absolute
                        left-3.5
                        top-3.5
                        text-muted
                      "
                    />

                    <input
                      id="monitorId"
                      value={monitorId}
                      onChange={(e) => setMonitorId(e.target.value)}
                      placeholder="Trial member Monitor ID"
                      className="field-input pl-10"
                    />
                  </div>

                  <p className="mt-2 text-xs leading-5 text-secondary">
                    The backend verifies that this user has MONITOR role and
                    belongs to this trial.
                  </p>
                </div>
              </div>
            </section>

            {/* Visit details */}
            <section className="border-t border-subtle pt-7">
              <div className="mb-4 flex items-center gap-2">
                <CalendarDays
                  size={17}
                  className="text-cyan-700 dark:text-cyan-300"
                />

                <h3 className="text-sm font-semibold text-primary">
                  Visit Details
                </h3>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {/* Visit Type */}
                <div>
                  <label
                    htmlFor="visitType"
                    className="field-label"
                  >
                    Visit Type{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <ClipboardCheck
                      size={17}
                      className="
                        pointer-events-none
                        absolute
                        left-3.5
                        top-3.5
                        text-muted
                      "
                    />

                    <input
                      id="visitType"
                      value={visitType}
                      onChange={(e) => setVisitType(e.target.value)}
                      placeholder="e.g. Routine Monitoring"
                      className="field-input pl-10"
                    />
                  </div>

                  <p className="mt-2 text-xs text-secondary">
                    Use the monitoring visit type supported by your backend.
                  </p>
                </div>

                {/* Planned Date */}
                <div>
                  <label
                    htmlFor="plannedDate"
                    className="field-label"
                  >
                    Planned Date{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <CalendarDays
                      size={17}
                      className="
                        pointer-events-none
                        absolute
                        left-3.5
                        top-3.5
                        text-muted
                      "
                    />

                    <input
                      id="plannedDate"
                      type="date"
                      value={plannedDate}
                      onChange={(e) => setPlannedDate(e.target.value)}
                      className="field-input pl-10"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Summary */}
            <section className="border-t border-subtle pt-7">
              <div className="mb-4 flex items-center gap-2">
                <FileText
                  size={17}
                  className="text-cyan-700 dark:text-cyan-300"
                />

                <h3 className="text-sm font-semibold text-primary">
                  Visit Summary
                </h3>
              </div>

              <label
                htmlFor="summary"
                className="field-label"
              >
                Summary
              </label>

              <textarea
                id="summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={5}
                placeholder="Add any initial information, objectives, or notes for this monitoring visit..."
                className="field-input resize-y leading-6"
              />
            </section>

            {/* Follow-up */}
            <section className="border-t border-subtle pt-7">
              <label
                className="
                  flex
                  cursor-pointer
                  items-start
                  gap-3
                  rounded-xl
                  border
                  border-app
                  bg-hover
                  p-4
                  transition
                  hover:border-cyan-300
                  dark:hover:border-cyan-800
                "
              >
                <input
                  type="checkbox"
                  checked={followUpRequired}
                  onChange={(e) =>
                    setFollowUpRequired(e.target.checked)
                  }
                  className="
                    mt-0.5
                    h-4
                    w-4
                    rounded
                    border-slate-300
                    text-cyan-700
                    focus:ring-cyan-600
                    dark:border-slate-600
                  "
                />

                <span>
                  <span className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <Users
                      size={16}
                      className="text-cyan-700 dark:text-cyan-300"
                    />
                    Follow-up required
                  </span>

                  <span className="mt-1 block text-xs leading-5 text-secondary">
                    Mark this visit when additional action or follow-up is
                    expected after monitoring.
                  </span>
                </span>
              </label>
            </section>
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-subtle bg-hover px-5 py-5 sm:flex-row sm:items-center sm:justify-end md:px-7">
            <Link
              to={`/trials/${trialId}/monitoring`}
              className="
                inline-flex
                h-11
                items-center
                justify-center
                rounded-xl
                border
                border-app
                bg-card
                px-5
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
                h-11
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-[#08746F]
                px-6
                text-sm
                font-semibold
                text-white
                shadow-sm
                transition
                hover:bg-[#076761]
                focus:outline-none
                focus:ring-4
                focus:ring-[#08746F]/15
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <ClipboardCheck size={17} />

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