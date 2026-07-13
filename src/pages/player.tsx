import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { auth } from "../api/auth";
import { courses as coursesApi, type CourseProgress } from "../api/courses";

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

function getStatus(pct: number, deadline: string | null) {
  if (!deadline) return { label: "IN PROGRESS", color: "text-primary bg-primary/10 dark:bg-primary/20 border-primary/20" };
  const remaining = (new Date(deadline).getTime() - Date.now()) / 86400000;
  if (remaining < 0) return { label: "DELAYED", color: "text-red-600 dark:text-red-400 bg-red-500/20 dark:bg-red-500/10 border-red-500/20" };
  if (remaining < 2) return { label: "URGENT", color: "text-red-600 dark:text-red-400 bg-red-500/20 dark:bg-red-500/10 border-red-500/20" };
  if (pct >= 80) return { label: "NEAR COMPLETION", color: "text-primary bg-primary/10 dark:bg-primary/20 border-primary/20" };
  return { label: "ON TRACK", color: "text-green-700 dark:text-green-400 bg-green-500/20 dark:bg-green-500/10 border-green-500/20" };
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function getYouTubeVideoId(url?: string) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

const LABELS = ["INITIALIZATION", "FOUNDATION", "CORE_PROCESS", "ADVANCED", "INTEGRATION", "MASTERY", "PHYSICS_LAYER", "MEMORY_MANAGEMENT", "OPTIMIZATION", "DEPLOYMENT"];

export default function Player() {
  const navigate = useNavigate();
  const { courseId } = useParams<{ courseId: string }>();

  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [courseData, setCourseData] = useState<StoredCourse | null>(null);
  const [currentLecture, setCurrentLecture] = useState(0);
  const [completing, setCompleting] = useState(false);
  const [ytReady, setYtReady] = useState(false);

  const playerRef = useRef<YT.Player | null>(null);
  const completionTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentLectureRef = useRef(0);
  const lecturesRef = useRef<StoredLecture[]>([]);
  const handleCompleteRef = useRef<(index: number) => Promise<void> | undefined>(undefined);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const lectures = courseData?.lectures ?? [];
  const completedCount = progress?.completedLectures ?? 0;
  const lectureCount = progress?.totalLectures ?? lectures.length;
  const pct = progress?.percentage ?? 0;
  const status = getStatus(pct, progress?.deadline ?? null);
  const videoId = getYouTubeVideoId(courseData?.url);

  currentLectureRef.current = currentLecture;
  lecturesRef.current = lectures;

  const handleComplete = useCallback(async (index: number) => {
    const token = localStorage.getItem("token")!;
    setCompleting(true);
    try {
      await coursesApi.completeLecture(courseId!, index, token);
      const updated = await coursesApi.progress(courseId!, token);
      setProgress(updated);
    } catch {

    } finally {
      setCompleting(false);
    }
  }, [courseId]);

  handleCompleteRef.current = handleComplete;

  const stopCompletionPolling = useCallback(() => {
    if (completionTimerRef.current !== null) {
      clearInterval(completionTimerRef.current);
      completionTimerRef.current = null;
    }
  }, []);

  const startCompletionPolling = useCallback(() => {
    stopCompletionPolling();
    completionTimerRef.current = setInterval(() => {
      const player = playerRef.current;
      if (!player || typeof player.getCurrentTime !== "function") return;
      const currentTime = player.getCurrentTime();
      const idx = currentLectureRef.current;
      const lecs = lecturesRef.current;
      if (lecs.length === 0) return;

      // Find which lecture the current playhead position maps to
      let targetIdx = 0;
      for (let i = lecs.length - 1; i >= 0; i--) {
        if (currentTime >= lecs[i].duration) {
          targetIdx = i;
          break;
        }
      }

      if (targetIdx !== idx) {
        // User seeked/scrubbed to a different position
        if (targetIdx > idx) {
          // Seeked forward — complete all skipped lectures
          for (let i = idx; i < targetIdx; i++) {
            handleCompleteRef.current?.(i);
          }
        }
        setCurrentLecture(targetIdx);
      } else {
        // Normal playback advance into next lecture
        const nextIdx = idx + 1;
        if (nextIdx < lecs.length && currentTime >= lecs[nextIdx].duration) {
          handleCompleteRef.current?.(idx);
          setCurrentLecture(nextIdx);
        }
      }
    }, 1000);
  }, [stopCompletionPolling]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const uid = localStorage.getItem("uid");
    if (!token || !uid || !courseId) {
      navigate("/login", { replace: true });
      return;
    }
    auth.me(token, uid)
      .then(() => Promise.all([
        coursesApi.progress(courseId, token),
        Promise.resolve().then(() => {
          try {
            const raw = localStorage.getItem(`course_${courseId}`);
            return raw ? JSON.parse(raw) as StoredCourse : null;
          } catch { return null; }
        }),
      ]))
      .then(([p, stored]) => {
        setProgress(p);
        setCourseData(stored);
      })
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("uid");
        navigate("/login", { replace: true });
      })
      .finally(() => setLoading(false));
  }, [navigate, courseId]);

  useEffect(() => {
    if (typeof window.YT === "undefined" || typeof window.YT.Player === "undefined") {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
      (window as Window & { onYouTubeIframeAPIReady?: () => void }).onYouTubeIframeAPIReady = () => setYtReady(true);
    } else {
      setYtReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ytReady || !videoId || playerRef.current) return;
    playerRef.current = new YT.Player("youtube-player", {
      videoId,
      playerVars: {
        rel: 0,
        autoplay: 1,
        controls: 1,
        modestbranding: 1,
      },
      events: {
        onStateChange: (event: YT.OnStateChangeEvent) => {
          if (event.data === YT.PlayerState.PLAYING || event.data === YT.PlayerState.PAUSED) {
            startCompletionPolling();
          } else if (event.data === YT.PlayerState.ENDED) {
            stopCompletionPolling();
            const lastIndex = lectures.length - 1;
            if (lastIndex >= 0) {
              handleComplete(lastIndex);
            }
          }
        },
      },
    });
  }, [ytReady, videoId]);

  useEffect(() => {
    if (!scrollRef.current) return;
    const active = scrollRef.current.querySelector("[data-active=true]");
    active?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [currentLecture]);

  useEffect(() => {
    return () => {
      stopCompletionPolling();
      if (playerRef.current && playerRef.current.destroy) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [stopCompletionPolling]);

  const handleTimestampClick = useCallback((index: number) => {
    setCurrentLecture(index);
    const player = playerRef.current;
    if (player && typeof player.seekTo === "function") {
      player.seekTo(lectures[index].duration, true);
      player.playVideo();
    }
  }, [lectures]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background dark:bg-background">
        <span className="material-symbols-outlined animate-spin text-primary text-5xl">progress_activity</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background dark:bg-background text-on-background dark:text-on-background selection:bg-primary/30">
      <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-6 md:px-16 py-5 bg-[#E8E9F3]/60 dark:bg-[#15161F]/60 backdrop-blur-xl border-b border-black/5 dark:border-white/5">
        <div className="flex items-center gap-12">
          <Link to="/" className="text-2xl font-extrabold tracking-tighter indigo-gradient-text">MODULO_LEARN</Link>
          <div className="hidden md:flex gap-10">
            <Link to="/" className="text-on-surface-variant/60 dark:text-body/60 font-medium hover:text-[#6366f1] dark:hover:text-primary transition-colors">Dashboard</Link>
            <Link to="/courses" className="text-on-surface dark:text-heading font-semibold relative after:absolute after:bottom-[-8px] after:left-0 after:w-full after:h-0.5 after:bg-[#6366f1]">Courses</Link>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <button className="neumorphic-button p-2 dark:p-2.5 flex items-center justify-center text-on-surface-variant/70 dark:text-body/70 hover:text-[#6366f1] cursor-pointer">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button
            onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("uid"); localStorage.removeItem("remember"); navigate("/login", { replace: true }); }}
            className="neumorphic-button p-2 dark:p-2.5 flex items-center justify-center text-on-surface-variant/70 dark:text-body/70 hover:text-[#6366f1] cursor-pointer"
          >
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
      </nav>

      <main className="pt-28 pb-24 px-margin-mobile md:px-margin-desktop min-h-screen flex flex-col gap-md max-w-[1440px] mx-auto w-full">
        <div className="flex flex-col gap-xs mb-sm">
          <div className="text-[10px] text-primary/80 font-bold tracking-[0.2em] flex items-center gap-2 uppercase">
            <Link to="/courses" className="hover:text-primary transition-colors">Courses</Link>
            <span className="material-symbols-outlined text-[10px]">chevron_right</span>
            <span>{progress?.courseTitle ?? courseData?.title ?? "Course"}</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-baseline gap-2">
            <h1 className="text-3xl md:text-5xl font-extrabold text-on-surface dark:text-on-surface tracking-tight">
              {(currentLecture + 1).toString().padStart(2, "0")}: {lectures[currentLecture]?.title ?? progress?.courseTitle ?? "Active Session"}
            </h1>
            <span className="font-mono text-xs text-primary/50">[ STATUS: {status.label} ]</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          <div className="lg:col-span-8 flex flex-col gap-md">
            <div className="glass-panel p-2 rounded-xl neu-flat">
              <div className="relative aspect-video rounded-lg overflow-hidden bg-indigo-950 group">
                {videoId ? (
                  <div id="youtube-player" className="w-full h-full absolute inset-0" />
                ) : (
                  <>
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/30 transition-all z-10">
                      <button
                        onClick={() => handleComplete(currentLecture)}
                        disabled={completing}
                        className="w-20 h-20 bg-primary/90 backdrop-blur-sm rounded-full flex items-center justify-center text-white shadow-xl hover:scale-110 transition-transform active:scale-95 border border-white/20 disabled:opacity-50 cursor-pointer"
                      >
                        {completing ? (
                          <span className="material-symbols-outlined text-4xl animate-spin">progress_activity</span>
                        ) : (
                          <span className="material-symbols-outlined text-4xl translate-x-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                        )}
                      </button>
                    </div>
                    {courseData?.thumbnail ? (
                      <img src={courseData.thumbnail} alt="" className="w-full h-full object-cover opacity-60" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-900 to-indigo-950">
                        <span className="material-symbols-outlined text-8xl text-white/20">play_circle</span>
                      </div>
                    )}
                    <div className="absolute bottom-4 left-4 font-mono text-[10px] text-white/80 bg-black/60 backdrop-blur-md px-3 py-2 rounded-md z-20 border border-white/10">
                      {lectures.length > 0 ? `${formatTime(lectures[currentLecture]?.duration ?? 0)}` : "HD • AVAILABLE"}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div className="glass-panel p-md rounded-xl neu-flat flex flex-col justify-between group">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-bold text-on-background/50 uppercase tracking-widest mb-1">Efficiency Metrics</p>
                    <h3 className="text-2xl font-extrabold text-on-surface">
                      {lectureCount > 0 && progress?.deadline
                        ? ((lectureCount - completedCount) / Math.max(1, (new Date(progress.deadline).getTime() - Date.now()) / 86400000)).toFixed(1)
                        : "—"} <span className="text-sm font-medium opacity-50">LEC/DAY</span>
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-success/20 flex items-center justify-center text-success border border-success/20">
                    <span className="material-symbols-outlined text-2xl">monitoring</span>
                  </div>
                </div>
                <div className="mt-6">
                  <div className="flex justify-between text-[11px] font-bold mb-2">
                    <span className="text-on-background/60">PROGRESSION_RATE</span>
                    <span className="text-success">{pct}%</span>
                  </div>
                  <div className="h-2 bg-black/40 rounded-full overflow-hidden neu-pressed">
                    <div className="h-full bg-success transition-all duration-1000" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              </div>
              <div className="glass-panel p-md rounded-xl neu-flat flex flex-col justify-between group">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-bold text-on-background/50 uppercase tracking-widest mb-1">Target Completion</p>
                    <h3 className="text-2xl font-extrabold text-on-surface">
                      {progress?.deadline
                        ? new Date(progress.deadline).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).toUpperCase()
                        : "NO DEADLINE"}
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center text-primary border border-primary/20">
                    <span className="material-symbols-outlined text-2xl">schedule</span>
                  </div>
                </div>
                <div className="mt-6">
                  <div className="text-[11px] font-medium text-on-background/70 bg-black/20 p-2 rounded-lg border border-white/5 flex items-center gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
                    Optimization: <span className="font-bold text-primary">+12% vs standard</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 glass-panel rounded-xl flex flex-col border border-white/10 overflow-hidden neu-flat">
            <div className="p-md border-b border-white/10 flex justify-between items-center bg-black/20">
              <h2 className="text-xs font-bold text-primary tracking-widest uppercase">Curriculum Data</h2>
              <span className="text-[10px] font-bold text-primary bg-primary/20 px-2 py-1 rounded-full border border-primary/20">{completedCount}/{lectureCount} MODULES</span>
            </div>
            <div ref={scrollRef} className="overflow-y-auto cyber-scrollbar max-h-[500px]">
              {lectures.length === 0 ? (
                <div className="p-md text-center text-on-background/40 text-xs">
                  Lecture data unavailable
                </div>
              ) : lectures.map((lec, i) => {
                const isCompleted = i < completedCount;
                const isActive = i === currentLecture;
                return (
                  <button
                    key={i}
                    data-active={isActive || undefined}
                    onClick={() => handleTimestampClick(i)}
                    className={`w-full text-left p-md transition-colors flex gap-4 items-start ${
                      isActive
                        ? "bg-primary/10 border-l-4 border-primary"
                        : "hover:bg-white/5 border-b border-white/5"
                    } cursor-pointer`}
                  >
                    <div className={`w-6 h-6 flex-shrink-0 rounded flex items-center justify-center ${
                      isActive
                        ? "bg-primary text-white shadow-lg shadow-primary/40"
                        : isCompleted
                          ? "text-success/60 neu-pressed"
                          : "neu-button bg-surface"
                    }`}>
                      {isCompleted ? (
                        <span className="material-symbols-outlined text-lg font-bold">done_all</span>
                      ) : isActive ? (
                        <span className="material-symbols-outlined text-lg">play_arrow</span>
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[9px] font-bold text-on-background/40 mb-0.5 tracking-widest uppercase">
                        {(i + 1).toString().padStart(2, "0")} {isCompleted ? "COMPLETED" : LABELS[i] ?? "MODULE"}
                      </p>
                      <h4 className={`text-sm font-bold truncate ${isCompleted ? "text-on-background/40 line-through" : isActive ? "text-on-surface" : "text-on-background"}`}>
                        {lec.title}
                      </h4>
                      <span className={`text-[10px] font-mono ${isActive ? "text-primary font-bold" : "text-on-background/30"}`}>
                        {formatTime(lec.duration ?? 0)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="p-md bg-black/30">
              <button className="w-full neu-button bg-primary text-white font-bold text-[10px] py-4 rounded-xl hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 uppercase tracking-[0.2em] cursor-pointer">
                Pull Assets from Server
                <span className="material-symbols-outlined text-sm">database</span>
              </button>
            </div>
          </aside>
        </div>
      </main>

      <footer className="fixed bottom-0 w-full z-50 h-10 glass-panel border-t border-white/5 overflow-hidden flex items-center">
        <div className="marquee w-full">
          <span className="text-[10px] font-bold text-primary/60 mx-12 uppercase tracking-widest">System Stable // All Services Operational</span>
          <span className="text-[10px] font-bold text-primary/60 mx-12 uppercase tracking-widest">User: Indigo_Admin_42</span>
          <span className="text-[10px] font-bold text-primary/60 mx-12 uppercase tracking-widest">Throughput: 1.2 TB/S</span>
          <span className="text-[10px] font-bold text-primary/60 mx-12 uppercase tracking-widest">Neural Sync: 100%</span>
          <span className="text-[10px] font-bold text-primary/60 mx-12 uppercase tracking-widest">System Stable // All Services Operational</span>
          <span className="text-[10px] font-bold text-primary/60 mx-12 uppercase tracking-widest">User: Indigo_Admin_42</span>
          <span className="text-[10px] font-bold text-primary/60 mx-12 uppercase tracking-widest">Throughput: 1.2 TB/S</span>
          <span className="text-[10px] font-bold text-primary/60 mx-12 uppercase tracking-widest">Neural Sync: 100%</span>
        </div>
      </footer>
    </div>
  );
}
