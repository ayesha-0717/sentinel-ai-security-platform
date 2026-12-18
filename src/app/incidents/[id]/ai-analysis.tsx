"use client";

import { useState } from "react";
import {
  BrainCircuit,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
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

export default function AIAnalysis({
  alertId,
}: {
  alertId: string;
}) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyzeIncident() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Analysis failed.");
      }

      setAnalysis(data.analysis);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const isCritical =
    analysis?.threatLevel.toLowerCase() === "critical";

  return (
    <section className="mt-8 rounded-2xl border border-cyan-400/20 bg-[#0b1425] p-6 shadow-xl shadow-cyan-950/10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-400">
            <BrainCircuit size={25} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">
              Automated Incident Analysis
            </h2>
            <p className="text-sm text-slate-400">
              SentinelAI Security Intelligence
            </p>
          </div>
        </div>

        <button
          onClick={analyzeIncident}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Sparkles size={17} />
          )}
          {loading ? "Analyzing..." : "Analyze Incident"}
        </button>
      </div>

      {error && (
        <p className="mt-5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300">
          {error}
        </p>
      )}

      {analysis && (
        <div className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-sm text-slate-400">Threat classification</p>
              <div className="mt-2 flex items-center gap-2">
                <ShieldAlert
                  className={isCritical ? "text-rose-400" : "text-amber-400"}
                />
                <span className="text-xl font-bold text-white">
                  {analysis.threatLevel}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-sm text-slate-400">Risk score</p>
              <p className="mt-2 text-2xl font-bold text-cyan-400">
                {analysis.riskScore}/100
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-cyan-400"
                  style={{
                    width: `${Math.min(100, Math.max(0, analysis.riskScore))}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="font-semibold text-white">Incident explanation</h3>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              {analysis.explanation}
            </p>
          </div>

          <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-5">
            <h3 className="flex items-center gap-2 font-semibold text-amber-300">
              <AlertTriangle size={18} />
              Possible impact
            </h3>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              {analysis.possibleImpact}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] p-5">
            <h3 className="flex items-center gap-2 font-semibold text-emerald-300">
              <CheckCircle2 size={18} />
              Recommended actions
            </h3>
            <ul className="mt-3 space-y-3">
              {analysis.recommendations.map((item, index) => (
                <li key={index} className="flex gap-3 text-sm text-slate-300">
                  <span className="text-emerald-400">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs leading-6 text-slate-500">
            {analysis.disclaimer}
          </p>
        </div>
      )}
    </section>
  );
}