"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Shield,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Activity,
  Fingerprint,
  Sparkles,
  AlertCircle,
  Loader2,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      const supabase = createClient();

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (loginError) {
        setError(loginError.message);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError(
        "Unable to connect. Please check your internet connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070b16] px-5 py-10 text-white">

      {/* Background effects */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-cyan-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/5" />

      <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-white/10 bg-[#0d1525]/90 shadow-[0_30px_100px_rgba(0,0,0,0.5)] backdrop-blur-2xl lg:grid-cols-2">

        {/* Left brand panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-gradient-to-br from-[#101d36] via-[#0c1729] to-[#08111f] p-12 lg:flex">

          <div className="absolute -right-20 top-20 h-72 w-72 rounded-full border border-cyan-400/10" />
          <div className="absolute -right-10 top-32 h-52 w-52 rounded-full border border-blue-400/10" />
          <div className="absolute bottom-20 left-10 h-64 w-64 rounded-full bg-blue-500/10 blur-[100px]" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-3 text-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.12)]">
              <Shield size={30} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-wide">
                Sentinel<span className="text-cyan-400">AI</span>
              </h1>
              <p className="text-[10px] tracking-[0.3em] text-slate-500">
                SECURITY INTELLIGENCE
              </p>
            </div>
          </div>

          <div className="relative z-10 py-12">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 text-xs text-cyan-300">
              <Sparkles size={14} />
              NEXT-GENERATION CYBER DEFENSE
            </div>

            <h2 className="max-w-lg text-5xl font-bold leading-[1.15] tracking-tight">
              Your digital world.
              <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                Protected by intelligence.
              </span>
            </h2>

            <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
              Experience intelligent security monitoring, real-time threat
              detection, and AI-powered incident insights in one powerful
              security platform.
            </p>

            <div className="mt-12 flex items-center gap-5">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                <Fingerprint size={29} />
              </div>

              <div>
                <p className="font-semibold">Intelligent Protection</p>
                <p className="mt-1 text-xs text-slate-500">
                  Smarter visibility. Stronger defense.
                </p>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-500">
            <span>© 2026 SentinelAI</span>

            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
              Security environment
            </span>
          </div>
        </section>

        {/* Login form */}
        <section className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-14">

          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-cyan-400/10 p-2.5 text-cyan-300">
              <Shield size={25} />
            </div>

            <h1 className="text-xl font-bold">
              Sentinel<span className="text-cyan-400">AI</span>
            </h1>
          </div>

          <div className="mb-9">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
              <LockKeyhole size={23} />
            </div>

            <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-cyan-400">
              SECURE ACCESS
            </p>

            <h2 className="text-3xl font-bold tracking-tight">
              Welcome back
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              Sign in to access your security command center.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Email address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-700/80 bg-[#080f1d] px-4 transition focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/10">
                <Mail size={18} className="text-slate-500" />

                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@example.com"
                  className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-700/80 bg-[#080f1d] px-4 transition focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/10">
                <LockKeyhole size={18} className="text-slate-500" />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-500 transition hover:text-cyan-300"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
              >
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Forgot password */}
            <div className="flex justify-end text-xs">
              <Link
                href="/forgot-password"
                className="text-cyan-400 transition hover:text-cyan-300"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-4 text-sm font-bold text-[#06111d] shadow-[0_8px_30px_rgba(6,182,212,0.2)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(6,182,212,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in securely
                  <ArrowRight
                    size={18}
                    className="transition group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-800" />
            <span className="text-xs text-slate-600">SECURITY FIRST</span>
            <div className="h-px flex-1 bg-slate-800" />
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-4">
            <ShieldCheck
              size={19}
              className="mt-0.5 shrink-0 text-emerald-400"
            />

            <div>
              <p className="text-xs font-semibold text-emerald-300">
                Secure environment
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                Authentication powered by Supabase.
              </p>
            </div>
          </div>

          <p className="mt-8 text-center text-sm text-slate-400">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-cyan-400 transition hover:text-cyan-300"
            >
              Create account
            </Link>
          </p>

          <p className="mt-5 text-center text-xs text-slate-600">
            SentinelAI · Intelligent Cybersecurity Platform
          </p>
        </section>
      </div>

      <div className="pointer-events-none absolute bottom-5 right-6 hidden items-center gap-2 text-[10px] tracking-widest text-slate-700 md:flex">
        <Activity size={13} />
        SECURITY OPERATIONS
      </div>
    </main>
  );
}