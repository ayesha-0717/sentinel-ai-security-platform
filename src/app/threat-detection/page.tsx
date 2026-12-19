"use client";

import { useEffect, useState } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  ShieldCheck,
  Activity,
  RefreshCw,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Threat = {
  id: string;
  event_type: string;
  source_ip: string;
  severity: string;
  risk_score: number;
  description: string;
  created_at: string;
};

export default function ThreatDetectionPage() {
  const [threats, setThreats] = useState<Threat[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadThreats() {
    setLoading(true);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("security_events")
      .select("*")
      .in("severity", ["Critical", "High"])
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error.message);
    } else {
      setThreats((data ?? []) as Threat[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadThreats();
  }, []);

  const critical = threats.filter(t => t.severity === "Critical").length;
  const high = threats.filter(t => t.severity === "High").length;

  return (
    <main className="min-h-screen bg-[#070B14] p-6 text-white sm:p-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              SentinelAI Security Center
            </p>
            <h1 className="mt-2 text-3xl font-bold">Threat Detection</h1>
            <p className="mt-2 text-sm text-slate-400">
              Monitor and investigate high-risk security events.
            </p>
          </div>

          <button
            onClick={loadThreats}
            className="flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-300"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#0D1422] p-6">
            <Activity className="mb-4 text-cyan-400" />
            <p className="text-sm text-slate-400">High-risk events</p>
            <h2 className="mt-2 text-3xl font-bold">{threats.length}</h2>
          </div>

          <div className="rounded-2xl border border-rose-500/20 bg-[#0D1422] p-6">
            <ShieldAlert className="mb-4 text-rose-400" />
            <p className="text-sm text-slate-400">Critical threats</p>
            <h2 className="mt-2 text-3xl font-bold">{critical}</h2>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-[#0D1422] p-6">
            <AlertTriangle className="mb-4 text-amber-400" />
            <p className="text-sm text-slate-400">High severity</p>
            <h2 className="mt-2 text-3xl font-bold">{high}</h2>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0D1422]">
          <div className="flex items-center gap-3 border-b border-white/10 p-5">
            <ShieldCheck className="text-cyan-400" />
            <h2 className="font-semibold">Detected Threats</h2>
          </div>

          {loading ? (
            <p className="p-8 text-center text-slate-400">Loading threats...</p>
          ) : threats.length === 0 ? (
            <p className="p-8 text-center text-slate-400">
              No high-risk threats detected.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/[0.03] text-slate-400">
                  <tr>
                    <th className="p-4">Event</th>
                    <th className="p-4">Source IP</th>
                    <th className="p-4">Severity</th>
                    <th className="p-4">Risk score</th>
                    <th className="p-4">Detected</th>
                  </tr>
                </thead>
                <tbody>
                  {threats.map(threat => (
                    <tr key={threat.id} className="border-t border-white/[0.06]">
                      <td className="p-4 font-medium">{threat.event_type}</td>
                      <td className="p-4 text-slate-400">{threat.source_ip}</td>
                      <td className="p-4">
                        <span className={threat.severity === "Critical" ? "text-rose-400" : "text-amber-400"}>
                          {threat.severity}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-cyan-300">
                        {threat.risk_score ?? "—"}
                      </td>
                      <td className="p-4 text-slate-400">
                        {new Date(threat.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
