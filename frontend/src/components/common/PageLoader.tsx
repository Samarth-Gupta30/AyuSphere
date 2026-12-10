import { useEffect, useState } from "react";

type Props = { delay?: number; label?: string };

export default function PageLoader({ delay = 250, label = "Loading workspace…" }: Props) {
  const [visible, setVisible] = useState(false);

  // Only show the loader if loading takes longer than `delay` ms.
  // This prevents a flicker on fast page loads.
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4"
    >
      <div className="relative h-12 w-12">
        <span className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-slate-700" />
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-teal-600 dark:border-t-teal-400" />
      </div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}