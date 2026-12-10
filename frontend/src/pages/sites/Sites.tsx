import {
  Building2,
  MapPin,
  Plus,
  ArrowLeft,
  Users,
  ChevronRight,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { useSites } from "../../hooks/useSites";
import StatusBadge from "../../components/common/StatusBadge";

export default function Sites() {
  const { trialId } = useParams<{ trialId: string }>();
  const navigate = useNavigate();

  const {
    data: sites,
    isLoading,
    isError,
    error,
  } = useSites(trialId || "");

  if (!trialId) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-card p-7 text-center shadow-sm dark:border-red-800">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
            <Building2 size={22} />
          </div>

          <h2 className="mt-4 text-lg font-bold text-primary">
            Invalid trial
          </h2>

          <p className="mt-1 text-sm text-secondary">
            A valid trial is required to view clinical sites.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-4 w-28 rounded bg-hover" />
          <div className="mt-3 h-8 w-52 rounded bg-hover" />
          <div className="mt-2 h-4 w-80 rounded bg-hover" />
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-2xl border border-app bg-card"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/70 p-6 dark:border-red-800 dark:bg-red-950/40">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-red-100 p-3 text-red-600 dark:bg-red-900/50 dark:text-red-300">
            <Building2 size={20} />
          </div>

          <div>
            <h2 className="font-bold text-red-900 dark:text-red-200">
              Failed to load clinical sites
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-red-700 dark:text-red-300">
              {error instanceof Error
                ? error.message
                : "Unable to retrieve site information."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const siteList = sites ?? [];

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="rounded-2xl border border-app bg-card p-6 shadow-sm md:p-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <button
              type="button"
              onClick={() => navigate(`/trials/${trialId}`)}
              className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-cyan-700 transition hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200"
            >
              <ArrowLeft size={14} />
              Back to Trial
            </button>

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300">
              <Building2 size={14} />
              Clinical Operations
            </div>

            <h1 className="mt-2 text-2xl font-black tracking-tight text-primary md:text-3xl">
              Trial Sites
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">
              Manage participating research locations and monitor their
              operational status throughout the trial.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(`/trials/${trialId}/sites/create`)
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#123653] focus:outline-none focus:ring-2 focus:ring-cyan-600/30"
          >
            <Plus size={17} />
            Add Site
          </button>
        </div>
      </section>

      {/* Summary */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
            Site Registry
          </p>

          <h2 className="mt-1 text-lg font-bold text-primary">
            Participating locations
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-app bg-card px-3.5 py-2 text-xs font-bold text-secondary shadow-sm">
          <Building2
            size={14}
            className="text-cyan-700 dark:text-cyan-300"
          />

          {siteList.length}{" "}
          {siteList.length === 1 ? "Site" : "Sites"}
        </div>
      </section>

      {/* Empty state */}
      {siteList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-app bg-card px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
            <Building2 size={25} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-primary">
            No clinical sites registered
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-secondary">
            Add the first participating research location to begin managing
            site-level trial operations.
          </p>

          <button
            type="button"
            onClick={() =>
              navigate(`/trials/${trialId}/sites/create`)
            }
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0E7490] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0B6075]"
          >
            <Plus size={16} />
            Add First Site
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {siteList.map((site) => (
            <article
              key={site.id}
              className="group rounded-2xl border border-app bg-card p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-(--color-text-muted)] hover:shadow-md"
            >
              {/* Card header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B2239] text-white">
                    <Building2 size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-[0.14em] text-muted">
                      Clinical Site
                    </p>

                    <h3 className="mt-1 truncate text-base font-extrabold text-primary">
                      {site.name}
                    </h3>
                  </div>
                </div>

                <StatusBadge status={site.status} />
              </div>

              {/* Location */}
              <div className="mt-5 rounded-xl border border-subtle bg-hover p-3.5">
                <div className="flex items-start gap-2.5">
                  <MapPin
                    size={16}
                    className="mt-0.5 shrink-0 text-cyan-700 dark:text-cyan-300"
                  />

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Location
                    </p>

                    <p className="mt-1 text-sm font-semibold text-primary">
                      {site.location || "Location not specified"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Investigator */}
              {site.investigator && (
                <div className="mt-4 flex items-center gap-2 text-sm text-secondary">
                  <Users size={15} className="text-muted" />

                  <span>
                    Investigator:{" "}
                    <span className="font-semibold text-primary">
                      {site.investigator}
                    </span>
                  </span>
                </div>
              )}

              {/* Recruitment */}
              {site.recruitmentTarget !== null &&
                site.recruitmentTarget !== undefined && (
                  <div className="mt-4 border-t border-subtle pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-secondary">
                        Recruitment Target
                      </span>

                      <span className="text-lg font-black text-primary">
                        {site.recruitmentTarget}
                      </span>
                    </div>
                  </div>
                )}

              {/* Action */}
              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/trials/${trialId}/sites/${site.id}`
                  )
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-app bg-card px-4 py-2.5 text-sm font-bold text-primary transition hover:border-cyan-600 hover:bg-cyan-50 hover:text-cyan-700 dark:hover:border-cyan-800 dark:hover:bg-cyan-950/40 dark:hover:text-cyan-300"
              >
                View Site
                <ChevronRight size={15} />
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}