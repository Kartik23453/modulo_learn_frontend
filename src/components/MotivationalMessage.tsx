import { useMemo } from "react";
import { getMotivationalMessage, getGraffitiMessage } from "../utils/messages";

interface MotivationalMessageProps {
  percentage: number;
  status: string;
}

export default function MotivationalMessage({
  percentage,
  status,
}: MotivationalMessageProps) {
  const [entry, graffiti] = useMemo(() => {
    const msg = getMotivationalMessage(percentage, status);
    const g = getGraffitiMessage(percentage);
    return [msg, g];
  }, [percentage, status]);

  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold text-[#6366f1]/60 dark:text-primary/60 tracking-widest uppercase font-label-caps">
        {graffiti}
      </span>
      <p className="text-sm text-on-surface-variant dark:text-on-surface-variant/80 leading-relaxed transition-opacity duration-300">
        {entry.message}
      </p>
    </div>
  );
}
