import {
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import BrandMark from "./BrandMark";

export default function AuthShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-page text-primary lg:grid lg:grid-cols-[1.05fr_.95fr]">
      {/* Desktop brand panel */}
      <aside className="relative hidden overflow-hidden bg-[#0B2239] lg:block">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative flex min-h-screen flex-col justify-between p-12 xl:p-16">
          <BrandMark dark />

          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
              <ShieldCheck
                size={14}
                className="text-cyan-300"
              />

              <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-cyan-200">
                Clinical research infrastructure
              </span>
            </div>

            <h2 className="text-5xl font-black leading-[1.02] tracking-tighter text-white xl:text-6xl">
              One operating layer for every trial decision.
            </h2>

            <p className="mt-6 max-w-lg text-sm leading-7 text-slate-400">
              Studies, sites, participants, monitoring, deviations, data
              queries and safety events — connected through one structured,
              auditable workflow.
            </p>

            <div className="mt-8 grid gap-3">
              <TrustPoint text="Role-based clinical operations" />
              <TrustPoint text="Connected trial lifecycle" />
              <TrustPoint text="Traceable operational history" />
            </div>

            <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300">
              Built for traceability

              <ArrowUpRight
                size={14}
                className="text-cyan-300"
              />
            </div>
          </div>

          <div>
            <div className="mb-3 h-px w-16 bg-cyan-500/40" />

            <p className="text-xs text-slate-500">
              AIIA CTMS · Clinical Trial Management System
            </p>
          </div>
        </div>
      </aside>

      {/* Auth content */}
      <main className="flex min-h-screen items-center justify-center bg-page p-5 sm:p-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandMark />
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}

function TrustPoint({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/10">
        <CheckCircle2
          size={14}
          className="text-cyan-300"
        />
      </div>

      <span className="text-xs font-semibold text-slate-300">
        {text}
      </span>
    </div>
  );
}