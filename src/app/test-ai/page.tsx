"use client";

import { useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Activity,
  AlertTriangle,
  Globe,
  BrainCircuit,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from "lucide-react";

type Analysis = {
  title: string;
  threatLevel: string;
  riskScore: number;
  explanation: string;
  possibleImpact: string;
  recommendations: string[];
  incidentStatus: string;
  sourceIP: string;
  disclaimer: string;
};

export default function TestAIPage() {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyzeIncident() {
    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alertId: "0d11270d-d622-4982-8684-a9ec97a1a2bd",
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Analysis failed.");
      }

      setAnalysis(data.analysis);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to analyze incident."
      );
    } finally {
      setLoading(false);
    }
  }

  const critical = analysis?.threatLevel === "Critical";
  const high = analysis?.threatLevel === "High";

  return (
    <main className="min-h-screen bg-[#080D18] px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-cyan-400">
              <ShieldCheck size={21} />
              <span className="text-xs font-bold uppercase tracking-[0.25em]">
                SentinelAI Security Intelligence
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              AI Incident Analysis
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Automated security assessment and threat intelligence.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3 text-sm text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Analysis Engine Online
          </div>
        </header>

        <section className="mb-8 rounded-2xl border border-white/[0.08] bg-[#0D1422] p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-3 text-cyan-400">
              <BrainCircuit size={27} />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold">
                Security Intelligence Engine
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Analyze detected security incidents, evaluate risk levels,
                and receive recommended defensive actions.
              </p>

              <button
                onClick={analyzeIncident}
                disabled={loading}
                className="mt-6 flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Activity size={18} />
                )}
                {loading ? "Analyzing Incident..." : "Analyze Security Incident"}
              </button>
            </div>
          </div>
        </section>

        {error && (
          <div className="mb-8 rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-300">
            {error}
          </div>
        )}

        {analysis && (
          <div className="space-y-6">
            <section className="grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0D1422] p-6 md:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    Threat Classification
                  </span>
                  <ShieldAlert
                    size={21}
                    className={
                      critical || high ? "text-rose-400" : "text-amber-400"
                    }
                  />
                </div>

                <h2 className="mt-4 text-2xl font-bold">
                  {analysis.title}
                </h2>

                <span
                  className={`mt-4 inline-flex rounded-lg px-3 py-2 text-sm font-bold ${
                    critical
                      ? "bg-rose-400/10 text-rose-400"
                      : high
                        ? "bg-orange-400/10 text-orange-400"
                        : "bg-amber-400/10 text-amber-400"
                  }`}
                >
                  {analysis.threatLevel} Threat
                </span>

                <p className="mt-5 text-sm leading-7 text-slate-400">
                  {analysis.explanation}
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#0D1422] p-6">
                <span className="text-sm text-slate-400">Risk Score</span>
                <div className="mt-5 flex items-end gap-2">
                  <span className="text-5xl font-bold tabular-nums">
                    {analysis.riskScore}
                  </span>
                  <span className="pb-1 text-slate-500">/100</span>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-700"
                    style={{
                      width: `${Math.min(100, Math.max(0, analysis.riskScore))}%`,
                    }}
                  />
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Automated risk assessment
                </p>
              </div>
            </section>

            <section className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0D1422] p-6">
                <div className="flex items-center gap-3">
                  <Globe className="text-cyan-400" size={21} />
                  <h3 className="font-semibold">Incident Information</h3>
                </div>
                <div className="mt-6 space-y-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Source IP</span>
                    <span className="font-mono text-slate-200">
                      {analysis.sourceIP}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Status</span>
                    <span className="text-cyan-300">
                      {analysis.incidentStatus}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Threat Level</span>
                    <span className="text-rose-400">
                      {analysis.threatLevel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#0D1422] p-6">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="text-amber-400" size={21} />
                  <h3 className="font-semibold">Possible Impact</h3>
                </div>
                <p className="mt-5 text-sm leading-7 text-slate-400">
                  {analysis.possibleImpact}
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-white/[0.08] bg-[#0D1422] p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-400" size={22} />
                <h3 className="text-lg font-semibold">
                  Recommended Defensive Actions
                </h3>
              </div>

              <div className="mt-6 space-y-4">
                {analysis.recommendations.map((item, index) => (
                  <div key={index} className="flex gap-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-400/10 text-xs font-bold text-cyan-400">
                      {index + 1}
                    </span>
                    <p className="pt-1 text-sm leading-6 text-slate-300">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex items-start gap-3 rounded-xl border border-amber-400/10 bg-amber-400/[0.04] p-4">
              <AlertTriangle
                size={18}
                className="mt-0.5 shrink-0 text-amber-400"
              />
              <p className="text-xs leading-6 text-slate-400">
                {analysis.disclaimer}
              </p>
            </div>

            <button
              onClick={analyzeIncident}
              disabled={loading}
              className="flex items-center gap-2 text-sm text-cyan-400 transition hover:text-cyan-300 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Run Analysis Again
            </button>
          </div>
        )}
      </div>
    </main>
  );
}