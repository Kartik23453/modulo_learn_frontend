import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { auth } from "../api/auth";

export default function Login() {
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await auth.login({ email, password });
      localStorage.setItem("token", res.token);
      localStorage.setItem("uid", res.uid);
      if (remember) localStorage.setItem("remember", "true");
      navigate("/", { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface dark:bg-mesh transition-colors duration-300">
      {/* atmospheric blurs - dark only */}
      <div className="hidden dark:block fixed top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="hidden dark:block fixed bottom-1/4 right-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-[100px] pointer-events-none" />

      <header className="w-full top-0 sticky z-50 bg-surface/80 backdrop-blur-md dark:bg-transparent">
        <div className="flex justify-between items-center px-margin-mobile py-4 max-w-container-max mx-auto">
          <span className="font-headline-lg text-headline-lg font-bold text-primary tracking-tight">
            Modulo Learn
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              className="neumorphic-raised p-2 rounded-full flex items-center justify-center text-primary transition-all hover:opacity-80 cursor-pointer"
              aria-label="Toggle theme"
            >
              <span className="material-symbols-outlined">
                {theme === "light" ? "dark_mode" : "light_mode"}
              </span>
            </button>
            <button className="neumorphic-raised p-2 rounded-full flex items-center justify-center text-primary transition-all hover:opacity-80 cursor-pointer" aria-label="Help">
              <span className="material-symbols-outlined">help_outline</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center px-margin-mobile py-12 relative">
        <div className="glass-card w-full max-w-md rounded-2xl p-8 md:p-12">
          <div className="text-center mb-10">
            <div className="inline-block p-4 rounded-3xl neumorphic-raised dark:indigo-glow mb-6">
              <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                auto_stories
              </span>
            </div>
            <h1 className="font-headline-md text-headline-md text-on-background dark:text-[#F4F4FA] mb-2">
              Welcome Back
            </h1>
            <p className="text-on-surface-variant font-body-md">
              {theme === "light"
                ? "Empower your knowledge journey today."
                : "Continue your learning journey with Modulo Learn."}
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="font-label-md text-label-md text-on-surface-variant px-1" htmlFor="email">
                Email Address
              </label>
              <div className="neumorphic-pressed dark:neumorphic-inset rounded-xl flex items-center px-4 py-3 group transition-all">
                <span className="material-symbols-outlined text-outline group-focus-within:text-primary mr-3 text-xl transition-colors">
                  alternate_email
                </span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="bg-transparent border-none focus:ring-0 w-full text-body-md text-on-surface placeholder:text-outline/50 outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="password">
                  Password
                </label>
                <a className="font-label-sm text-label-sm text-primary hover:underline transition-all" href="#">
                  Forgot Password?
                </a>
              </div>
              <div className="neumorphic-pressed dark:neumorphic-inset rounded-xl flex items-center px-4 py-3 group transition-all">
                <span className="material-symbols-outlined text-outline group-focus-within:text-primary mr-3 text-xl transition-colors">
                  lock
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-transparent border-none focus:ring-0 w-full text-body-md text-on-surface placeholder:text-outline/50 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-outline hover:text-primary transition-colors cursor-pointer"
                  tabIndex={-1}
                >
                  <span className="material-symbols-outlined text-xl">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 px-1">
              <input
                id="remember"
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded border-outline-variant bg-surface-container-low text-primary focus:ring-primary"
              />
              <label className="font-body-md text-label-sm text-on-surface-variant" htmlFor="remember">
                Remember this device
              </label>
            </div>

{error && (
              <div className="flex items-center gap-2 px-1 py-2 text-error font-body-sm text-body-sm">
                <span className="material-symbols-outlined text-lg">error_outline</span>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-on-primary font-headline-sm text-headline-sm py-4 rounded-xl primary-glow dark:shadow-lg dark:shadow-primary/20 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-8 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="material-symbols-outlined animate-spin">progress_activity</span>
              ) : (
                <>
                  Sign In
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </>
              )}
            </button>
          </form>

          <p className="text-center mt-10 font-body-md text-on-surface-variant">
            {theme === "light" ? "New to the platform?" : "Don't have an account?"}{" "}
            <Link to="/signup" className="text-primary font-semibold dark:font-bold hover:underline">
              {theme === "light" ? "Create Account" : "Sign up for free"}
            </Link>
          </p>
        </div>
      </main>

      <footer className="w-full py-8">
        <div className="flex flex-col md:flex-row justify-between items-center px-margin-mobile gap-4 max-w-container-max mx-auto">
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            &copy; 2024 Modulo Learn. All rights reserved.
          </span>
          <div className="flex gap-6">
            <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" href="#">
              Privacy Policy
            </a>
            <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" href="#">
              Terms of Service
            </a>
            <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" href="#">
              Help Center
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
