export interface CountdownParts {
  months: number;
  weeks: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function getCountdownParts(targetDate: string): CountdownParts | null {
  const diff = new Date(targetDate).getTime() - Date.now();
  if (diff <= 0) return null;
  const totalDays = Math.floor(diff / 86400000);
  const months = Math.floor(totalDays / 30);
  const weeks = Math.floor((totalDays % 30) / 7);
  const days = totalDays % 7;
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { months, weeks, days, hours, minutes, seconds };
}

export function calculateRequiredPace(
  completed: number,
  total: number,
  deadline: string,
): number | null {
  const remainingDays = (new Date(deadline).getTime() - Date.now()) / 86400000;
  if (remainingDays <= 0) return null;
  return Math.max(0, (total - completed) / remainingDays);
}

export function calculateCurrentPace(
  completed: number,
): number {
  return completed;
}

export type TrackStatus = "on_track" | "behind";

export function getTrackStatus(
  required: number | null,
  current: number,
): TrackStatus {
  if (required === null) return "on_track";
  return current >= required ? "on_track" : "behind";
}

export function forecastCompletion(
  completed: number,
  total: number,
): Date | null {
  if (completed <= 0) return null;
  const pace = completed;
  if (pace <= 0) return null;
  const remaining = total - completed;
  const estimatedDays = remaining / pace;
  const forecast = new Date();
  forecast.setDate(forecast.getDate() + Math.ceil(estimatedDays));
  return forecast;
}

export function formatDuration(seconds: number): string {
  if (seconds <= 0) return "0m";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function getTotalDuration(lectures: { duration?: number }[]): number {
  return lectures.reduce((sum, l) => sum + (l.duration ?? 0), 0);
}

export function getCompletedDuration(
  lectures: { duration?: number }[],
  completedCount: number,
): number {
  return lectures.slice(0, completedCount).reduce((sum, l) => sum + (l.duration ?? 0), 0);
}

export function getDaysSinceEnrollment(): number {
  return 1;
}
