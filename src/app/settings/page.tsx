"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  User,
  Lock,
  Mail,
  LogOut,
  RefreshCw,
  CheckCircle,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    async function loadAccount() {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        router.replace("/login");
        return;
      }

      setEmail(data.user.email ?? "");
      setLoading(false);
    }

    loadAccount();
  }, [router]);

  async function resetPassword() {
    if (!email) return;

    setSending(true);
    setMessage("");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });

    setMessage(
      error
        ? error.message
        : "Password reset instructions have been sent to your email."
    );

    setSending(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#070B14] text-cyan-300">
        Loading account settings...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#070B14] px-5 py-8 text-white sm:px-10">
      <div className="mx-auto max-w-5xl space-y-8">

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-300"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        <header>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-400">
            SentinelAI Security Center
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Account Settings
          </h1>
          <p className="mt-2 text-slate-400">
            Manage your account and security preferences.
          </p>
        </header>

        <section className="rounded-2xl border border-white/10 bg-[#0D1422] p-6 sm:p-8">
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
              <User size={22} />
            </div>
            <div>
              <h2 className="font-semibold">Account Information</h2>
              <p className="text-sm text-slate-400">Your registered account</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-2xl font-bold text-cyan-300">
              {email.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm text-slate-400">Email address</p>
              <p className="mt-1 break-all font-medium">{email}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-400">
                <CheckCircle size={13} /> Authenticated account
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#0D1422] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-400/10 p-3 text-violet-300">
              <Lock size={22} />
            </div>
            <div>
              <h2 className="font-semibold">Password & Security</h2>
              <p className="text-sm text-slate-400">
                Keep your account protected.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-white/[0.07] bg-white/[0.02] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-medium">Reset your password</p>
                <p className="mt-1 text-sm text-slate-400">
                  Receive a secure password reset link by email.
                </p>
              </div>
              <button
                onClick={resetPassword}
                disabled={sending}
                className="flex items-center gap-2 rounded-xl border border-violet-400/30 bg-violet-400/10 px-4 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-400/20 disabled:opacity-50"
              >
                <RefreshCw size={15} />
                {sending ? "Sending..." : "Reset Password"}
              </button>
            </div>

            {message && (
              <p className="mt-4 text-sm text-cyan-300">{message}</p>
            )}
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[0.07] p-4">
            <Shield className="text-emerald-400" size={21} />
            <div>
              <p className="text-sm font-medium">Account authentication</p>
              <p className="text-xs text-slate-400">
                Your account is protected by Supabase authentication.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-rose-500/20 bg-[#0D1422] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-rose-400/10 p-3 text-rose-400">
              <LogOut size={22} />
            </div>
            <div>
              <h2 className="font-semibold">Sign Out</h2>
              <p className="text-sm text-slate-400">
                Securely end your current session.
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="mt-6 flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
          >
            <LogOut size={16} /> Log Out
          </button>
        </section>

        <p className="text-center text-xs text-slate-500">
          SentinelAI · Security Monitoring Platform
        </p>
      </div>
    </main>
  );
}
