import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { auth } from "../api/auth";

export default function Signup() {
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getStrength = (pw: string): { label: string; width: string; color: string } => {
    if (pw.length === 0) return { label: "", width: "0%", color: "" };
    if (pw.length < 6) return { label: "Weak", width: "33%", color: "bg-error shadow-[0_0_8px_rgba(186,26,26,0.5)]" };
    if (pw.length < 10) return { label: "Medium", width: "66%", color: "bg-primary shadow-[0_0_8px_rgba(70,72,212,0.5)]" };
    return { label: "Strong", width: "100%", color: "bg-primary shadow-[0_0_8px_rgba(70,72,212,0.6)]" };
  };

  const strength = getStrength(password);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await auth.signup({ name, email, password });
      navigate("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface transition-colors duration-300 relative overflow-x-hidden">
      {/* background blobs - light */}
      <div className="block dark:hidden fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-[500px] h-[500px] -top-64 -left-32 rounded-full bg-primary/10 blur-[80px] animate-pulse" />
        <div className="absolute w-[400px] h-[400px] bottom-0 -right-20 rounded-full bg-surface-variant/40 blur-[80px]" style={{ animationDelay: "2s" }} />
      </div>

      {/* background glows - dark */}
      <div className="hidden dark:block fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/4 -right-1/4 w-[600px] h-[600px] rounded-full blur-3xl opacity-50" style={{ background: "radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.15) 0%, transparent 70%)" }} />
        <div className="absolute top-3/4 -left-1/4 w-[500px] h-[500px] rounded-full blur-3xl opacity-30" style={{ background: "radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.12) 0%, transparent 70%)" }} />
      </div>

      <header className="w-full top-0 sticky z-50 bg-surface/80 backdrop-blur-md dark:bg-surface-dim/80 dark:border-b dark:border-white/10">
        <div className="flex justify-between items-center px-margin-mobile md:px-margin-desktop py-4 max-w-container-max mx-auto">
          <span className="font-headline-md text-headline-md font-bold text-primary">
            Modulo Learn
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              className="rounded-xl p-2 flex items-center justify-center text-primary hover:opacity-80 transition-all cursor-pointer bg-surface dark:bg-surface-container-low shadow-[inset_-2px_-2px_4px_#ffffff,inset_2px_2px_4px_#d1d9e6] dark:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.5),inset_-1px_-1px_3px_rgba(255,255,255,0.02)] dark:border-none"
              aria-label="Toggle theme"
            >
              <span className="material-symbols-outlined">
                {theme === "light" ? "dark_mode" : "light_mode"}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center px-margin-mobile py-24 relative z-10">
        <div className="glass-card w-full max-w-[480px] rounded-3xl p-8 md:p-12">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl neumorphic-raised dark:indigo-glow mb-6">
              <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                school
              </span>
            </div>
            <h1 className="font-headline-md text-headline-md text-on-surface mb-2">
              {theme === "light" ? "Join Modulo Learn" : "Join Modulo"}
            </h1>
            <p className="font-body-md text-on-surface-variant">
              {theme === "light"
                ? "Start your learning journey with a premium focused environment."
                : "Start your immersive learning journey today."}
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="font-label-md text-label-md text-on-surface-variant ml-2" htmlFor="name">
                Full Name
              </label>
              <div className="neu-pressed dark:neumorphic-well rounded-xl flex items-center px-4 py-1 group">
                <span className="material-symbols-outlined text-outline group-focus-within:text-primary mr-3 transition-colors">
                  person
                </span>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={theme === "light" ? "Enter your name" : "Enter your full name"}
                  className="bg-transparent border-none focus:ring-0 w-full py-3 px-1 font-body-md text-on-surface placeholder:text-outline/60 outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-label-md text-label-md text-on-surface-variant ml-2" htmlFor="email">
                Email Address
              </label>
              <div className="neu-pressed dark:neumorphic-well rounded-xl flex items-center px-4 py-1 group">
                <span className="material-symbols-outlined text-outline group-focus-within:text-primary mr-3 transition-colors">
                  mail
                </span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={theme === "light" ? "name@company.com" : "you@example.com"}
                  className="bg-transparent border-none focus:ring-0 w-full py-3 px-1 font-body-md text-on-surface placeholder:text-outline/60 outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-label-md text-label-md text-on-surface-variant ml-2" htmlFor="password">
                Password
              </label>
              <div className="neu-pressed dark:neumorphic-well rounded-xl flex items-center px-4 py-1 group">
                <span className="material-symbols-outlined text-outline group-focus-within:text-primary mr-3 transition-colors">
                  lock
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={theme === "light" ? "Create a strong password" : "••••••••"}
                  className="bg-transparent border-none focus:ring-0 w-full py-3 px-1 font-body-md text-on-surface placeholder:text-outline/60 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-outline hover:text-primary transition-colors cursor-pointer ml-2"
                  tabIndex={-1}
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
              {password.length > 0 && (
                <div className="flex items-center gap-2 mt-2 ml-2">
                  <div className="h-1 flex-grow rounded-full bg-outline-variant/30 overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${strength.color}`} style={{ width: strength.width }} />
                  </div>
                  <span className="font-label-sm text-label-sm text-outline">{strength.label}</span>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-error-container text-on-error-container font-body-md px-4 py-3 rounded-xl text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-on-primary font-headline-sm text-headline-sm py-4 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-[0_4px_15px_rgba(70,72,212,0.3)] dark:shadow-[4px_4px_10px_rgba(0,0,0,0.4),-2px_-2px_6px_rgba(255,255,255,0.1)] dark:border-t dark:border-white/20"
            >
              {loading ? (
                <span className="material-symbols-outlined animate-spin">progress_activity</span>
              ) : (
                <>
                  Create Account
                  <span className="material-symbols-outlined">arrow_forward</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-outline-variant/20 text-center">
            <p className="font-body-md text-on-surface-variant">
              Already have an account?{" "}
              <Link to="/login" className="text-primary font-bold hover:underline underline-offset-4 transition-all">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </main>

      <footer className="w-full py-8 px-margin-mobile md:px-margin-desktop border-t border-outline-variant/20 dark:border-outline-variant/30">
        <div className="max-w-container-max mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="font-label-md text-label-md text-secondary dark:text-secondary-fixed-dim">
            &copy; 2024 Modulo Learn. All rights reserved.
          </span>
          <div className="flex gap-6">
            <a className="font-label-md text-label-md text-secondary dark:text-secondary-fixed-dim hover:text-primary transition-colors" href="#">
              Privacy Policy
            </a>
            <a className="font-label-md text-label-md text-secondary dark:text-secondary-fixed-dim hover:text-primary transition-colors" href="#">
              Terms of Service
            </a>
            <a className="font-label-md text-label-md text-secondary dark:text-secondary-fixed-dim hover:text-primary transition-colors" href="#">
              Help Center
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
