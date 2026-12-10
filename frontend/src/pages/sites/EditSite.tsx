import { type FormEvent, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useSite, useUpdateSite } from "../../hooks/useSites";
import type { SiteStatus, UpdateSiteData } from "../../api/site.api";

const statuses: SiteStatus[] = ["PLANNED", "ACTIVE", "INACTIVE"];

export default function EditSite() {
  const { trialId, siteId } = useParams<{
    trialId: string;
    siteId: string;
  }>();

  const navigate = useNavigate();

  const {
    data: site,
    isLoading,
    isError,
  } = useSite(siteId ?? "");

  const updateMutation = useUpdateSite();

  const [form, setForm] = useState<UpdateSiteData | null>(null);

  const [error, setError] = useState("");

  const formValues: UpdateSiteData = form ?? {
    name: site?.name ?? "",
    city: site?.city ?? "",
    address: site?.address ?? "",
    status: site?.status ?? "PLANNED",
  };

  const handleChange = (
    field: keyof UpdateSiteData,
    value: string
  ) => {
    setForm((prev) => ({
      ...formValues,
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!siteId || !site) return;

    setError("");

    if (!formValues.name?.trim()) {
      setError("Site name is required.");
      return;
    }

    if (!formValues.city?.trim()) {
      setError("City is required.");
      return;
    }

    updateMutation.mutate(
      {
        siteId,
        data: {
          name: formValues.name.trim(),
          city: formValues.city.trim(),
          address: formValues.address?.trim() || undefined,
          status: formValues.status,
        },
      },
      {
        onSuccess: () => {
          navigate(
            `/trials/${trialId}/sites/${siteId}`,
            { replace: true }
          );
        },
        onError: (err: unknown) => {
          setError(
            err instanceof Error
              ? err.message || "Failed to update site. Please try again."
              : "Failed to update site. Please try again."
          );
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="text-sm text-secondary">
          Loading site...
        </div>
      </div>
    );
  }

  if (isError || !site) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-800 dark:bg-red-950/40">
        <p className="font-medium text-red-700 dark:text-red-300">
          Failed to load site.
        </p>

        <Link
          to={`/trials/${trialId}/sites`}
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200"
        >
          <ArrowLeft size={16} />
          Back to Sites
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            to={`/trials/${trialId}/sites/${siteId}`}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-cyan-700 dark:hover:text-cyan-300"
          >
            <ArrowLeft size={16} />
            Back to Site
          </Link>

          <h1 className="text-2xl font-semibold tracking-tight text-primary">
            Edit Site
          </h1>

          <p className="mt-1 text-sm text-secondary">
            Update the operational details of this trial site.
          </p>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-app bg-card p-6 shadow-sm"
      >
        <div className="grid gap-6 sm:grid-cols-2">
          {/* Site Name */}
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-secondary">
              Site Name
            </label>

            <input
              type="text"
              value={form?.name ?? ""}
              onChange={(e) =>
                handleChange("name", e.target.value)
              }
              placeholder="Enter site name"
              className="field-input"
            />
          </div>

          {/* City */}
          <div>
            <label className="mb-2 block text-sm font-medium text-secondary">
              City
            </label>

            <input
              type="text"
              value={form?.city ?? ""}
              onChange={(e) =>
                handleChange("city", e.target.value)
              }
              placeholder="Enter city"
              className="field-input"
            />
          </div>

          {/* Status */}
          <div>
            <label className="mb-2 block text-sm font-medium text-secondary">
              Status
            </label>

            <select
              value={form?.status ?? ""}
              onChange={(e) =>
                handleChange(
                  "status",
                  e.target.value as SiteStatus
                )
              }
              className="field-input"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          {/* Address */}
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-secondary">
              Address
            </label>

            <textarea
              value={form?.address ?? ""}
              onChange={(e) =>
                handleChange("address", e.target.value)
              }
              placeholder="Enter site address"
              rows={4}
              className="field-input resize-none"
            />
          </div>
        </div>

        {/* Read-only information */}
        <div className="mt-6 rounded-xl border border-subtle bg-hover p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Site Information
          </p>

          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted">Site ID</p>

              <p className="mt-1 break-all text-sm font-medium text-primary">
                {site.id}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Trial ID</p>

              <p className="mt-1 break-all text-sm font-medium text-primary">
                {site.trialId}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Investigator</p>

              <p className="mt-1 text-sm font-medium text-primary">
                {site.investigator || "Not assigned"}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">
                Recruitment Target
              </p>

              <p className="mt-1 text-sm font-medium text-primary">
                {site.recruitmentTarget ?? "Not set"}
              </p>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-subtle pt-6 sm:flex-row sm:justify-end">
          <Link
            to={`/trials/${trialId}/sites/${siteId}`}
            className="inline-flex items-center justify-center rounded-xl border border-app bg-card px-5 py-2.5 text-sm font-medium text-secondary transition hover:bg-hover"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#123452] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={16} />

            {updateMutation.isPending
              ? "Saving..."
              : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}