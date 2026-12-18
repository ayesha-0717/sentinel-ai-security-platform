"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Shield,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Fingerprint,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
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
      setError("Unable to connect. Please check your internet connection.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#070B16] text-white flex items-center justify-center p-5">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 overflow-hidden rounded-3xl border border-white/10 bg-[#0D1425] shadow-2xl">

        <section className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#101F3B] via-[#10172D] to-[#17102D]">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-cyan-400/10 border border-cyan-300/20">
                <Shield className="w-7 h-7 text-cyan-300" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-wide">SentinelAI</h1>
                <p className="text-xs text-slate-400">INTELLIGENT SECURITY</p>
              </div>
            </div>

            <div className="mt-24">
              <p className="text-cyan-300 text-sm font-semibold tracking-[0.25em]">
                SECURITY OPERATIONS CENTER
              </p>
              <h2 className="mt-5 text-5xl font-bold leading-tight">
                Your security.
                <br />
                <span className="text-cyan-300">One step ahead.</span>
              </h2>
              <p className="mt-6 max-w-md text-slate-400 leading-7">
                Monitor security events, identify suspicious activity,
                and gain intelligent insights with your AI-powered
                cybersecurity platform.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm text-slate-400">
            <ShieldCheck className="w-5 h-5 text-cyan-300" />
            Secure access to your security workspace
          </div>
        </section>

        <section className="flex flex-col justify-center p-7 sm:p-12 lg:p-16">
          <div className="max-w-md w-full mx-auto">
            <div className="lg:hidden flex items-center gap-3 mb-12">
              <Shield className="w-8 h-8 text-cyan-300" />
              <span className="text-2xl font-bold">SentinelAI</span>
            </div>

            <div className="mb-9">
              <div className="inline-flex p-3 rounded-xl bg-cyan-400/10 text-cyan-300 mb-6">
                <Fingerprint size={27} />
              </div>
              <p className="text-cyan-300 text-xs font-bold tracking-[0.25em]">
                WELCOME BACK
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold mt-3">
                Sign in to SentinelAI
              </h2>
              <p className="text-slate-400 mt-3">
                Enter your credentials to access your workspace.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Email address
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080E1C] px-4 focus-within:border-cyan-400 transition">
                  <Mail size={18} className="text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-transparent py-4 outline-none text-white placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Password
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080E1C] px-4 focus-within:border-cyan-400 transition">
                  <LockKeyhole size={18} className="text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-transparent py-4 outline-none text-white placeholder:text-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-500 hover:text-cyan-300"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                  <AlertCircle size={19} className="shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 rounded-xl bg-cyan-400 py-4 font-bold text-slate-950 hover:bg-cyan-300 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in securely
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-400">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-cyan-300 hover:text-cyan-200"
              >
                Create account
              </Link>
            </div>

            <div className="mt-10 border-t border-white/10 pt-6 text-center">
              <p className="text-xs text-slate-500">
                SentinelAI · Intelligent Cybersecurity Platform
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}