import { calculateRequiredPace, calculateCurrentPace, getTrackStatus } from "../utils/analytics";
import type { TrackStatus } from "../utils/analytics";

interface PaceTrackerProps {
  completed: number;
  total: number;
  deadline: string | null;
}

const STATUS_CONFIG: Record<TrackStatus, { label: string; color: string }> = {
  on_track: {
    label: "ON TRACK",
    color: "text-green-700 dark:text-green-400 bg-green-500/20 dark:bg-green-500/10 border-green-500/20",
  },
  behind: {
    label: "BEHIND",
    color: "text-red-600 dark:text-red-400 bg-red-500/20 dark:bg-red-500/10 border-red-500/20",
  },
};

export default function PaceTracker({
  completed,
  total,
  deadline,
}: PaceTrackerProps) {
  const required = deadline ? calculateRequiredPace(completed, total, deadline) : null;
  const current = calculateCurrentPace(completed);
  const status = getTrackStatus(required, current);
  const cfg = STATUS_CONFIG[status];

  return (
    <div className="flex items-center gap-4 text-xs">
      <div className="flex items-center gap-2">
        <span className="text-on-surface-variant/50 dark:text-on-surface-variant/40 font-label-caps tracking-wider">
          Pace:
        </span>
        <span className="tabular-nums font-semibold text-on-surface dark:text-heading">
          {current.toFixed(1)}/d
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-on-surface-variant/50 dark:text-on-surface-variant/40 font-label-caps tracking-wider">
          Need:
        </span>
        <span className="tabular-nums font-semibold text-on-surface dark:text-heading">
          {required !== null ? `${required.toFixed(1)}/d` : "—"}
        </span>
      </div>
      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${cfg.color}`}>
        {cfg.label}
      </span>
    </div>
  );
}
