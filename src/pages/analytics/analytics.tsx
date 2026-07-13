import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../../api/auth";
import { courses as coursesApi, type ListCoursesResponse } from "../../api/courses";
import CountdownTimer from "../../components/CountdownTimer";
import MotivationalMessage from "../../components/MotivationalMessage";
import PaceTracker from "../../components/PaceTracker";

export default function Analytics() {
  const navigate = useNavigate();
  const [enrolled, setEnrolled] = useState<ListCoursesResponse>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const handleCopyWidget = (courseId: string) => {
    const url = `${window.location.origin}/widget/${courseId}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(courseId);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#E8E9F3] dark:bg-[#15161F]">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined animate-spin text-[#6366f1] text-5xl">progress_activity</span>
          <p className="text-sm text-on-surface-variant/60">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const totalCompleted = enrolled.reduce((s, c) => s + c.completedLectures, 0);
  const totalAll = enrolled.reduce((s, c) => s + c.totalLectures, 0);
  const overallPct = totalAll > 0 ? Math.round(totalCompleted / totalAll * 100) : 0;

  return (
    <div className="min-h-dvh flex flex-col bg-[#E8E9F3] dark:bg-[#15161F] selection:bg-[#6366f1]/30">
      <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-6 md:px-16 py-5 bg-[#E8E9F3]/60 dark:bg-[#15161F]/60 backdrop-blur-xl border-b border-black/5 dark:border-white/5">
        <div className="flex items-center gap-12">
          <Link to="/" className="text-2xl font-extrabold tracking-tighter indigo-gradient-text">MODULO_LEARN</Link>
          <div className="hidden md:flex gap-10">
            <Link to="/" className="text-on-surface-variant/60 dark:text-body/60 font-medium hover:text-[#6366f1] dark:hover:text-primary transition-colors">Dashboard</Link>
            <Link to="/courses" className="text-on-surface-variant/60 dark:text-body/60 font-medium hover:text-[#6366f1] dark:hover:text-primary transition-colors">Courses</Link>
            <Link to="/analytics" className="text-on-surface dark:text-heading font-semibold relative after:absolute after:bottom-[-8px] after:left-0 after:w-full after:h-0.5 after:bg-[#6366f1]">Analytics</Link>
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

      <main className="pt-32 pb-32 px-6 md:px-16 min-h-dvh relative z-10 max-w-7xl mx-auto w-full">
        <section className="mb-12">
          <div className="flex flex-col gap-1">
            <h1 className="text-balance text-3xl font-bold text-on-surface dark:text-heading tracking-tight">Learning Analytics</h1>
            <div className="w-12 h-1.5 bg-[#6366f1] rounded-full" />
          </div>
        </section>

        {enrolled.length > 0 && (
          <section className="mb-12">
            <div className="glass-panel p-8 dark:p-10 max-w-2xl shadow-lg dark:shadow-2xl">
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#6366f1]/80 dark:text-primary mb-4 uppercase">Total Progress</p>
              <div className="flex items-baseline gap-2">
                <span className="text-6xl font-extrabold text-on-surface dark:text-heading tabular-nums">{totalCompleted}</span>
                <span className="text-sm font-medium text-on-surface-variant/60 dark:text-body/60">
                  / {totalAll} lectures across {enrolled.length} course{enrolled.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="mt-6 w-full h-3 bg-black/10 dark:bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-[#6366f1] rounded-full relative transition-all duration-800" style={{ width: `${overallPct}%` }}>
                  <div className="absolute inset-0 shimmer-progress" />
                </div>
              </div>
            </div>
          </section>
        )}

        <section>
          <h2 className="text-xl font-bold text-on-surface dark:text-heading mb-6">Course Breakdown</h2>

          {enrolled.length === 0 ? (
            <div className="glass-panel p-16 text-center">
              <span className="material-symbols-outlined text-6xl text-[#6366f1]/30 mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>analytics</span>
              <h3 className="text-2xl font-bold text-on-surface dark:text-heading mb-2">No courses yet</h3>
              <p className="text-on-surface-variant/60 dark:text-body/60 mb-6">Import a YouTube video from the Dashboard to get started.</p>
              <Link to="/" className="inline-flex items-center gap-2 neumorphic-button px-8 py-4 text-sm font-bold text-[#6366f1] cursor-pointer">
                Go to Dashboard <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {enrolled.map((course) => {
                const pct = course.percentage;
                return (
                  <div key={course.courseId} className="glass-panel p-6 rounded-2xl flex flex-col gap-4 transition-all hover:translate-y-[-2px]">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-bold text-on-surface dark:text-heading truncate">
                          {course.courseTitle}
                        </h3>
                        <div className="mt-3 flex items-center gap-4">
                          <div className="flex-1 max-w-md">
                            <div className="w-full h-2.5 bg-black/10 dark:bg-white/5 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#6366f1] rounded-full transition-all duration-800"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                          <span className="tabular-nums text-sm font-bold text-on-surface dark:text-heading min-w-[3ch] text-right">
                            {pct}%
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                          <CountdownTimer deadline={course.deadline} />
                          <span className="text-xs text-on-surface-variant/50 dark:text-on-surface-variant/40">
                            {course.completedLectures}/{course.totalLectures} lectures
                          </span>
                          <PaceTracker
                            completed={course.completedLectures}
                            total={course.totalLectures}
                            deadline={course.deadline}
                          />
                        </div>
                        <div className="mt-2">
                          <MotivationalMessage
                            percentage={pct}
                            status={course.deadline
                              ? (new Date(course.deadline).getTime() - Date.now()) / 86400000 < 0
                                ? "behind"
                                : "on_track"
                              : "on_track"
                            }
                          />
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <button
                          onClick={() => handleCopyWidget(course.courseId)}
                          className="neumorphic-button px-5 py-3 text-xs font-bold text-[#6366f1] flex items-center gap-2 cursor-pointer whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {copiedId === course.courseId ? "check" : "content_copy"}
                          </span>
                          {copiedId === course.courseId ? "Copied!" : "Copy Widget"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-20 lg:hidden bg-[#E8E9F3]/80 dark:bg-[#15161F]/80 backdrop-blur-2xl border-t border-black/5 dark:border-white/5">
        <Link to="/" className="flex flex-col items-center justify-center text-on-surface-variant/40 dark:text-body/40">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter">Home</span>
        </Link>
        <Link to="/courses" className="flex flex-col items-center justify-center text-on-surface-variant/40 dark:text-body/40">
          <span className="material-symbols-outlined">menu_book</span>
          <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter">Courses</span>
        </Link>
        <Link to="/analytics" className="flex flex-col items-center justify-center text-[#6366f1]">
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
