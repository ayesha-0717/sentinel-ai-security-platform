"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Activity,
  Search,
  ShieldAlert,
  RefreshCw,
  AlertTriangle,
  Clock,
  Globe,
  Filter,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

type SecurityEvent = {
  id: string;
  event_type: string;
  source_ip: string;
  severity: string;
  risk_score: number;
  description: string;
  created_at: string;
};

export default function EventsPage() {
  const supabase = createClient();

  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("All");
  const [error, setError] = useState("");

  async function loadEvents() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("security_events")
      .select(
        "id, event_type, source_ip, severity, risk_score, description, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      setError(error.message);
      setEvents([]);
    } else {
      setEvents((data ?? []) as SecurityEvent[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch = [
        event.event_type,
        event.source_ip,
        event.description,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesSeverity =
        severity === "All" ||
        event.severity.toLowerCase() === severity.toLowerCase();

      return matchesSearch && matchesSeverity;
    });
  }, [events, search, severity]);

  const criticalCount = events.filter(
    (e) => e.severity.toLowerCase() === "critical"
  ).length;

  const highCount = events.filter(
    (e) => e.severity.toLowerCase() === "high"
  ).length;

  const getSeverityStyle = (value: string) => {
    switch (value.toLowerCase()) {
      case "critical":
        return "border-rose-500/20 bg-rose-500/10 text-rose-400";
      case "high":
        return "border-orange-500/20 bg-orange-500/10 text-orange-400";
      case "medium":
        return "border-amber-500/20 bg-amber-500/10 text-amber-400";
      default:
        return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";
    }
  };

  return (
    <main className="min-h-screen bg-[#070d19] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-3 flex items-center gap-2 text-cyan-400">
              <Activity size={20} />
              <span className="text-xs font-bold uppercase tracking-[0.2em]">
                Security Operations
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Security Event Explorer
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Monitor, search and investigate security events across your environment.
            </p>
          </div>

          <button
            onClick={loadEvents}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold transition hover:bg-white/[0.08] disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Events
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.08] bg-[#101a2b] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Total Events</span>
              <Activity className="text-cyan-400" size={21} />
            </div>
            <p className="mt-4 text-3xl font-bold">{events.length}</p>
            <p className="mt-1 text-xs text-slate-500">Latest 100 records</p>
          </div>

          <div className="rounded-2xl border border-rose-500/10 bg-[#101a2b] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Critical Events</span>
              <ShieldAlert className="text-rose-400" size={21} />
            </div>
            <p className="mt-4 text-3xl font-bold text-rose-400">
              {criticalCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">Require urgent review</p>
          </div>

          <div className="rounded-2xl border border-orange-500/10 bg-[#101a2b] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">High Severity</span>
              <AlertTriangle className="text-orange-400" size={21} />
            </div>
            <p className="mt-4 text-3xl font-bold text-orange-400">
              {highCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">High priority events</p>
          </div>

          <div className="rounded-2xl border border-cyan-500/10 bg-[#101a2b] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Filtered Results</span>
              <Filter className="text-cyan-400" size={21} />
            </div>
            <p className="mt-4 text-3xl font-bold text-cyan-400">
              {filteredEvents.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">Matching your filters</p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101a2b]">
          <div className="border-b border-white/[0.07] p-5">
            <h2 className="text-lg font-bold">Event Logs</h2>
            <p className="mt-1 text-sm text-slate-400">
              Search and filter your recorded security activity.
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search event, IP address or description..."
                  className="w-full rounded-xl border border-white/10 bg-[#080f1e] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50"
                />
              </div>

              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#080f1e] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
              >
                <option value="All">All Severities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="m-5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300">
              Unable to load events: {error}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-white/[0.025] text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Event</th>
                  <th className="px-6 py-4">Source IP</th>
                  <th className="px-6 py-4">Severity</th>
                  <th className="px-6 py-4">Risk Score</th>
                  <th className="px-6 py-4">Detected At</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-slate-400">
                      <RefreshCw className="mx-auto mb-3 animate-spin text-cyan-400" />
                      Loading security events...
                    </td>
                  </tr>
                ) : filteredEvents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-slate-400">
                      No matching security events found.
                    </td>
                  </tr>
                ) : (
                  filteredEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="border-t border-white/[0.05] transition hover:bg-white/[0.035]"
                    >
                      <td className="max-w-xs px-6 py-5">
                        <p className="font-semibold text-white">
                          {event.event_type}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {event.description}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <span className="inline-flex items-center gap-2 text-sm text-slate-300">
                          <Globe size={15} className="text-cyan-400" />
                          {event.source_ip}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${getSeverityStyle(event.severity)}`}>
                          {event.severity}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className="font-bold text-cyan-400">
                          {event.risk_score ?? 0}/100
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-400">
                        <span className="inline-flex items-center gap-2">
                          <Clock size={14} />
                          {new Date(event.created_at).toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-white/[0.07] px-6 py-4 text-xs text-slate-500">
            Displaying up to 100 security events from your account.
          </div>
        </section>
      </div>
    </main>
  );
}