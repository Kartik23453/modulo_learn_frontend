import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../api/auth";
import { ask, type AskResponse, type Timestamp } from "../api/ask";
import { courses } from "../api/courses";

export default function Home() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  const [url, setUrl] = useState("");
  const [importing, setImporting] = useState(false);
  const [askResult, setAskResult] = useState<AskResponse | null>(null);
  const [error, setError] = useState("");

  const [showImportModal, setShowImportModal] = useState(false);
  const [deadline, setDeadline] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split("T")[0];
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const uid = localStorage.getItem("uid");
    if (!token || !uid) {
      navigate("/login", { replace: true });
      return;
    }
    auth.me(token, uid)
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("uid");
        navigate("/login", { replace: true });
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleImport = async (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setImporting(true);
    setError("");
    setAskResult(null);
    try {
      const result = await ask.fromUrl(url.trim());
      setAskResult(result);
      setShowImportModal(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import video");
    } finally {
      setImporting(false);
    }
  };

  const handleCreateCourse = async () => {
    if (!askResult) return;
    const token = localStorage.getItem("token")!;
    setCreating(true);
    setError("");
    try {
      const lectures = askResult.type === "video"
        ? askResult.timestamps.map((t: Timestamp) => ({ title: t.title, duration: t.start_seconds }))
        : [];
      const course = await courses.create(
        {
          title: askResult.title,
          metadata: askResult.url,
          thumbnail: askResult.type === "video" ? askResult.thumbnail : undefined,
          lectures,
        },
        token
      );
      await courses.enroll(course.courseId, deadline, token);
      localStorage.setItem(
        `course_${course.courseId}`,
        JSON.stringify({
          title: askResult.title,
          url: askResult.type === "video" ? askResult.url : undefined,
          thumbnail: askResult.type === "video" ? askResult.thumbnail : undefined,
          lectures,
        })
      );
      setShowImportModal(false);
      setUrl("");
      setAskResult(null);
      navigate(`/course/${course.courseId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create course");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8f9ff] dark:bg-[#15161F]">
        <span className="material-symbols-outlined animate-spin text-[#6366f1] text-5xl">progress_activity</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9ff] dark:bg-[#15161F] text-[#1e293b] dark:text-[#C8C9DA] antialiased selection:bg-[#e0e7ff] selection:text-[#1e1b4b] dark:selection:bg-[#6366f1]/30 dark:selection:text-white">

      <div className="bg-blob" style={{ top: "-100px", right: "-100px" }} />
      <div className="bg-blob" style={{ bottom: "-100px", left: "-100px" }} />

      <header className="fixed top-0 w-full z-[60] flex justify-between items-center px-margin-mobile md:px-margin-desktop py-5 glass-panel border-b border-white/40 dark:border-white/5">
        <div className="flex items-center gap-12">
          <span className="font-display-lg text-2xl font-black tracking-tighter text-[#6366f1]">
            MODULO_LEARN
          </span>
          <nav className="hidden md:flex items-center gap-10">
            <a className="font-body-md font-bold text-[#6366f1] relative after:absolute after:bottom-[-22px] after:left-0 after:w-full after:h-1 after:bg-[#6366f1] after:rounded-full" href="#">
              Dashboard
            </a>
            <Link to="/courses" className="font-body-md font-medium text-on-surface-variant dark:text-on-surface-variant/70 hover:text-[#6366f1] dark:hover:text-on-surface transition-colors">
              Courses
            </Link>
            <Link to="/analytics" className="font-body-md font-medium text-on-surface-variant dark:text-on-surface-variant/70 hover:text-[#6366f1] dark:hover:text-on-surface transition-colors">
              Analytics
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-6">
          <button className="p-2 rounded-full hover:bg-white/50 dark:hover:bg-white/5 transition-colors cursor-pointer">
            <span className="material-symbols-outlined text-on-surface-variant dark:text-on-surface-variant/70">notifications</span>
          </button>
          <button
            onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("uid"); localStorage.removeItem("remember"); navigate("/login", { replace: true }); }}
            className="p-2 rounded-full hover:bg-white/50 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-on-surface-variant dark:text-on-surface-variant/70">logout</span>
          </button>
        </div>
      </header>

      <main className="relative pt-32 pb-xl min-h-screen flex flex-col items-center">
        <section className="relative z-10 px-margin-mobile md:px-margin-desktop flex flex-col items-center text-center py-20 w-full max-w-5xl mx-auto">
          <div className="mb-10 inline-flex items-center gap-3 px-5 py-2 rounded-full bg-[#6366f1]/5 dark:bg-[#6366f1]/10 border border-[#6366f1]/10 dark:border-[#6366f1]/20">
            <span className="material-symbols-outlined text-[#6366f1] text-sm">verified_user</span>
            <span className="font-label-caps text-[10px] text-[#6366f1] tracking-widest font-bold uppercase">System Online // v2.4.0</span>
          </div>

          <h1 className="font-display-lg text-5xl md:text-8xl font-black text-on-surface dark:text-[#F4F4FA] mb-8 leading-[1.05] tracking-tight">
            TRANSFORM <span className="hero-text-accent">CONTENT</span> <br />
            INTO <span className="hero-text-accent">KNOWLEDGE DEPOTS</span>
          </h1>

          <div className="w-full max-w-3xl group">
            <form onSubmit={handleImport}>
              <div className="relative flex items-center p-3 rounded-2xl neumorphic-input">
                <span className="material-symbols-outlined absolute left-7 text-[#6366f1]/60 group-focus-within:text-[#6366f1]">link</span>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Initialize source URL..."
                  className="w-full bg-transparent border-none focus:ring-0 text-on-surface dark:text-[#F4F4FA] font-body-md py-5 pl-14 pr-4 placeholder:text-outline/60 dark:placeholder:text-on-surface-variant/40 outline-none"
                  required
                />
                <button
                  type="submit"
                  disabled={importing || !url.trim()}
                  className="hidden md:flex items-center gap-3 neumorphic-indigo text-white px-10 py-5 rounded-xl font-display-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {importing ? (
                    <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                  ) : (
                    <>
                      IMPORT
                      <span className="material-symbols-outlined text-base">bolt</span>
                    </>
                  )}
                </button>
              </div>
              <button
                type="submit"
                disabled={importing || !url.trim()}
                className="mt-4 md:hidden w-full flex items-center justify-center gap-3 neumorphic-indigo text-white px-8 py-4 rounded-xl font-display-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {importing ? (
                  <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                ) : (
                  <>
                    IMPORT
                    <span className="material-symbols-outlined text-base">bolt</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {error && (
            <div className="mt-6 flex items-center gap-2 px-5 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 font-body-md border border-red-200 dark:border-red-800/30">
              <span className="material-symbols-outlined text-lg">error_outline</span>
              {error}
            </div>
          )}
        </section>

        <section className="relative z-10 px-margin-mobile md:px-margin-desktop py-xl w-full max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-1 gap-12">
            <div className="glass-panel p-10 md:p-14 rounded-3xl flex flex-col justify-between min-h-[380px] group border-l-8 border-l-[#6366f1] transition-all hover:translate-y-[-4px]">
              <div>
                <div className="flex justify-between items-start mb-8">
                  <div className="p-6 rounded-2xl bg-[#6366f1]/5 dark:bg-[#6366f1]/10 border border-[#6366f1]/10 dark:border-[#6366f1]/20">
                    <span className="material-symbols-outlined text-5xl text-[#6366f1]" style={{ fontVariationSettings: "'FILL' 1" }}>dataset</span>
                  </div>
                  <span className="font-label-caps text-xs text-[#6366f1]/60 font-bold tracking-widest uppercase">Module ID // 01</span>
                </div>
                <h3 className="font-display-lg text-4xl text-on-surface dark:text-[#F4F4FA] mb-4 font-extrabold">Lorem Ipsum Dolor</h3>
                <p className="font-body-md text-on-surface-variant dark:text-on-surface-variant/80 max-w-2xl text-lg leading-relaxed">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam in dui mauris. Vivamus hendrerit arcu sed erat molestie vehicula. Sed auctor neque eu tellus rhoncus ut eleifend nibh porttitor.
                </p>
              </div>
            </div>

            <div className="neumorphic-indigo p-10 md:p-14 rounded-3xl flex flex-col justify-between text-white min-h-[380px] relative overflow-hidden group transition-all hover:translate-y-[-4px]">
              <div className="absolute inset-0 bg-white/10 dark:bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex justify-between items-start relative z-10 mb-8">
                <div className="p-6 rounded-2xl bg-white/20 dark:bg-white/10 border border-white/30 dark:border-white/20">
                  <span className="material-symbols-outlined text-5xl text-white" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                </div>
              </div>
              <div className="relative z-10">
                <h3 className="font-display-lg text-4xl mb-4 font-extrabold text-white">Consectetur Adipiscing</h3>
                <p className="font-body-md text-white/90 dark:text-white/80 text-lg max-w-2xl leading-relaxed">
                  Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
                </p>
              </div>
            </div>

            <div className="glass-panel p-10 md:p-14 rounded-3xl transition-all hover:translate-y-[-4px]">
              <div className="flex flex-col md:flex-row gap-16 items-center">
                <div className="w-full md:w-1/2">
                  <div className="inline-block p-6 rounded-2xl bg-[#6366f1]/5 dark:bg-[#6366f1]/10 border border-[#6366f1]/10 dark:border-[#6366f1]/20 mb-10">
                    <span className="material-symbols-outlined text-5xl text-[#6366f1]">analytics</span>
                  </div>
                  <h3 className="font-display-lg text-4xl text-on-surface dark:text-[#F4F4FA] mb-6 font-extrabold">Magna Aliqua Ut Enim</h3>
                  <p className="font-body-md text-lg text-on-surface-variant dark:text-on-surface-variant/80 mb-10 leading-relaxed">
                    Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem.
                  </p>
                  <div className="space-y-6">
                    <div className="flex justify-between font-label-caps text-xs text-[#6366f1] font-bold">
                      <span>SYSTEM_SYNC_STATUS</span>
                      <span>72.45% OPTIMIZED</span>
                    </div>
                    <div className="w-full h-3 bg-[#6366f1]/5 dark:bg-white/5 rounded-full overflow-hidden p-0.5 border border-[#6366f1]/10 dark:border-white/10">
                      <div className="h-full bg-[#6366f1] rounded-full transition-all duration-1000 shadow-[0_0_12px_rgba(99,102,241,0.5)]" style={{ width: "72%" }} />
                    </div>
                  </div>
                </div>
                <div className="w-full md:w-1/2 h-[400px] relative rounded-2xl overflow-hidden shadow-2xl border border-white/50 dark:border-white/10 group">
                  <div
                    className="w-full h-full bg-cover bg-center grayscale group-hover:grayscale-0 transition-all duration-1000 dark:opacity-60 dark:group-hover:opacity-100"
                    style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBwOFMVcWVw2RyJZ3e3bLhqPlpDH60xMfLbUtVxXoHfvGkqwHyniQ7pOoUBbCNJZim3mZPE5NqDXfXfhwqWBOIIlrdDoUpzA0b3r13ZHr_dpaiSBNsQDzGh661Flrw7wxXxHjXCr6uI0s7yiVYJQobo8G9mHZspOU2t9InisCkytFNeytnpsNdjKJbPFRw8Z-T_9ImQo8qyLR1X1jcfsCWOyMDqbvgs5CWhTL7VfNUQgGDC6PPR086RTz3jmJeycn6N0YUvjHh3X6BD')" }}
                  />
                  <div className="absolute inset-0 bg-[#6366f1]/10 dark:bg-[#6366f1]/20 group-hover:bg-transparent transition-colors" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative z-10 px-margin-mobile md:px-margin-desktop py-xl text-center w-full max-w-6xl mx-auto">
          <div className="relative py-24 px-10 rounded-[40px] overflow-hidden glass-panel border border-white/60 dark:border-white/10">
            <div className="absolute -top-32 -left-32 w-80 h-80 bg-[#6366f1]/10 dark:bg-[#6366f1]/20 blur-[120px] rounded-full" />
            <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-indigo-400/10 dark:bg-indigo-500/10 blur-[120px] rounded-full" />
            <h2 className="font-display-lg text-4xl md:text-7xl text-on-surface dark:text-[#F4F4FA] font-black mb-12 tracking-tight">LOREM IPSUM INITIALIZE?</h2>
            <div className="relative inline-block group">
              <button
                onClick={() => document.querySelector<HTMLInputElement>("input[type=url]")?.focus()}
                className="relative neumorphic-indigo text-white px-16 py-8 rounded-2xl font-display-lg text-2xl font-black tracking-wider uppercase cursor-pointer"
              >
                START_QUEST
                <span className="material-symbols-outlined text-2xl ml-4 align-middle">arrow_forward</span>
              </button>
            </div>
            <div className="mt-16 flex justify-center gap-16 opacity-40 dark:opacity-30 grayscale dark:grayscale-0">
              <span className="font-label-caps text-[10px] text-on-surface dark:text-on-surface font-bold tracking-[0.2em] uppercase">Core Sync</span>
              <span className="font-label-caps text-[10px] text-on-surface dark:text-on-surface font-bold tracking-[0.2em] uppercase">Neural Link</span>
              <span className="font-label-caps text-[10px] text-on-surface dark:text-on-surface font-bold tracking-[0.2em] uppercase">Knowledge Base</span>
            </div>
          </div>
        </section>
      </main>

      <nav className="fixed bottom-0 left-0 w-full z-[80] flex justify-around items-center h-20 lg:hidden glass-panel border-t border-white/60 dark:border-white/10">
        <a className="flex flex-col items-center justify-center text-[#6366f1]" href="#">
          <span className="material-symbols-outlined text-2xl">home</span>
          <span className="font-label-caps text-[9px] mt-1 font-bold">HOME</span>
        </a>
        <Link to="/courses" className="flex flex-col items-center justify-center text-on-surface-variant/60 dark:text-on-surface-variant/50">
          <span className="material-symbols-outlined text-2xl">menu_book</span>
          <span className="font-label-caps text-[9px] mt-1 font-bold">COURSES</span>
        </Link>
        <Link to="/analytics" className="flex flex-col items-center justify-center text-on-surface-variant/60 dark:text-on-surface-variant/50">
          <span className="material-symbols-outlined text-2xl">analytics</span>
          <span className="font-label-caps text-[9px] mt-1 font-bold">ANALYTICS</span>
        </Link>
        <a className="flex flex-col items-center justify-center text-on-surface-variant/60 dark:text-on-surface-variant/50" href="#">
          <span className="material-symbols-outlined text-2xl">person</span>
          <span className="font-label-caps text-[9px] mt-1 font-bold">USER</span>
        </a>
      </nav>

      {showImportModal && askResult && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg rounded-3xl p-8 md:p-10 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 rounded-2xl bg-[#6366f1]/5 dark:bg-[#6366f1]/10 border border-[#6366f1]/10 dark:border-[#6366f1]/20">
                <span className="material-symbols-outlined text-3xl text-[#6366f1]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_stories</span>
              </div>
              <button
                onClick={() => setShowImportModal(false)}
                className="p-2 rounded-full hover:bg-white/50 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-on-surface-variant">close</span>
              </button>
            </div>
            <h3 className="font-display-lg text-2xl text-on-surface dark:text-[#F4F4FA] mb-2 font-extrabold">{askResult.title}</h3>
            <p className="font-body-md text-on-surface-variant dark:text-on-surface-variant/80 mb-6">
              {askResult.type === "video"
                ? `${askResult.timestamps.length} chapters extracted`
                : `${askResult.videos.length} videos in playlist`}
            </p>

            <div className="space-y-3 mb-8 max-h-[200px] overflow-y-auto">
              {(askResult.type === "video" ? askResult.timestamps : askResult.videos[0]?.timestamps ?? []).map((t, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[#6366f1]/5 dark:bg-[#6366f1]/10 border border-[#6366f1]/10 dark:border-[#6366f1]/20">
                  <span className="w-6 h-6 rounded-md bg-[#6366f1]/10 dark:bg-[#6366f1]/20 flex items-center justify-center font-label-caps text-xs text-[#6366f1] font-bold">{i + 1}</span>
                  <span className="font-body-md text-on-surface dark:text-[#F4F4FA] flex-1">{t.title}</span>
                  <span className="font-label-caps text-xs text-[#6366f1]">{Math.floor(t.start_seconds / 60)}:{(t.start_seconds % 60).toString().padStart(2, "0")}</span>
                </div>
              ))}
            </div>

            <div className="mb-6">
              <label className="font-label-caps text-xs text-on-surface-variant dark:text-on-surface-variant/80 ml-1 mb-2 block">DEADLINE</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#f8f9ff] dark:bg-[#1a1b25] border border-[#6366f1]/10 dark:border-white/10 text-on-surface dark:text-[#F4F4FA] font-body-md outline-none focus:border-[#6366f1] transition-colors"
              />
            </div>

            {error && (
              <div className="mb-6 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 font-body-md border border-red-200 dark:border-red-800/30">
                <span className="material-symbols-outlined text-lg">error_outline</span>
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setShowImportModal(false)}
                className="flex-1 px-6 py-4 rounded-xl border border-[#6366f1]/10 dark:border-white/10 text-on-surface dark:text-[#F4F4FA] font-display-lg text-sm font-bold hover:bg-[#6366f1]/5 dark:hover:bg-white/5 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCourse}
                disabled={creating}
                className="flex-1 neumorphic-indigo text-white px-6 py-4 rounded-xl font-display-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
              >
                {creating ? (
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                ) : (
                  "Create Course"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
