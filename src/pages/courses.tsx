import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../api/auth";
import { courses as coursesApi, type ListCoursesResponse } from "../api/courses";

const CIRCUMFERENCE = 2 * Math.PI * 24;

function getStatus(pct: number, deadline: string | null) {
  if (!deadline) return { label: "IN PROGRESS", color: "text-[#6366f1] bg-[#6366f1]/10 dark:bg-[#6366f1]/20 border-[#6366f1]/20" };
  const remaining = (new Date(deadline).getTime() - Date.now()) / 86400000;
  if (remaining < 0) return { label: "DELAYED", color: "text-red-600 dark:text-red-400 bg-red-500/20 dark:bg-red-500/10 border-red-500/20" };
  if (remaining < 2) return { label: "URGENT", color: "text-red-600 dark:text-red-400 bg-red-500/20 dark:bg-red-500/10 border-red-500/20" };
  if (pct >= 80) return { label: "NEAR COMPLETION", color: "text-[#6366f1] bg-[#6366f1]/10 dark:bg-[#6366f1]/20 border-[#6366f1]/20" };
  return { label: "ON TRACK", color: "text-green-700 dark:text-green-400 bg-green-500/20 dark:bg-green-500/10 border-green-500/20" };
}

function formatDeadline(d: string | null) {
  if (!d) return "No deadline";
  const date = new Date(d);
  const now = new Date();
  const diff = Math.round((date.getTime() - now.getTime()) / 86400000);
  if (diff < 0) return "Overdue";
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function hashToHue(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return Math.abs(hash % 360);
}

function CourseCard({ course }: { course: ListCoursesResponse[number] }) {
  const pct = course.percentage;
  const offset = CIRCUMFERENCE * (1 - pct / 100);
  const status = getStatus(pct, course.deadline);
  const deadlineLabel = formatDeadline(course.deadline);
  const hue = hashToHue(course.courseId);

  return (
    <div className="glass-panel group overflow-hidden transition-all duration-500 hover:-translate-y-2 shadow-sm dark:shadow-lg">
      <div className="h-44 relative overflow-hidden">
        {course.thumbnail ? (
          <img src={course.thumbnail} alt={course.courseTitle} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        ) : (
          <div className="w-full h-full group-hover:scale-105 transition-transform duration-700" style={{ background: `linear-gradient(135deg, hsl(${hue}, 60%, 60%), hsl(${hue + 40}, 40%, 50%))` }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-white/60 dark:from-background/90 via-transparent to-transparent" />
        <div className="absolute top-4 left-4">
          <span className={`px-3 py-1 text-[10px] font-bold rounded-full backdrop-blur-md border ${status.color}`}>
            {status.label}
          </span>
        </div>
        <div className="absolute bottom-4 right-4 flex items-center justify-center">
          <svg className="w-14 h-14 drop-shadow-md dark:drop-shadow-lg">
            <circle className="text-black/10 dark:text-white/5" cx="28" cy="28" fill="transparent" r="24" stroke="currentColor" strokeWidth="4" />
            <circle
              className="progress-ring-circle text-[#6366f1]"
              cx="28" cy="28" fill="transparent" r="24"
              stroke="currentColor"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={offset}
              strokeLinecap="round"
              strokeWidth="4"
            />
          </svg>
          <span className="absolute text-[11px] font-bold text-on-surface dark:text-heading">{pct}%</span>
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-on-surface dark:text-[#F4F4FA] mb-4">{course.courseTitle}</h3>
        <div className="space-y-3 mb-6">
          <div className="flex justify-between text-xs font-medium text-on-surface-variant/60 dark:text-body/40 uppercase tracking-widest">
            <span>Deadline</span>
            <span className="text-on-surface dark:text-heading font-semibold">{deadlineLabel}</span>
          </div>
          <div className="flex justify-between text-xs font-medium text-on-surface-variant/60 dark:text-body/40 uppercase tracking-widest">
            <span>Progress</span>
            <span className="text-on-surface dark:text-heading font-semibold">{course.completedLectures} / {course.totalLectures} Units</span>
          </div>
        </div>
        <Link
          to={`/course/${course.courseId}`}
          className="neumorphic-button w-full py-3.5 dark:py-4 text-sm font-bold text-[#6366f1] flex items-center justify-center gap-2 cursor-pointer"
        >
          Continue Learning <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
        </Link>
      </div>
    </div>
  );
}

export default function Courses() {
  const navigate = useNavigate();
  const [enrolled, setEnrolled] = useState<ListCoursesResponse>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const uid = localStorage.getItem("uid");
    if (!token || !uid) {
      navigate("/login", { replace: true });
      return;
    }
    auth.me(token, uid)
      .then(() => coursesApi.list(token))
      .then(setEnrolled)
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("uid");
        navigate("/login", { replace: true });
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E8E9F3] dark:bg-[#15161F]">
        <span className="material-symbols-outlined animate-spin text-[#6366f1] text-5xl">progress_activity</span>
      </div>
    );
  }

  const totalCompleted = enrolled.reduce((s, c) => s + c.completedLectures, 0);
  const totalAll = enrolled.reduce((s, c) => s + c.totalLectures, 0);
  const overallPct = totalAll > 0 ? Math.round(totalCompleted / totalAll * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#E8E9F3] dark:bg-[#15161F] selection:bg-[#6366f1]/30">
      <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-6 md:px-16 py-5 bg-[#E8E9F3]/60 dark:bg-[#15161F]/60 backdrop-blur-xl border-b border-black/5 dark:border-white/5">
        <div className="flex items-center gap-12">
          <Link to="/" className="text-2xl font-extrabold tracking-tighter indigo-gradient-text">MODULO_LEARN</Link>
          <div className="hidden md:flex gap-10">
            <Link to="/" className="text-on-surface-variant/60 dark:text-body/60 font-medium hover:text-[#6366f1] dark:hover:text-primary transition-colors">Dashboard</Link>
            <Link to="/courses" className="text-on-surface dark:text-heading font-semibold relative after:absolute after:bottom-[-8px] after:left-0 after:w-full after:h-0.5 after:bg-[#6366f1]">Courses</Link>
            <Link to="/analytics" className="text-on-surface-variant/60 dark:text-body/60 font-medium hover:text-[#6366f1] dark:hover:text-primary transition-colors">Analytics</Link>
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

      <main className="pt-32 pb-32 px-6 md:px-16 min-h-screen relative z-10 max-w-7xl mx-auto">
        <section className="mb-16">
          <div className="flex justify-center">
            <div className="glass-panel p-8 dark:p-10 w-full max-w-2xl text-center relative overflow-hidden group shadow-lg dark:shadow-2xl">
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#6366f1]/80 dark:text-primary mb-4 uppercase">Total Learning Progress</p>
              <div className="flex flex-col items-center gap-2">
                <span className="text-7xl font-extrabold text-on-surface dark:text-heading animate-glow-indigo">{totalCompleted}</span>
                <span className="text-sm font-medium text-on-surface-variant/60 dark:text-body/60 tracking-wider">
                  {enrolled.length > 0 ? `out of ${totalAll} lectures across ${enrolled.length} course${enrolled.length !== 1 ? "s" : ""}` : "No courses yet"}
                </span>
              </div>
              <div className="mt-8 w-full h-3 bg-black/10 dark:bg-white/5 rounded-full overflow-hidden relative">
                <div className="h-full bg-[#6366f1] rounded-full relative" style={{ width: `${overallPct}%` }}>
                  <div className="absolute inset-0 shimmer-progress" />
                </div>
              </div>
              <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-[#6366f1]/10 dark:bg-[#6366f1]/20 blur-[60px] rounded-full" />
            </div>
          </div>
        </section>

        <section>
          <div className="flex justify-between items-end mb-10">
            <div className="flex flex-col gap-1">
              <h2 className="text-3xl font-bold text-on-surface dark:text-heading tracking-tight">Active Modules</h2>
              <div className="w-12 h-1.5 bg-[#6366f1] rounded-full" />
            </div>
            <div className="flex gap-4">
              <button className="neumorphic-button p-3 text-[#6366f1] border border-[#6366f1]/20 cursor-pointer">
                <span className="material-symbols-outlined">grid_view</span>
              </button>
            </div>
          </div>
          {enrolled.length === 0 ? (
            <div className="glass-panel p-16 text-center">
              <span className="material-symbols-outlined text-6xl text-[#6366f1]/30 mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>menu_book</span>
              <h3 className="text-2xl font-bold text-on-surface dark:text-heading mb-2">No courses yet</h3>
              <p className="text-on-surface-variant/60 dark:text-body/60 mb-6">Import a YouTube video from the dashboard to get started.</p>
              <Link to="/" className="inline-flex items-center gap-2 neumorphic-button px-8 py-4 text-sm font-bold text-[#6366f1] cursor-pointer">
                Go to Dashboard <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {enrolled.map((course) => (
                <CourseCard key={course.courseId} course={course} />
              ))}
            </div>
          )}
        </section>

        <div className="mt-24 glass-panel p-10 dark:p-12 relative overflow-hidden border-dashed border-[#6366f1]/30 dark:border-[#6366f1]/20">
          <div className="relative z-10 text-center">
            <p className="text-5xl font-extrabold text-on-surface/5 dark:text-heading/5 tracking-[0.4em] mb-8 select-none">SYSTEM OPTIMIZED</p>
            <div className="flex flex-wrap justify-center gap-12 text-sm font-bold text-on-surface-variant/60 dark:text-body/50 tracking-widest uppercase">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Latency: 12ms
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                Uptime: 99.99%
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                Sync: Stable
              </div>
            </div>
          </div>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-48 bg-[#6366f1]/10 blur-[100px] rounded-full" />
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-20 lg:hidden bg-[#E8E9F3]/80 dark:bg-[#15161F]/80 backdrop-blur-2xl border-t border-black/5 dark:border-white/5">
        <Link to="/" className="flex flex-col items-center justify-center text-on-surface-variant/40 dark:text-body/40">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter">Home</span>
        </Link>
        <Link to="/courses" className="flex flex-col items-center justify-center text-[#6366f1]">
          <span className="material-symbols-outlined">menu_book</span>
          <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter">Courses</span>
        </Link>
        <Link to="/analytics" className="flex flex-col items-center justify-center text-on-surface-variant/40 dark:text-body/40">
          <span className="material-symbols-outlined">analytics</span>
          <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter">Analytics</span>
        </Link>
        <a className="flex flex-col items-center justify-center text-on-surface-variant/40 dark:text-body/40">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter">Profile</span>
        </a>
      </nav>
    </div>
  );
}
