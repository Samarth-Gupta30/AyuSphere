import { type FormEvent, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  FilePlus2,
  Save,
  ShieldAlert,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useCreateSafetyEvent } from "../../hooks/useSafetyEvents";

export default function CreateSafetyEvent() {
  const { trialId } = useParams<{ trialId: string }>();
  const navigate = useNavigate();

  const createMutation = useCreateSafetyEvent(trialId ?? "");

  const [siteId, setSiteId] = useState("");
  const [participantId, setParticipantId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("");
  const [isSerious, setIsSerious] = useState(false);
  const [occurredAt, setOccurredAt] = useState("");
  const [followUpNotes, setFollowUpNotes] = useState("");
  const [error, setError] = useState("");

  if (!trialId) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="error-box px-6 py-5 text-center">
          <AlertCircle className="mx-auto mb-2 h-6 w-6" />
          <p className="font-medium">
            Trial ID is missing.
          </p>
        </div>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!siteId.trim()) {
      setError("Site ID is required.");
      return;
    }

    if (!participantId.trim()) {
      setError("Participant ID is required.");
      return;
    }

    if (!title.trim()) {
      setError("Event title is required.");
      return;
    }

    if (!description.trim()) {
      setError("Event description is required.");
      return;
    }

    if (!occurredAt) {
      setError("Occurrence date and time are required.");
      return;
    }

    try {
      const safetyEvent = await createMutation.mutateAsync({
        siteId: siteId.trim(),
        participantId: participantId.trim(),
        title: title.trim(),
        description: description.trim(),
        severity: severity.trim()
          ? severity.trim()
          : undefined,
        isSerious,
        occurredAt: new Date(occurredAt).toISOString(),
        followUpNotes: followUpNotes.trim()
          ? followUpNotes.trim()
          : undefined,
      });

      navigate(
        `/trials/${trialId}/safety-events/${safetyEvent.id}`
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to create safety event."
      );
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to={`/trials/${trialId}/safety-events`}
            className="
              mb-3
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
            <ArrowLeft className="h-4 w-4" />
            Back to Safety Events
          </Link>

          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-11
                w-11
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
              <FilePlus2 className="h-5 w-5" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-primary">
                Report Safety Event
              </h1>

              <p className="mt-1 text-sm text-secondary">
                Record a new participant safety event for clinical review.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="error-box flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="text-sm font-semibold">
              Unable to save safety event
            </p>

            <p className="mt-0.5 text-sm">
              {error}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Serious event warning */}
        <div
          className={`
            rounded-2xl
            border
            p-5
            transition
            ${
              isSerious
                ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
                : "border-app bg-card"
            }
          `}
        >
          <div className="flex items-start gap-4">
            <div
              className={`
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                ${
                  isSerious
                    ? "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300"
                    : "bg-hover text-secondary"
                }
              `}
            >
              <ShieldAlert className="h-5 w-5" />
            </div>

            <div className="flex-1">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold text-primary">
                    Serious Adverse Event
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-secondary">
                    Mark this event as serious if it meets the applicable
                    clinical safety criteria and requires elevated review.
                  </p>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isSerious}
                    onChange={(event) =>
                      setIsSerious(event.target.checked)
                    }
                    className="
                      h-4
                      w-4
                      rounded
                      border-app
                      text-cyan-600
                      focus:ring-cyan-500
                    "
                  />

                  <span className="text-sm font-semibold text-primary">
                    Serious event
                  </span>
                </label>
              </div>

              {isSerious && (
                <div
                  className="
                    mt-4
                    flex
                    items-start
                    gap-2
                    rounded-xl
                    border
                    border-amber-200
                    bg-card
                    px-3
                    py-2.5
                    text-sm
                    text-amber-800
                    dark:border-amber-800
                    dark:bg-amber-950/30
                    dark:text-amber-300
                  "
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />

                  <span>
                    This event will be clearly flagged for safety review.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Event information */}
        <section className="rounded-2xl border border-app bg-card shadow-sm">
          <div className="border-b border-subtle px-5 py-4">
            <h2 className="font-semibold text-primary">
              Event Information
            </h2>

            <p className="mt-1 text-sm text-secondary">
              Provide the core details of the reported safety event.
            </p>
          </div>

          <div className="grid gap-5 p-5 md:grid-cols-2">
            <div>
              <label className="field-label">
                Site ID <span className="text-red-500 dark:text-red-400">*</span>
              </label>

              <input
                value={siteId}
                onChange={(event) => setSiteId(event.target.value)}
                placeholder="Enter site ID"
                className="field-input"
              />
            </div>

            <div>
              <label className="field-label">
                Participant ID{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </label>

              <input
                value={participantId}
                onChange={(event) =>
                  setParticipantId(event.target.value)
                }
                placeholder="Enter participant ID"
                className="field-input"
              />
            </div>

            <div className="md:col-span-2">
              <label className="field-label">
                Event Title{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </label>

              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Unexpected headache after medication"
                className="field-input"
              />
            </div>

            <div>
              <label className="field-label">
                Severity
              </label>

              <input
                value={severity}
                onChange={(event) =>
                  setSeverity(event.target.value)
                }
                placeholder="Enter severity"
                className="field-input"
              />

              <p className="mt-1.5 text-xs text-muted">
                Use the severity terminology defined by your study protocol.
              </p>
            </div>

            <div>
              <label className="field-label">
                Occurred At{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </label>

              <input
                type="datetime-local"
                value={occurredAt}
                onChange={(event) =>
                  setOccurredAt(event.target.value)
                }
                className="field-input"
              />
            </div>

            <div className="md:col-span-2">
              <label className="field-label">
                Description{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </label>

              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                rows={5}
                placeholder="Describe what happened, relevant symptoms, observations, and immediate context..."
                className="field-input resize-y py-3 leading-6"
              />
            </div>
          </div>
        </section>

        {/* Follow-up */}
        <section className="rounded-2xl border border-app bg-card shadow-sm">
          <div className="border-b border-subtle px-5 py-4">
            <h2 className="font-semibold text-primary">
              Follow-up Information
            </h2>

            <p className="mt-1 text-sm text-secondary">
              Capture any immediate or planned follow-up actions.
            </p>
          </div>

          <div className="p-5">
            <label className="field-label">
              Follow-up Notes
            </label>

            <textarea
              value={followUpNotes}
              onChange={(event) =>
                setFollowUpNotes(event.target.value)
              }
              rows={4}
              placeholder="Add monitoring actions, follow-up requirements, or additional observations..."
              className="field-input resize-y py-3 leading-6"
            />
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            to={`/trials/${trialId}/safety-events`}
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
            disabled={createMutation.isPending}
            className="
              inline-flex
              items-center
              justify-center
              gap-2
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
              disabled:opacity-60
            "
          >
            {createMutation.isPending ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Report Safety Event
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}