"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  FileText,
  Download,
  RefreshCw,
  ShieldAlert,
  Activity,
  CheckCircle2,
  Clock,
  ArrowLeft,
  AlertTriangle,
} from "lucide-react";

type Incident = {
  id: string;
  title: string;
  source: string;
  severity: string;
  status: string;
  risk_score: number;
  description: string;
  created_at: string;
};

export default function ReportsPage() {
  const [supabase] = useState(() => createClient());
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReports() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("alerts")
      .select(
        "id, title, source, severity, status, risk_score, description, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) {
      setError(error.message);
      setIncidents([]);
    } else {
      setIncidents((data ?? []) as Incident[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadReports();
  }, []);

  const critical = incidents.filter(
    (item) => item.severity.toLowerCase() === "critical"
  ).length;

  const high = incidents.filter(
    (item) => item.severity.toLowerCase() === "high"
  ).length;

  const open = incidents.filter(
    (item) => item.status.toLowerCase() === "open"
  ).length;

  const resolved = incidents.filter(
    (item) => item.status.toLowerCase() === "resolved"
  ).length;

  function exportCSV() {
    const columns = [
      "Incident ID",
      "Title",
      "Source IP",
      "Severity",
      "Risk Score",
      "Status",
      "Description",
      "Detected At",
    ];

    const escapeCSV = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = incidents.map((item) => [
      item.id,
      item.title,
      item.source,
      item.severity,
      item.risk_score,
      item.status,
      item.description,
      new Date(item.created_at).toISOString(),
    ]);

    const csv = [
      columns.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `sentinelai-incident-report-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const cards = [
    {
      label: "Total Incidents",
      value: incidents.length,
      icon: Activity,
      color: "text-cyan-400",
      bg: "bg-cyan-400/10",
    },
    {
      label: "Critical Threats",
      value: critical,
      icon: ShieldAlert,
      color: "text-rose-400",
      bg: "bg-rose-400/10",
    },
    {
      label: "Open Incidents",
      value: open,
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-400/10",
    },
    {
      label: "Resolved Incidents",
      value: resolved,
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10",
    },
  ];

  return (
    <main className="min-h-screen bg-[#070d19] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-3 flex items-center gap-2 text-cyan-400">
              <FileText size={20} />
              <span className="text-xs font-bold uppercase tracking-[0.2em]">
                Security Intelligence
              </span>
            </div>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Incident Reports
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Review security incidents and export investigation records.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={loadReports}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm hover:bg-white/[0.08] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={exportCSV}
              disabled={loading || incidents.length === 0}
              className="flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
            >
              <Download size={17} />
              Export CSV
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.label}
                className="rounded-2xl border border-white/[0.08] bg-[#101a2b] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">{card.label}</p>
                  <div className={`rounded-xl p-2.5 ${card.bg}`}>
                    <Icon className={card.color} size={21} />
                  </div>
                </div>

                <p className={`mt-5 text-3xl font-bold ${card.color}`}>
                  {loading ? "—" : card.value}
                </p>
              </div>
            );
          })}
        </div>

        <section className="rounded-2xl border border-white/[0.08] bg-[#101a2b] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Incident Overview</h2>
              <p className="mt-1 text-sm text-slate-400">
                Current incident severity distribution.
              </p>
            </div>
            <AlertTriangle className="text-cyan-400" size={23} />
          </div>

          <div className="mt-7 space-y-5">
            {[
              { label: "Critical", count: critical, color: "bg-rose-400" },
              { label: "High", count: high, color: "bg-orange-400" },
              {
                label: "Medium",
                count: incidents.filter(
                  (i) => i.severity.toLowerCase() === "medium"
                ).length,
                color: "bg-amber-400",
              },
              {
                label: "Low",
                count: incidents.filter(
                  (i) => i.severity.toLowerCase() === "low"
                ).length,
                color: "bg-emerald-400",
              },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-300">{item.label}</span>
                  <span className="text-slate-400">
                    {loading ? "—" : item.count}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{
                      width: `${
                        loading || incidents.length === 0
                          ? 0
                          : (item.count / incidents.length) * 100
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101a2b]">
          <div className="border-b border-white/[0.07] p-5">
            <h2 className="font-bold">Incident Records</h2>
            <p className="mt-1 text-sm text-slate-400">
              Latest 500 incident records from your account.
            </p>
          </div>

          {error && (
            <p className="m-5 rounded-xl bg-rose-500/10 p-4 text-sm text-rose-300">
              Failed to load reports: {error}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-white/[0.025] text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Incident</th>
                  <th className="px-6 py-4">Source</th>
                  <th className="px-6 py-4">Severity</th>
                  <th className="px-6 py-4">Risk</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Date</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center text-slate-400">
                      Loading incident reports...
                    </td>
                  </tr>
                ) : incidents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center text-slate-400">
                      No incident records found.
                    </td>
                  </tr>
                ) : (
                  incidents.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => (window.location.href = `/incidents/${item.id}`)}
                      className="cursor-pointer border-t border-white/[0.05] transition hover:bg-white/[0.035]"
                    >
                      <td className="px-6 py-5">
                        <p className="font-semibold text-white">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.id.slice(0, 8)}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-300">
                        {item.source}
                      </td>

                      <td className="px-6 py-5 text-sm">
                        {item.severity}
                      </td>

                      <td className="px-6 py-5 font-bold text-cyan-400">
                        {item.risk_score ?? 0}/100
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-300">
                        {item.status}
                      </td>

                      <td className="px-6 py-5 text-xs text-slate-400">
                        {new Date(item.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <p className="text-center text-xs text-slate-600">
          SentinelAI Security Intelligence · Incident Reporting Module
        </p>
      </div>
    </main>
  );
}