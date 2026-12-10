import { Activity } from "lucide-react";

export default function BrandMark({
  dark = false,
}: {
  dark?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`relative flex h-11 w-11 items-center justify-center rounded-2xl shadow-lg ${
          dark
            ? "bg-cyan-500 text-white shadow-cyan-950/30"
            : "bg-[#0B2239] text-cyan-300 shadow-[#0B2239]/20"
        }`}
      >
        <Activity
          size={21}
          strokeWidth={2.5}
        />

        <span
          className={`absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 ${
            dark
              ? "border-[#0B2239] bg-emerald-400"
              : "border-(--color-page) bg-cyan-500"
          }`}
        />
      </div>

      <div>
        <p
          className={`text-sm font-black tracking-[0.16em] ${
            dark
              ? "text-white"
              : "text-primary"
          }`}
        >
          AIIA
        </p>

        <p
          className={`text-[9px] font-bold uppercase tracking-[0.14em] ${
            dark
              ? "text-slate-400"
              : "text-secondary"
          }`}
        >
          Trial operations
        </p>
      </div>
    </div>
  );
}