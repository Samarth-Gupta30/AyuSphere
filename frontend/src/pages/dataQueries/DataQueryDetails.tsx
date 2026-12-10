import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Edit3,
  MessageSquare,
  Save,
  Send,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import { Link,  useParams } from "react-router-dom";
import { useState } from "react";

import {
  useChangeDataQueryStatus,
  useDataQuery,
  useUpdateDataQuery,
} from "../../hooks/useDataQueries";

type DataQueryPriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";

type ChangeDataQueryStatusPayload = {
  status: "ANSWERED" | "RESOLVED";
  response?: string;
};

export default function DataQueryDetails() {
  const { trialId, dataQueryId } = useParams<{
    trialId: string;
    dataQueryId: string;
  }>();


  const {
    data: query,
    isLoading,
    isError,
    error,
  } = useDataQuery(trialId, dataQueryId);

  const updateDataQuery = useUpdateDataQuery(
    trialId ?? "",
    dataQueryId ?? ""
  );

  const changeDataQueryStatus = useChangeDataQueryStatus(
    trialId ?? "",
    dataQueryId ?? ""
  );

  const [isEditing, setIsEditing] = useState(false);

  const [question, setQuestion] = useState("");
  const [priority, setPriority] =
    useState<DataQueryPriority>("NORMAL");
  const [assignedToId, setAssignedToId] = useState("");

  const [response, setResponse] = useState("");
  const [actionError, setActionError] = useState("");

  const formatDateTime = (date?: string | null) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getPriorityClass = (priorityValue: string) => {
    switch (priorityValue) {
      case "URGENT":
        return "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-900";

      case "HIGH":
        return "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-300 dark:border-orange-900";

      case "NORMAL":
        return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-900";

      case "LOW":
        return "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800";

      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900";

      case "ANSWERED":
        return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-900";

      case "RESOLVED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-900";

      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const handleSaveChanges = async () => {
    if (!trialId || !dataQueryId || !query) return;

    setActionError("");

    if (!question.trim()) {
      setActionError("Question cannot be empty.");
      return;
    }

    try {
      await updateDataQuery.mutateAsync({
        question: question.trim(),
        priority,
        ...(assignedToId.trim()
          ? { assignedToId: assignedToId.trim() }
          : {}),
      });

      setIsEditing(false);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update the data query."
      );
    }
  };

  const handleStatusChange = async (
    status: "ANSWERED" | "RESOLVED"
  ) => {
    if (!trialId || !dataQueryId || !query) return;

    setActionError("");

    if (status === "ANSWERED" && !response.trim()) {
      setActionError(
        "Please provide a response before marking the query as answered."
      );
      return;
    }

    const payload: ChangeDataQueryStatusPayload = {
      status,
      ...(response.trim() ? { response: response.trim() } : {}),
    };

    try {
      await changeDataQueryStatus.mutateAsync(payload);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to change the query status."
      );
    }
  };

  if (!trialId || !dataQueryId) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          Invalid data query route.
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-app bg-card p-10 text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-cyan-600" />
          <p className="text-sm text-secondary">
            Loading data query...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !query) {
    return (
      <div className="space-y-4 p-6">
        <Link
          to={`/trials/${trialId}/data-queries`}
          className="inline-flex items-center gap-2 text-sm text-secondary hover:text-primary"
        >
          <ArrowLeft size={16} />
          Back to Data Queries
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          <p className="font-medium">Unable to load data query</p>
          <p className="mt-1 text-sm opacity-80">
            {error instanceof Error
              ? error.message
              : "The requested data query could not be found."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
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
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-primary">
                  Data Query
                </h1>

                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClass(
                    query.status
                  )}`}
                >
                  {query.status}
                </span>

                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getPriorityClass(
                    query.priority
                  )}`}
                >
                  {query.priority}
                </span>
              </div>

              <p className="mt-1 text-sm text-secondary">
                Review the query details, provide a response, and track
                resolution.
              </p>
            </div>
          </div>
        </div>

        {query.status !== "RESOLVED" && (
          <button
            type="button"
            onClick={() => {
              if (!isEditing) {
                setQuestion(query.question);
                setPriority(query.priority);
                setAssignedToId(query.assignedToId ?? "");
              }
              setIsEditing((current) => !current);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-app bg-card px-4 py-2.5 text-sm font-medium text-primary transition hover:bg-main"
          >
            <Edit3 size={16} />
            {isEditing ? "Cancel Edit" : "Edit Query"}
          </button>
        )}
      </div>

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {actionError}
        </div>
      )}

      {/* Main content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]">
        {/* Query */}
        <div className="space-y-6">
          <section className="rounded-xl border border-app bg-card">
            <div className="flex items-center justify-between border-b border-app px-6 py-4">
              <div>
                <h2 className="text-sm font-semibold text-primary">
                  Query
                </h2>
                <p className="mt-1 text-xs text-secondary">
                  Clinical data clarification
                </p>
              </div>

              {query.priority === "URGENT" && (
                <div className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                  <ShieldAlert size={15} />
                  Urgent priority
                </div>
              )}
            </div>

            <div className="p-6">
              {isEditing ? (
                <div className="space-y-5">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-primary">
                      Question
                    </label>

                    <textarea
                      value={question}
                      onChange={(event) =>
                        setQuestion(event.target.value)
                      }
                      rows={7}
                      className="w-full resize-none rounded-lg border border-app bg-main px-3 py-3 text-sm text-primary outline-none placeholder:text-secondary focus:border-cyan-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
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
                        className="w-full rounded-lg border border-app bg-main px-3 py-2.5 text-sm text-primary outline-none focus:border-cyan-500"
                      >
                        <option value="LOW">Low</option>
                        <option value="NORMAL">Normal</option>
                        <option value="HIGH">High</option>
                        <option value="URGENT">Urgent</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-primary">
                        Assigned To
                      </label>

                      <input
                        value={assignedToId}
                        onChange={(event) =>
                          setAssignedToId(event.target.value)
                        }
                        placeholder="User ID"
                        className="w-full rounded-lg border border-app bg-main px-3 py-2.5 text-sm text-primary outline-none placeholder:text-secondary focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleSaveChanges}
                      disabled={updateDataQuery.isPending}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0B2239] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#123653] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-cyan-600 dark:hover:bg-cyan-500"
                    >
                      <Save size={16} />

                      {updateDataQuery.isPending
                        ? "Saving..."
                        : "Save Changes"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="whitespace-pre-wrap text-sm leading-6 text-primary">
                  {query.question}
                </div>
              )}
            </div>
          </section>

          {/* Response */}
          <section className="rounded-xl border border-app bg-card">
            <div className="border-b border-app px-6 py-4">
              <h2 className="text-sm font-semibold text-primary">
                Response
              </h2>

              <p className="mt-1 text-xs text-secondary">
                Response provided by the assigned reviewer
              </p>
            </div>

            <div className="p-6">
              {query.status === "OPEN" ? (
                <div className="space-y-4">
                  <textarea
                    value={response}
                    onChange={(event) =>
                      setResponse(event.target.value)
                    }
                    rows={6}
                    placeholder="Enter your response to this data query..."
                    className="w-full resize-none rounded-lg border border-app bg-main px-3 py-3 text-sm text-primary outline-none placeholder:text-secondary focus:border-cyan-500"
                  />

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        handleStatusChange("ANSWERED")
                      }
                      disabled={changeDataQueryStatus.isPending}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0B2239] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#123653] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-cyan-600 dark:hover:bg-cyan-500"
                    >
                      <Send size={16} />

                      {changeDataQueryStatus.isPending
                        ? "Submitting..."
                        : "Submit Answer"}
                    </button>
                  </div>
                </div>
              ) : query.response ? (
                <div className="rounded-lg border border-app bg-main p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-primary">
                    {query.response}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-secondary">
                  No response has been recorded.
                </p>
              )}
            </div>
          </section>

          {/* Resolution */}
          {query.status === "ANSWERED" && (
            <section className="rounded-xl border border-app bg-card">
              <div className="border-b border-app px-6 py-4">
                <h2 className="text-sm font-semibold text-primary">
                  Resolution
                </h2>

                <p className="mt-1 text-xs text-secondary">
                  Confirm that the answered query has been resolved.
                </p>
              </div>

              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
                    <CheckCircle2 size={18} />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-primary">
                      Ready for resolution
                    </p>

                    <p className="mt-1 text-xs text-secondary">
                      Mark this query as resolved after reviewing the
                      response.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleStatusChange("RESOLVED")
                  }
                  disabled={changeDataQueryStatus.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <CheckCircle2 size={16} />

                  {changeDataQueryStatus.isPending
                    ? "Resolving..."
                    : "Mark as Resolved"}
                </button>
              </div>
            </section>
          )}

          {/* Audit history */}
          {query.auditLogs && query.auditLogs.length > 0 && (
            <section className="rounded-xl border border-app bg-card">
              <div className="border-b border-app px-6 py-4">
                <h2 className="text-sm font-semibold text-primary">
                  Activity History
                </h2>

                <p className="mt-1 text-xs text-secondary">
                  Recorded actions for this data query
                </p>
              </div>

              <div className="divide-y divide-border-app">
                {query.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex gap-3 px-6 py-4"
                  >
                    <div className="mt-0.5 rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <Clock3 size={15} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-medium text-primary">
                        {log.action}
                      </p>

                      <p className="mt-1 text-xs text-secondary">
                        {formatDateTime(log.timestamp)}
                      </p>

                      {log.reason && (
                        <p className="mt-2 text-sm text-secondary">
                          {log.reason}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Metadata sidebar */}
        <aside className="space-y-4">
          <section className="rounded-xl border border-app bg-card">
            <div className="border-b border-app px-5 py-4">
              <h2 className="text-sm font-semibold text-primary">
                Query Context
              </h2>
            </div>

            <div className="divide-y divid-[vr(--border-app)]">
              <div className="px-5 py-4">
                <p className="text-xs text-secondary">Site</p>
                <p className="mt-1 text-sm font-medium text-primary">
                  {query.site?.name ?? "—"}
                </p>

                {query.site?.city && (
                  <p className="mt-1 text-xs text-secondary">
                    {query.site.city}
                  </p>
                )}
              </div>

              <div className="px-5 py-4">
                <p className="text-xs text-secondary">Participant</p>
                <p className="mt-1 text-sm font-medium text-primary">
                  {query.participant?.participantCode ??
                    query.participant?.name ??
                    "—"}
                </p>
              </div>

              <div className="px-5 py-4">
                <p className="text-xs text-secondary">Visit</p>
                <p className="mt-1 text-sm font-medium text-primary">
                  {query.visit?.id ?? "—"}
                </p>

                {query.visit?.scheduledDate && (
                  <p className="mt-1 text-xs text-secondary">
                    {formatDateTime(query.visit.scheduledDate)}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-app bg-card">
            <div className="border-b border-app px-5 py-4">
              <h2 className="text-sm font-semibold text-primary">
                People
              </h2>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <UserRound size={17} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-secondary">
                    Raised By
                  </p>

                  <p className="mt-1 text-sm font-medium text-primary">
                    {query.raisedBy?.name ?? "—"}
                  </p>

                  {query.raisedBy?.email && (
                    <p className="mt-1 break-all text-xs text-secondary">
                      {query.raisedBy.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <UserRound size={17} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-secondary">
                    Assigned To
                  </p>

                  <p className="mt-1 text-sm font-medium text-primary">
                    {query.assignedTo?.name ?? "Unassigned"}
                  </p>

                  {query.assignedTo?.email && (
                    <p className="mt-1 break-all text-xs text-secondary">
                      {query.assignedTo.email}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-app bg-card">
            <div className="border-b border-app px-5 py-4">
              <h2 className="text-sm font-semibold text-primary">
                Timeline
              </h2>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs text-secondary">Created</p>
                <p className="mt-1 text-sm text-primary">
                  {formatDateTime(query.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-xs text-secondary">
                  Last Updated
                </p>
                <p className="mt-1 text-sm text-primary">
                  {formatDateTime(query.updatedAt)}
                </p>
              </div>

              <div>
                <p className="text-xs text-secondary">
                  Resolved
                </p>
                <p className="mt-1 text-sm text-primary">
                  {formatDateTime(query.resolvedAt)}
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}