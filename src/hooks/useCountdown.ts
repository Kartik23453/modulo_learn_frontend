import { useState, useEffect } from "react";
import { getCountdownParts, type CountdownParts } from "../utils/analytics";

export function useCountdown(targetDate: string | null): CountdownParts | null {
  const [parts, setParts] = useState<CountdownParts | null>(() =>
    targetDate ? getCountdownParts(targetDate) : null,
  );

  useEffect(() => {
    if (!targetDate) {
      setParts(null);
      return;
    }
    const tick = () => setParts(getCountdownParts(targetDate));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  return parts;
}
