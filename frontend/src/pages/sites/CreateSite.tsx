import { Building2, MapPin, ArrowLeft, Save } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useCreateSite } from "../../hooks/useSites";
import type { SiteStatus } from "../../api/site.api";

export default function CreateSite() {
  const { trialId } = useParams<{ trialId: string }>();
  const navigate = useNavigate();

  const createSite = useCreateSite();

  const [form, setForm] = useState({
    name: "",
    city: "",
    address: "",
    status: "PLANNED" as SiteStatus,
  });

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!trialId || !form.name.trim() || !form.city.trim()) {
      return;
    }

    try {
      await createSite.mutateAsync({
        trialId,
        name: form.name.trim(),
        city: form.city.trim(),
        address: form.address.trim() || undefined,
        status: form.status,
      });

      navigate(`/trials/${trialId}/sites`);
    } catch (error) {
      console.error(error);
    }
  }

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
            A valid trial is required to create a clinical site.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      {/* Header */}
      <section>
        <button
          type="button"
          onClick={() => navigate(`/trials/${trialId}/sites`)}
          className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-cyan-700 transition hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200"
        >
          <ArrowLeft size={14} />
          Back to Sites
        </button>

        <div className="flex items-start gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0B2239] text-white sm:flex">
            <Building2 size={21} />
          </div>

          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300">
              Site Registry
            </p>

            <h1 className="mt-1 text-2xl font-black tracking-tight text-primary md:text-3xl">
              Add clinical site
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">
              Register a participating research location for this clinical
              trial.
            </p>
          </div>
        </div>
      </section>

      {/* Form */}
      <section className="overflow-hidden rounded-2xl border border-app bg-card shadow-sm">
        <div className="border-b border-subtle bg-hover px-6 py-5 md:px-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300">
              <MapPin size={18} />
            </div>

            <div>
              <h2 className="text-sm font-extrabold text-primary">
                Site information
              </h2>

              <p className="mt-0.5 text-xs text-secondary">
                Provide the core details for this research location.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-7">
          <div className="grid gap-5 md:grid-cols-2">
            <Field
              label="Site name"
              required
              value={form.name}
              onChange={(value) => update("name", value)}
              placeholder="AIIA Research Centre"
            />

            <Field
              label="City"
              required
              value={form.city}
              onChange={(value) => update("city", value)}
              placeholder="Kanpur"
            />

            <div className="md:col-span-2">
              <Field
                label="Address"
                value={form.address}
                onChange={(value) => update("address", value)}
                placeholder="Full site address"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-secondary">
                Initial status
              </label>

              <select
                value={form.status}
                onChange={(e) => update("status", e.target.value)}
                className="field-input"
              >
                <option value="PLANNED">Planned</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>

              <p className="mt-2 text-xs text-muted">
                The site can be activated or deactivated later according to
                trial operations.
              </p>
            </div>
          </div>

          {createSite.isError && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/40">
              <p className="text-sm font-bold text-red-700 dark:text-red-300">
                Could not create the site.
              </p>

              <p className="mt-1 text-xs leading-relaxed text-red-600 dark:text-red-300">
                Check your trial access and verify the site details before
                trying again.
              </p>
            </div>
          )}

          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-subtle pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate(`/trials/${trialId}/sites`)}
              className="rounded-xl border border-app bg-card px-5 py-2.5 text-sm font-bold text-secondary transition hover:bg-hover"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                createSite.isPending ||
                !form.name.trim() ||
                !form.city.trim()
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#123653] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={16} />

              {createSite.isPending ? "Creating..." : "Create Site"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-secondary">
        {label}

        {required && (
          <span className="ml-1 text-red-500 dark:text-red-400">*</span>
        )}
      </label>

      <input
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="field-input"
      />
    </div>
  );
}