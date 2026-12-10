import { ArrowLeft, MessageSquare, Save } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { useCreateDataQuery } from "../../hooks/useDataQueries";
type DataQueryPriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";

export default function CreateDataQuery() {
  const { trialId } = useParams<{ trialId: string }>();
  const navigate = useNavigate();

  const createDataQuery = useCreateDataQuery(trialId ?? "");

  const [siteId, setSiteId] = useState("");
  const [participantId, setParticipantId] = useState("");
  const [visitId, setVisitId] = useState("");
  const [assignedToId, setAssignedToId] = useState("");
  const [question, setQuestion] = useState("");
  const [priority, setPriority] =
    useState<DataQueryPriority>("NORMAL");

  const [validationError, setValidationError] = useState("");

  if (!trialId) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          No trial selected.
        </div>
      </div>
    );
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    setValidationError("");

    if (!siteId.trim()) {
      setValidationError("Site ID is required.");
      return;
    }

    if (!question.trim()) {
      setValidationError("Please enter the query question.");
      return;
    }

    try {
      await createDataQuery.mutateAsync({
        siteId: siteId.trim(),
        participantId: participantId.trim() || undefined,
        visitId: visitId.trim() || undefined,
        assignedToId: assignedToId.trim() || undefined,
        question: question.trim(),
        priority,
      });

      navigate(`/trials/${trialId}/data-queries`);
    } catch (error) {
      setValidationError(
        error instanceof Error
          ? error.message
          : "Unable to create the data query."
      );
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Header */}
      <div>
        <Link
          to={`/trials/${trialId}/data-queries`}
          className="mb-4 inline-flex items-center gap-2 text-sm text-secondary transition hover:text-primary"
        >
          <ArrowLeft size={16} />
          Back to Data Queries
        </Link>

        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700 dark:bg-cyan-950/30 dark:text-cyan-400">
            <MessageSquare size={20} />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-primary">
              Create Data Query
            </h1>

            <p className="mt-1 text-sm text-secondary">
              Raise a clinical data query for review and resolution.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-app bg-card"
      >
        <div className="border-b border-app px-6 py-5">
          <h2 className="text-sm font-semibold text-primary">
            Query Information
          </h2>

          <p className="mt-1 text-xs text-secondary">
            Provide the clinical context and question that needs review.
          </p>
        </div>

        <div className="space-y-5 p-6">
          {validationError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
              {validationError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-primary">
                Site ID
              </label>

              <input
                value={siteId}
                onChange={(event) => setSiteId(event.target.value)}
                placeholder="Enter site ID"
                className="w-full rounded-lg border border-app bg-main px-3 py-2.5 text-sm text-primary outline-none placeholder:text-secondary focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-primary">
                Participant ID
              </label>

              <input
                value={participantId}
                onChange={(event) => setParticipantId(event.target.value)}
                placeholder="Optional participant ID"
                className="w-full rounded-lg border border-app bg-main px-3 py-2.5 text-sm text-primary outline-none placeholder:text-secondary focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-primary">
                Visit ID
              </label>

              <input
                value={visitId}
                onChange={(event) => setVisitId(event.target.value)}
                placeholder="Optional visit ID"
                className="w-full rounded-lg border border-app bg-main px-3 py-2.5 text-sm text-primary outline-none placeholder:text-secondary focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-primary">
                Assigned To
              </label>

              <input
                value={assignedToId}
                onChange={(event) => setAssignedToId(event.target.value)}
                placeholder="Optional user ID"
                className="w-full rounded-lg border border-app bg-main px-3 py-2.5 text-sm text-primary outline-none placeholder:text-secondary focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-primary">
                Priority
              </label>

              <select
                value={priority}
                onChange={(event) =>
                  setPriority(
                    event.target.value as DataQueryPriority
                  )
                }
                className="w-full rounded-lg border border-app bg-main px-3 py-2.5 text-sm text-primary outline-none focus:border-cyan-500 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="LOW">Low</option>
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-primary">
              Question
            </label>

            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              rows={6}
              placeholder="Describe the clinical data issue or clarification required..."
              className="w-full resize-none rounded-lg border border-app bg-main px-3 py-3 text-sm text-primary outline-none placeholder:text-secondary focus:border-cyan-500"
            />

            <p className="mt-1.5 text-xs text-secondary">
              Clearly describe the issue so the assigned reviewer can
              understand what needs to be corrected or clarified.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-app px-6 py-4 sm:flex-row sm:justify-end">
          <Link
            to={`/trials/${trialId}/data-queries`}
            className="inline-flex items-center justify-center rounded-lg border border-app px-4 py-2.5 text-sm font-medium text-primary transition hover:bg-main"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={createDataQuery.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B2239] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#123653] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-cyan-600 dark:hover:bg-cyan-500"
          >
            <Save size={16} />

            {createDataQuery.isPending
              ? "Creating..."
              : "Create Data Query"}
          </button>
        </div>
      </form>
    </div>
  );
}