import { useCountdown } from "../hooks/useCountdown";

interface CountdownTimerProps {
  deadline: string | null;
}

export default function CountdownTimer({ deadline }: CountdownTimerProps) {
  const parts = useCountdown(deadline);

  if (!deadline || !parts) {
    return (
      <span className="text-on-surface-variant/50 dark:text-on-surface-variant/40 font-label-sm text-label-sm">
        No deadline set
      </span>
    );
  }

  const segments: { value: number; label: string }[] = [
    { value: parts.months, label: "Mo" },
    { value: parts.weeks, label: "Wk" },
    { value: parts.days, label: "d" },
    { value: parts.hours, label: "h" },
    { value: parts.minutes, label: "m" },
    { value: parts.seconds, label: "s" },
  ];

  return (
    <span className="tabular-nums font-label-sm text-label-sm text-on-surface dark:text-heading">
      {segments
        .filter((s) => s.value > 0 || s.label === "s")
        .map((s, i) => (
          <span key={s.label}>
            {i > 0 && <span className="text-on-surface-variant/40 mx-1">·</span>}
            <span className="font-semibold">{s.value}</span>
            <span className="text-on-surface-variant/60 ml-0.5">{s.label}</span>
          </span>
        ))}
    </span>
  );
}
