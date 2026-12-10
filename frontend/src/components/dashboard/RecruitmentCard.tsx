interface RecruitmentCardProps {
  target: number;
  enrolled: number;
  completed: number;
  withdrawn: number;
  percentage: number;
}

export default function RecruitmentCard({
  target,
  enrolled,
  completed,
  withdrawn,
  percentage,
}: RecruitmentCardProps) {
  const safePercentage = Math.min(
    Math.max(percentage, 0),
    100
  );

  return (
    <div
      className="
        rounded-2xl
        border border-app
        bg-card
        p-6
        shadow-sm
        transition-colors
      "
    >
      <div className="flex items-center justify-between">
        <div>
          <p
            className="
              text-xs
              font-semibold
              uppercase
              tracking-wider
              text-muted
            "
          >
            Recruitment
          </p>

          <h3
            className="
              mt-1
              text-lg
              font-bold
              text-primary
            "
          >
            Participant enrollment
          </h3>
        </div>

        <div className="text-right">
          <p className="text-2xl font-bold text-teal-500">
            {percentage}%
          </p>

          <p className="text-xs text-muted">
            of target
          </p>
        </div>
      </div>


      {/* Progress bar */}
      <div
        className="
          mt-6
          h-3
          overflow-hidden
          rounded-full
          bg-hover
        "
      >
        <div
          className="
            h-full
            rounded-full
            bg-linear-to-r
            from-[#171A1F]
            to-[#D36B3A]
            transition-all
          "
          style={{
            width: `${safePercentage}%`,
          }}
        />
      </div>


      {/* Metrics */}
      <div className="mt-5 grid grid-cols-3 gap-3">
        <Metric
          label="Enrolled"
          value={enrolled}
        />

        <Metric
          label="Completed"
          value={completed}
          green
        />

        <Metric
          label="Withdrawn"
          value={withdrawn}
          red
        />
      </div>


      {/* Target */}
      <p className="mt-4 text-xs text-muted">
        Target:{" "}
        <span className="font-semibold text-secondary">
          {target}
        </span>{" "}
        participants
      </p>
    </div>
  );
}


function Metric({
  label,
  value,
  green = false,
  red = false,
}: {
  label: string;
  value: number;
  green?: boolean;
  red?: boolean;
}) {
  const box = green
    ? "bg-emerald-50 dark:bg-emerald-950/40"
    : red
      ? "bg-red-50 dark:bg-red-950/40"
      : "bg-hover";

  const labelColor = green
    ? "text-emerald-600 dark:text-emerald-400"
    : red
      ? "text-red-500 dark:text-red-400"
      : "text-muted";

  const valueColor = green
    ? "text-emerald-700 dark:text-emerald-300"
    : red
      ? "text-red-600 dark:text-red-400"
      : "text-primary";

  return (
    <div
      className={`rounded-xl p-3 ${box}`}
    >
      <p
        className={`text-xs ${labelColor}`}
      >
        {label}
      </p>

      <p
        className={`mt-1 text-lg font-bold ${valueColor}`}
      >
        {value}
      </p>
    </div>
  );
}