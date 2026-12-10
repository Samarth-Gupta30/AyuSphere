import {
  CheckCircle,
  Eye,
  FileText,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  useApproveStudy,
  useRejectStudy,
  useResubmitStudy,
  useStudies,
  useSubmitStudy,
} from "../../hooks/useStudies";

import { useAuth } from "../../context/useAuth";
import StatusBadge from "../../components/common/StatusBadge";

export default function Studies() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    data: studies = [],
    isLoading,
    isError,
    refetch,
  } = useStudies();

  const submitMutation = useSubmitStudy();
  const approveMutation = useApproveStudy();
  const rejectMutation = useRejectStudy();
  const resubmitMutation = useResubmitStudy();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [rejectStudyId, setRejectStudyId] =
    useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const filteredStudies = useMemo(() => {
    const query = search.trim().toLowerCase();

    return studies.filter((study) => {
      const matchesSearch =
        !query ||
        study.title.toLowerCase().includes(query) ||
        study.objective.toLowerCase().includes(query) ||
        study.principalInvestigator.name
          .toLowerCase()
          .includes(query) ||
        study.principalInvestigator.email
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        study.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [studies, search, statusFilter]);

  const isAdmin = user?.role === "ADMIN";
  const isCoordinator = user?.role === "COORDINATOR";

  const handleSubmit = async (studyId: string) => {
    try {
      await submitMutation.mutateAsync(studyId);
    } catch (error) {
      console.error(error);
    }
  };

  const handleApprove = async (studyId: string) => {
    try {
      const result = await approveMutation.mutateAsync(studyId);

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
    if (!rejectStudyId || !rejectReason.trim()) {
      return;
    }

    try {
      await rejectMutation.mutateAsync({
        studyId: rejectStudyId,
        reason: rejectReason.trim(),
      });

      setRejectStudyId(null);
      setRejectReason("");
    } catch (error) {
      console.error(error);
    }
  };

  const handleResubmit = async (studyId: string) => {
    try {
      await resubmitMutation.mutateAsync(studyId);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <section className="rounded-2xl border border-app bg-card p-6 shadow-sm md:p-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300">
              <FileText size={14} />
              Protocol Operations
            </div>

            <h1 className="mt-2 text-2xl font-black tracking-tight text-primary md:text-3xl">
              Studies
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">
              Manage clinical study protocols, submissions, reviews, and
              approval workflows.
            </p>
          </div>

          {(isAdmin || isCoordinator) && (
            <button
              type="button"
              onClick={() => navigate("/studies/create")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#123653]"
            >
              <Plus size={17} />
              Create Study
            </button>
          )}
        </div>
      </section>

      {/* TOOLBAR */}
      <section className="rounded-2xl border border-app bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative w-full flex-1">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by study title, objective, or investigator..."
              className="field-input pl-10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="field-input w-full font-semibold md:w-48"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <button
            type="button"
            onClick={() => refetch()}
            className="
              inline-flex
              items-center
              justify-center
              rounded-xl
              border
              border-app
              bg-card
              p-3
              text-secondary
              transition
              hover:bg-hover
              hover:text-primary
            "
            title="Refresh studies"
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </section>

      {/* SUMMARY */}
      {!isLoading && !isError && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-muted">
              Study Registry
            </p>

            <p className="mt-1 text-sm font-bold text-primary">
              {filteredStudies.length}{" "}
              {filteredStudies.length === 1
                ? "study"
                : "studies"}{" "}
              shown
            </p>
          </div>

          {(search || statusFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
              className="text-xs font-bold text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* LOADING */}
      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-2xl border border-app bg-card"
            />
          ))}
        </div>
      )}

      {/* ERROR */}
      {isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50/70 p-6 dark:border-red-800 dark:bg-red-950/40">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-bold text-red-900 dark:text-red-300">
                Failed to load clinical studies
              </h2>

              <p className="mt-1 text-sm text-red-700 dark:text-red-400">
                Please try refreshing the study registry.
              </p>
            </div>

            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* EMPTY */}
      {!isLoading &&
        !isError &&
        filteredStudies.length === 0 && (
          <div className="rounded-2xl border border-dashed border-app bg-card px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
              <Search size={24} />
            </div>

            <h2 className="mt-5 text-lg font-bold text-primary">
              No studies found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-secondary">
              No clinical studies match the current search or status filter.
            </p>

            {(isAdmin ||
              isCoordinator) &&
              !search &&
              statusFilter === "ALL" && (
                <button
                  type="button"
                  onClick={() => navigate("/studies/create")}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-cyan-800 dark:bg-cyan-600 dark:hover:bg-cyan-500"
                >
                  <Plus size={16} />
                  Create First Study
                </button>
              )}
          </div>
        )}

      {/* TABLE */}
      {!isLoading &&
        !isError &&
        filteredStudies.length > 0 && (
          <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
            <div className="border-b border-subtle bg-hover px-6 py-5">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">
                  Clinical Research
                </p>

                <h2 className="mt-1 text-base font-extrabold text-primary">
                  Study protocols
                </h2>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-245 border-collapse text-left">
                <thead>
                  <tr className="border-b border-subtle bg-hover">
                    <th className="px-5 py-3.5 text-[10px] font-black uppercase tracking-wider text-muted">
                      Study
                    </th>

                    <th className="px-5 py-3.5 text-[10px] font-black uppercase tracking-wider text-muted">
                      Investigator
                    </th>

                    <th className="px-5 py-3.5 text-[10px] font-black uppercase tracking-wider text-muted">
                      Participants
                    </th>

                    <th className="px-5 py-3.5 text-[10px] font-black uppercase tracking-wider text-muted">
                      Status
                    </th>

                    <th className="px-5 py-3.5 text-right text-[10px] font-black uppercase tracking-wider text-muted">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-(--color-border-subtle)]">
                  {filteredStudies.map((study) => (
                    <tr
                      key={study.id}
                      className="text-sm transition hover:bg-hover"
                    >
                      <td className="max-w-90 px-5 py-5">
                        <p className="font-extrabold text-primary">
                          {study.title}
                        </p>

                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                          {study.objective}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="font-bold text-secondary">
                          {study.principalInvestigator.name}
                        </p>

                        <p className="mt-0.5 text-xs text-muted">
                          {study.principalInvestigator.email}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <span className="font-extrabold text-primary">
                          {study.targetParticipants}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <StatusBadge status={study.status} />
                      </td>

                      <td className="px-5 py-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <ActionButton
                            title="View study details"
                            onClick={() =>
                              navigate(`/studies/${study.id}`)
                            }
                          >
                            <Eye size={15} />
                          </ActionButton>

                          {isCoordinator &&
                            study.status === "DRAFT" && (
                              <ActionButton
                                title="Submit study"
                                disabled={
                                  submitMutation.isPending
                                }
                                className="
                                  text-cyan-700
                                  hover:bg-cyan-50
                                  dark:text-cyan-300
                                  dark:hover:bg-cyan-950/40
                                "
                                onClick={() =>
                                  handleSubmit(study.id)
                                }
                              >
                                <Send size={15} />
                              </ActionButton>
                            )}

                          {isAdmin &&
                            study.status ===
                              "UNDER_REVIEW" && (
                              <ActionButton
                                title="Approve study"
                                disabled={
                                  approveMutation.isPending
                                }
                                className="
                                  text-emerald-700
                                  hover:bg-emerald-50
                                  dark:text-emerald-300
                                  dark:hover:bg-emerald-950/40
                                "
                                onClick={() =>
                                  handleApprove(study.id)
                                }
                              >
                                <CheckCircle size={15} />
                              </ActionButton>
                            )}

                          {isAdmin &&
                            study.status ===
                              "UNDER_REVIEW" && (
                              <ActionButton
                                title="Reject study"
                                className="
                                  text-red-600
                                  hover:bg-red-50
                                  dark:text-red-400
                                  dark:hover:bg-red-950/40
                                "
                                onClick={() => {
                                  setRejectStudyId(
                                    study.id
                                  );
                                  setRejectReason("");
                                }}
                              >
                                <XCircle size={15} />
                              </ActionButton>
                            )}

                          {isCoordinator &&
                            study.status === "REJECTED" && (
                              <ActionButton
                                title="Resubmit study"
                                disabled={
                                  resubmitMutation.isPending
                                }
                                className="
                                  text-amber-700
                                  hover:bg-amber-50
                                  dark:text-amber-300
                                  dark:hover:bg-amber-950/40
                                "
                                onClick={() =>
                                  handleResubmit(study.id)
                                }
                              >
                                <RotateCcw size={15} />
                              </ActionButton>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

      {/* REJECTION MODAL */}
      {rejectStudyId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-app bg-card shadow-2xl">
            <div className="border-b border-subtle bg-hover px-6 py-5">
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-red-600 dark:text-red-400">
                Protocol Review
              </p>

              <h2 className="mt-1 text-lg font-extrabold text-primary">
                Reject Study
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-secondary">
                Provide the reason that should be recorded with this rejection.
              </p>
            </div>

            <div className="p-6">
              <textarea
                value={rejectReason}
                onChange={(e) =>
                  setRejectReason(e.target.value)
                }
                rows={5}
                autoFocus
                placeholder="Enter rejection reason..."
                className="
                  field-input
                  resize-none
                  rounded-xl
                  p-3.5
                  transition
                  focus:border-red-400
                  focus:ring-4
                  focus:ring-red-100
                  dark:focus:border-red-500
                  dark:focus:ring-red-950/50
                "
              />

              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setRejectStudyId(null);
                    setRejectReason("");
                  }}
                  className="
                    rounded-xl
                    border
                    border-app
                    bg-card
                    px-4
                    py-2.5
                    text-xs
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
                  type="button"
                  onClick={handleReject}
                  disabled={
                    !rejectReason.trim() ||
                    rejectMutation.isPending
                  }
                  className="rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {rejectMutation.isPending
                    ? "Rejecting..."
                    : "Reject Study"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ActionButton({
  children,
  title,
  onClick,
  disabled = false,
  className = "",
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`
        rounded-lg
        border
        border-app
        bg-card
        p-2
        text-secondary
        transition
        hover:bg-hover
        hover:text-primary
        disabled:cursor-not-allowed
        disabled:opacity-40
        ${className}
      `}
    >
      {children}
    </button>
  );
}