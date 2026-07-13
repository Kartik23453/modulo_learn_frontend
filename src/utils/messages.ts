export interface MessageEntry {
  message: string;
}

const STAGE_MESSAGES: Record<string, MessageEntry[]> = {
  early: [
    { message: "The hardest step is to start." },
    { message: "Every expert was once a beginner." },
    { message: "Momentum builds one lecture at a time." },
  ],
  mid: [
    { message: "You're already ahead of most learners." },
    { message: "Consistency beats intensity." },
    { message: "Stacking knowledge, one module at a time." },
  ],
  near: [
    { message: "Don't stop now. You're almost there." },
    { message: "The finish line is in sight." },
    { message: "Final push — this is where growth happens." },
  ],
  behind: [
    { message: "Future you is watching." },
    { message: "Time to close the gap." },
    { message: "Pivot. Reset. Execute." },
  ],
  complete: [
    { message: "Knowledge depot initialized." },
    { message: "Course complete. What's next?" },
    { message: "Another brick in the wall of knowledge." },
  ],
};

export function getMotivationalMessage(
  percentage: number,
  status: string,
): MessageEntry {
  if (percentage >= 100) return pickRandom(STAGE_MESSAGES.complete);
  if (status === "behind") return pickRandom(STAGE_MESSAGES.behind);
  if (percentage >= 80) return pickRandom(STAGE_MESSAGES.near);
  if (percentage >= 20) return pickRandom(STAGE_MESSAGES.mid);
  return pickRandom(STAGE_MESSAGES.early);
}

export function getGraffitiMessage(percentage: number): string {
  if (percentage >= 100) return "COMPLETE";
  if (percentage >= 80) return "FINAL_PUSH";
  if (percentage >= 50) return "HALFWAY";
  if (percentage >= 20) return "BUILDING";
  return "INITIALIZING";
}

function pickRandom(arr: MessageEntry[]): MessageEntry {
  return arr[Math.floor(Math.random() * arr.length)];
}
