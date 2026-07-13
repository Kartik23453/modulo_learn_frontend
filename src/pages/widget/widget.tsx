import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { auth, type LoginResponse } from "../../api/auth";
import { courses as coursesApi, type CourseProgress } from "../../api/courses";
import { useTheme } from "../../context/ThemeContext";
import ProgressRing from "../../components/ProgressRing";
import CountdownTimer from "../../components/CountdownTimer";
import MotivationalMessage from "../../components/MotivationalMessage";
import PaceTracker from "../../components/PaceTracker";

export default function Widget() {
  const { theme, toggle } = useTheme();
  const { courseId } = useParams<{ courseId: string }>();

  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [sessionUid, setSessionUid] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get("token");
    const urlUid = params.get("uid");

    const token = urlToken || localStorage.getItem("token") || sessionToken;
    const uid = urlUid || localStorage.getItem("uid") || sessionUid;

    if (!token || !uid || !courseId) {
      setShowLogin(true);
      setLoading(false);
      return;
    }

    coursesApi.progress(courseId, token)
      .then(setProgress)
      .catch((err) => {
        if (err.message?.includes("401") || err.message?.includes("token") || err.message?.includes("expired")) {
          setShowLogin(true);
        } else {
          setError(err instanceof Error ? err.message : "Failed to load course");
        }
      })
      .finally(() => setLoading(false));
  }, [courseId, sessionToken, sessionUid]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res: LoginResponse = await auth.login({ email, password });
      setSessionToken(res.token);
      setSessionUid(res.uid);
      setShowLogin(false);
      setLoading(true);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#f8f9ff] dark:bg-[#15161F]">
        <div className="flex flex-col items-center gap-3">
          <span className="material-symbols-outlined animate-spin text-[#6366f1] text-3xl">progress_activity</span>
          <p className="text-xs text-on-surface-variant/50">Loading...</p>
        </div>
      </div>
    );
  }

  if (showLogin) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#f8f9ff] dark:bg-[#15161F] p-4">
        <div className="glass-panel rounded-2xl p-6 w-full max-w-sm relative">
          <button
            onClick={toggle}
            className="absolute bottom-3 right-3 size-8 rounded-full flex items-center justify-center text-on-surface-variant/40 hover:text-[#6366f1] hover:bg-white/50 dark:hover:bg-white/5 transition-all cursor-pointer"
            aria-label="Toggle theme"
          >
            <span className="material-symbols-outlined text-lg">
              {theme === "light" ? "dark_mode" : "light_mode"}
            </span>
          </button>
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center size-12 rounded-xl bg-[#6366f1]/10 dark:bg-[#6366f1]/20 mb-3">
              <span className="material-symbols-outlined text-[#6366f1] text-2xl">lock</span>
            </div>
            <h2 className="text-base font-bold text-on-surface dark:text-heading">Authentication Required</h2>
            <p className="text-xs text-on-surface-variant/70 mt-1">Sign in to view your course widget</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="neu-pressed dark:neumorphic-well rounded-xl flex items-center px-3 py-1 group">
              <span className="material-symbols-outlined text-outline group-focus-within:text-primary mr-2 text-lg transition-colors">alternate_email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="bg-transparent border-none focus:ring-0 w-full py-2.5 px-1 text-sm text-on-surface placeholder:text-outline/60 outline-none"
                required
              />
            </div>

            <div className="neu-pressed dark:neumorphic-well rounded-xl flex items-center px-3 py-1 group">
              <span className="material-symbols-outlined text-outline group-focus-within:text-primary mr-2 text-lg transition-colors">lock</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="bg-transparent border-none focus:ring-0 w-full py-2.5 px-1 text-sm text-on-surface placeholder:text-outline/60 outline-none"
                required
              />
            </div>

            {authError && (
              <div className="flex items-center gap-1.5 px-1 text-xs text-red-600 dark:text-red-400">
                <span className="material-symbols-outlined text-sm">error_outline</span>
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-primary text-on-primary text-sm font-bold py-3 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {authLoading ? (
                <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
              ) : (
                <>
                  Authenticate
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (error || !progress) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#f8f9ff] dark:bg-[#15161F] p-4">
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
    <div className="min-h-dvh flex items-center justify-center bg-[#f8f9ff] dark:bg-[#15161F] p-4">
      <div className="glass-panel rounded-2xl p-5 pb-12 w-full max-w-[600px] shadow-lg dark:shadow-2xl relative">
        <button
          onClick={toggle}
          className="absolute bottom-2 right-2 size-8 rounded-full flex items-center justify-center text-on-surface-variant/30 hover:text-[#6366f1] hover:bg-white/50 dark:hover:bg-white/5 transition-all cursor-pointer z-10"
          aria-label="Toggle theme"
        >
          <span className="material-symbols-outlined text-lg">
            {theme === "light" ? "dark_mode" : "light_mode"}
          </span>
        </button>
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
