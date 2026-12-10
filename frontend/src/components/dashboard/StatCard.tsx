import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  description?: string;
  accent?: "navy" | "teal" | "green" | "amber" | "red";
}

const accents = {
  navy:
    "bg-blue-50 text-[#0F2A43] dark:bg-blue-950/40 dark:text-blue-300",

  teal:
    "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300",

  green:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",

  amber:
    "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",

  red:
    "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
};

export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  accent = "navy",
}: StatCardProps) {
  return (
    <div
      className="
        group
        rounded-2xl
        border border-app
        bg-card
        p-5
        shadow-sm
        transition-all
        hover:-translate-y-0.5
        hover:shadow-md
      "
    >
      <div className="flex items-start justify-between">
        <div>
          <p
            className="
              text-xs
              font-medium
              uppercase
              tracking-wide
              text-muted
            "
          >
            {title}
          </p>

          <p
            className="
              mt-2
              text-3xl
              font-bold
              tracking-tight
              text-primary
            "
          >
            {value}
          </p>

          {description && (
            <p className="mt-1 text-xs text-muted">
              {description}
            </p>
          )}
        </div>

        <div
          className={`
            rounded-xl
            p-3
            transition-transform
            group-hover:scale-105
            ${accents[accent]}
          `}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}