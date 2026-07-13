import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { courses as coursesApi, type CourseProgress } from "../../api/courses";
import ProgressRing from "../../components/ProgressRing";
import CountdownTimer from "../../components/CountdownTimer";
import MotivationalMessage from "../../components/MotivationalMessage";
import PaceTracker from "../../components/PaceTracker";

interface StoredLecture {
  title: string;
  duration: number;
}

interface StoredCourse {
  title: string;
  url?: string;
  thumbnail?: string;
  lectures: StoredLecture[];
}

export default function Widget() {
  const { courseId } = useParams<{ courseId: string }>();

  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get("token");
    const urlUid = params.get("uid");

    const token = urlToken || localStorage.getItem("token");
    const uid = urlUid || localStorage.getItem("uid");

    if (!token || !uid || !courseId) {
      setError("Authentication required");
      setLoading(false);
      return;
    }

    Promise.all([
      coursesApi.progress(courseId, token),
      new Promise<StoredCourse | null>((resolve) => {
        try {
          const raw = localStorage.getItem(`course_${courseId}`);
          resolve(raw ? JSON.parse(raw) : null);
        } catch {
          resolve(null);
        }
      }),
    ])
      .then(([p]) => {
        setProgress(p);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load course");
      })
      .finally(() => setLoading(false));
  }, [courseId]);

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-3">
          <span className="material-symbols-outlined animate-spin text-[#6366f1] text-3xl">progress_activity</span>
          <p className="text-xs text-on-surface-variant/50">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !progress) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-transparent p-4">
        <div className="text-center">
          <span className="material-symbols-outlined text-4xl text-red-400 mb-2">error_outline</span>
          <p className="text-sm text-on-surface-variant">{error || "Course not found"}</p>
        </div>
      </div>
    );
  }

  const pct = progress.percentage;
  const completed = progress.completedLectures;
  const total = progress.totalLectures;
  const deadline = progress.deadline;

  return (
    <div className="min-h-dvh flex items-center justify-center bg-transparent p-4">
      <div className="glass-panel rounded-2xl p-5 w-full max-w-[600px] shadow-lg dark:shadow-2xl">
        <div className="flex flex-row items-center gap-5">
          <div className="flex-shrink-0">
            <ProgressRing percentage={pct} size={100} strokeWidth={6} />
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <h1 className="text-base font-bold text-on-surface dark:text-heading truncate">
                {progress.courseTitle}
              </h1>
              <span className="tabular-nums text-xs font-semibold text-on-surface dark:text-heading whitespace-nowrap">
                {pct}%
              </span>
            </div>

            <CountdownTimer deadline={deadline} />

            <div className="flex items-center gap-3 text-xs text-on-surface-variant/60 dark:text-on-surface-variant/50">
              <span className="tabular-nums">{completed}/{total} lectures</span>
              <span className="text-on-surface-variant/30">|</span>
              <PaceTracker
                completed={completed}
                total={total}
                deadline={deadline}
              />
            </div>

            <MotivationalMessage
              percentage={pct}
              status={
                deadline
                  ? (new Date(deadline).getTime() - Date.now()) / 86400000 < 0
                    ? "behind"
                    : "on_track"
                  : "on_track"
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
