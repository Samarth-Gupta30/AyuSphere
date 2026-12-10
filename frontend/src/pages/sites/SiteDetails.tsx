import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarDays,
  MapPin,
  Pencil,
  ShieldCheck,
  X,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useDeleteSite, useSite } from "../../hooks/useSites";
import StatusBadge from "../../components/common/StatusBadge";

export default function SiteDetails() {
  const { trialId, siteId } = useParams<{
    trialId: string;
    siteId: string;
  }>();

  const navigate = useNavigate();

  const [showDeactivateModal, setShowDeactivateModal] =
    useState(false);

  const [deleteError, setDeleteError] = useState("");

  const {
    data: site,
    isLoading,
    isError,
  } = useSite(siteId || "");

  const deleteMutation = useDeleteSite();

  const handleDeactivate = () => {
    if (!siteId) return;

    setDeleteError("");

    deleteMutation.mutate(siteId, {
      onSuccess: () => {
        setShowDeactivateModal(false);

        navigate(`/trials/${trialId}/sites`, {
          replace: true,
        });
      },

      onError: (error: unknown) => {
        const apiError = error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };

        setDeleteError(
          apiError?.response?.data?.message ||
            "Failed to deactivate this site. Please try again."
        );
      },
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-4 w-28 animate-pulse rounded bg-hover" />

        <div className="rounded-2xl border border-app bg-card p-7 shadow-sm">
          <div className="animate-pulse space-y-4">
            <div className="h-4 w-32 rounded bg-hover" />
            <div className="h-9 w-72 rounded bg-hover" />
            <div className="h-4 w-96 max-w-full rounded bg-hover" />
          </div>
        </div>

        <div className="h-72 animate-pulse rounded-2xl border border-app bg-card" />
      </div>
    );
  }

  if (isError || !site) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/70 p-6 dark:border-red-800 dark:bg-red-950/40">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-red-100 p-3 text-red-600 dark:bg-red-900/50 dark:text-red-300">
            <Building2 size={20} />
          </div>

          <div>
            <h2 className="font-bold text-red-900 dark:text-red-200">
              Unable to load site
            </h2>

            <p className="mt-1 text-sm text-red-700 dark:text-red-300">
              The requested clinical site could not be retrieved.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-7">
        {/* Back */}
        <button
          type="button"
          onClick={() =>
            navigate(`/trials/${trialId}/sites`)
          }
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-cyan-700 transition hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200"
        >
          <ArrowLeft size={14} />
          Back to Sites
        </button>

        {/* Header */}
        <section className="rounded-2xl border border-app bg-card p-6 shadow-sm md:p-7">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="flex items-start gap-4">
              <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B2239] text-white sm:flex">
                <Building2 size={23} />
              </div>

              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300">
                  Clinical Site
                </p>

                <h1 className="mt-1 text-2xl font-black tracking-tight text-primary md:text-3xl">
                  {site.name}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin
                      size={14}
                      className="text-cyan-700 dark:text-cyan-300"
                    />
                    {site.city}
                  </span>

                  {site.address && (
                    <>
                      <span className="hidden text-muted sm:inline">
                        •
                      </span>

                      <span>{site.address}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={site.status} />

              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/trials/${trialId}/sites/${siteId}/edit`
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-2.5 text-xs font-bold text-cyan-700 shadow-sm transition hover:bg-cyan-100 dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-300 dark:hover:bg-cyan-900/40"
              >
                <Pencil size={14} />
                Edit Site
              </button>

              {site.status !== "INACTIVE" && (
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError("");
                    setShowDeactivateModal(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-card px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  <X size={14} />
                  Deactivate
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Information */}
        <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
          <div className="border-b border-subtle bg-hover px-6 py-5 md:px-7">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
                <ShieldCheck size={18} />
              </div>

              <div>
                <h2 className="text-sm font-extrabold text-primary">
                  Site information
                </h2>

                <p className="mt-0.5 text-xs text-secondary">
                  Registered details and operational status for this
                  research location.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-x-8 gap-y-7 p-6 md:grid-cols-2 md:p-7">
            <Info
              icon={Building2}
              label="Site name"
              value={site.name}
            />

            <Info
              icon={MapPin}
              label="City"
              value={site.city}
            />

            <Info
              icon={MapPin}
              label="Address"
              value={site.address || "Not specified"}
            />

            <Info
              icon={ShieldCheck}
              label="Current status"
              value={site.status}
            />

            <Info
              icon={CalendarDays}
              label="Created"
              value={new Date(
                site.createdAt
              ).toLocaleDateString()}
            />

            <Info
              icon={CalendarDays}
              label="Last updated"
              value={new Date(
                site.updatedAt
              ).toLocaleDateString()}
            />
          </div>
        </section>
      </div>

      {/* Deactivate Confirmation Modal */}
      {showDeactivateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-app bg-card shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-subtle p-6">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-red-50 p-2.5 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  <AlertTriangle size={20} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-primary">
                    Deactivate Site?
                  </h2>

                  <p className="mt-1 text-sm text-secondary">
                    This will mark the clinical site as inactive.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowDeactivateModal(false)}
                disabled={deleteMutation.isPending}
                className="rounded-lg p-1.5 text-muted transition hover:bg-hover hover:text-secondary"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950/40">
                <p className="text-sm leading-6 text-amber-800 dark:text-amber-300">
                  <span className="font-bold">
                    {site.name}
                  </span>{" "}
                  will no longer be considered an active clinical
                  site. Existing records associated with this site
                  will remain in the system.
                </p>
              </div>

              {deleteError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
                  {deleteError}
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-subtle p-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowDeactivateModal(false)}
                disabled={deleteMutation.isPending}
                className="rounded-xl border border-app bg-card px-5 py-2.5 text-sm font-semibold text-secondary transition hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeactivate}
                disabled={deleteMutation.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteMutation.isPending
                  ? "Deactivating..."
                  : "Deactivate Site"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Building2;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 rounded-lg bg-hover p-2 text-cyan-700 dark:text-cyan-300">
        <Icon size={16} />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-black uppercase tracking-[0.14em] text-muted">
          {label}
        </p>

        <p className="mt-1.5 wrap-break-words text-sm font-bold text-primary">
          {value}
        </p>
      </div>
    </div>
  );
}