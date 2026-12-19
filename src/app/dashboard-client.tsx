"use client";
import Link from "next/link";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  LayoutDashboard,
  Activity,
  AlertTriangle,
  FileText,
  Settings,
  Search,
  Bell,
  ShieldCheck,
  Globe,
  LockKeyhole,
  TrendingUp,
  ArrowUpRight,
  Menu,
  LogOut,
  X,
  Clock,
  ChevronRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const stats = [
  {
    title: "Total Events",
    value: "0",
    change: "Live",
    icon: Activity,
    color: "text-cyan-400",
    bg: "bg-cyan-400/10",
  },
  {
    title: "Threats Detected",
    value: "0",
    change: "Live",
    icon: AlertTriangle,
    color: "text-rose-400",
    bg: "bg-rose-400/10",
  },
  {
    title: "Active Incidents",
    value: "0",
    change: "Live",
    icon: Shield,
    color: "text-amber-400",
    bg: "bg-amber-400/10",
  },
  {
    title: "Security Score",
    value: "â€”",
    change: "Pending",
    icon: ShieldCheck,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
  },
];

 type DashboardAlert = {
  id: string;
  title: string;
  source: string;
  severity: string;
  time: string;
  status: string;
  description: string;
  riskScore: number;
};
 
const navigation = [
  { label: "Overview", icon: LayoutDashboard, href: "/" },
  { label: "Security Events", icon: Activity, href: "/events" },
  { label: "Threat Detection", icon: AlertTriangle, href: "/threat-detection" },
  { label: "Incident Reports", icon: FileText, href: "/reports" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

export default function DashboardClient() {
  const router = useRouter();
  const handleAlertClick = (alertId: string) => {
  router.push(`/incidents/${alertId}`);
};
  const [supabase] = useState(() => createClient());
  const [userEmail, setUserEmail] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [alerts, setAlerts] = useState<DashboardAlert[]>([]);
const [isLoadingAlerts, setIsLoadingAlerts] = useState(true);
const [totalEvents, setTotalEvents] = useState(0);
const [threatsDetected, setThreatsDetected] = useState(0);
const [activeIncidents, setActiveIncidents] = useState(0);
const [securityScore, setSecurityScore] = useState<number | null>(null);
const [activityBars, setActivityBars] = useState<number[]>(Array(7).fill(0));
const [activityLabels, setActivityLabels] = useState<string[]>([]);

 useEffect(() => {
  let active = true;

  async function loadUser() {
    try {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      setUserEmail(data.user.email ?? "");

      const { count: eventCount, error: eventError } = await supabase
        .from("security_events")
        .select("*", { count: "exact", head: true });

      if (eventError) {
        console.error("Event count error:", eventError.message);
      } else {
        setTotalEvents(eventCount ?? 0);
      }

      const { count: threatCount, error: threatError } = await supabase
        .from("security_events")
        .select("*", { count: "exact", head: true })
        .in("severity", ["Critical", "High"]);

      if (threatError) {
        console.error("Threat count error:", threatError.message);
      } else {
        setThreatsDetected(threatCount ?? 0);
      }

      const { count: activeCount, error: activeError } = await supabase
        .from("alerts")
        .select("*", { count: "exact", head: true })
        .eq("status", "Open");

      if (activeError) {
        console.error("Active incidents error:", activeError.message);
      } else {
        setActiveIncidents(activeCount ?? 0);
      }

      const { data: events, error: scoreError } = await supabase
        .from("security_events")
        .select("severity");

      if (scoreError) {
        console.error("Security score error:", scoreError.message);
      } else {
        const total = events?.length ?? 0;
        const critical = events?.filter(event => event.severity === "Critical").length ?? 0;
        const high = events?.filter(event => event.severity === "High").length ?? 0;
        const medium = events?.filter(event => event.severity === "Medium").length ?? 0;

        const score = total === 0
          ? 100
          : Math.max(0, Math.round(100 - ((critical * 30 + high * 15 + medium * 5) / total)));

        setSecurityScore(score);
      }

      const startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      startDate.setDate(startDate.getDate() - 6);

      const { data: recentEvents, error: chartError } = await supabase
        .from("security_events")
        .select("created_at")
        .gte("created_at", startDate.toISOString())
        .order("created_at", { ascending: true });

      if (chartError) {
        console.error("Chart data error:", chartError.message);
      } else {
        const dates = Array.from({ length: 7 }, (_, index) => {
          const date = new Date(startDate);
          date.setDate(startDate.getDate() + index);
          return date;
        });

        const dateKey = (date: Date) =>
          `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

        const dailyCounts = Array(7).fill(0);

        (recentEvents ?? []).forEach(event => {
          const index = dates.findIndex(
            date => dateKey(date) === dateKey(new Date(event.created_at))
          );

          if (index !== -1) dailyCounts[index]++;
        });

        setActivityBars(dailyCounts);
        setActivityLabels(
          dates.map(date =>
            date.toLocaleDateString("en-US", { weekday: "short" })
          )
        );
      }

      const { data: alertRows, error: alertsError } = await supabase
        .from("alerts")
        .select("id, title, source, severity, status, description, risk_score, created_at")
        .order("created_at", { ascending: false })
        .limit(50);

      if (!active) return;

      if (alertsError) {
        console.error("Failed to load alerts:", alertsError.message);
      } else {
        setAlerts(
          (alertRows ?? []).map(alert => ({
            id: alert.id,
            title: alert.title,
            source: alert.source ?? "Unknown",
            severity: alert.severity,
            time: new Date(alert.created_at).toLocaleString(),
            status: alert.status,
            description: alert.description ?? "No description available.",
            riskScore: alert.risk_score ?? 0,
          }))
        );
      }

      setIsLoadingAlerts(false);
    } catch (error) {
      console.error("Dashboard loading error:", error);
      if (active) setIsLoadingAlerts(false);
    }
  }

  loadUser();

  return () => {
    active = false;
  };
}, [router, supabase]);
  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        setIsLoggingOut(false);
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setIsLoggingOut(false);
    }
  }

  const filteredAlerts = alerts.filter((alert) =>
    `${alert.id} ${alert.title} ${alert.source}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#070B14] text-slate-100">
      <div className="flex min-h-screen">
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/[0.07] bg-[#0B1120] transition-transform duration-300 lg:static lg:translate-x-0 ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-white/[0.07] px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600">
                <Shield className="h-6 w-6 text-slate-950" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">
                  Sentinel<span className="text-cyan-400">AI</span>
                </h1>
                <p className="text-[10px] uppercase tracking-widest text-slate-500">
                  Security Intelligence
                </p>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-400 lg:hidden"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="px-5 pt-8">
            <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Workspace
            </p>
            <nav className="space-y-2">
              {navigation.map((item, index) => {
  const Icon = item.icon;

  return (
    <Link
      key={item.label}
      href={item.href || "/"}
      onClick={() => setMobileMenuOpen(false)}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
        index === 0
          ? "border border-cyan-400/20 bg-cyan-400/10 font-semibold text-cyan-300"
          : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
      }`}
    >
      <Icon className="h-4 w-4" />
      {item.label}
    </Link>
  );
})}
            </nav>
          </div>

          <div className="mt-auto p-5">
            <div className="rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.05] p-4">
              <div className="mb-3 flex items-center gap-2">
                <LockKeyhole className="h-4 w-4 text-cyan-400" />
                <span className="text-xs font-semibold text-slate-200">
                  System Protected
                </span>
              </div>
              <p className="text-xs leading-5 text-slate-400">
                Your security monitoring workspace is active.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                <span className="text-[10px] text-emerald-400">
                  DEMO ENVIRONMENT
                </span>
              </div>
            </div>
            <p className="mt-5 text-center text-[10px] text-slate-600">
              SENTINELAI v1.0.0
            </p>
          </div>
        </aside>

        {mobileMenuOpen && (
          <button
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
          />
        )}

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] bg-[#070B14]/90 px-5 py-4 backdrop-blur-xl sm:px-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="text-slate-400 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-6 w-6" />
              </button>
              <div>
                <h2 className="text-lg font-bold text-white">
                  Security Overview
                </h2>
                <p className="text-xs text-slate-500">
                  Monitor, detect and respond to security threats.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 md:flex">
                <Globe className="h-4 w-4 text-emerald-400" />
                <span className="text-xs text-slate-300">All Systems</span>
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </div>

              <button
                className="relative rounded-lg border border-white/[0.08] bg-white/[0.03] p-2.5 text-slate-400"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-400" />
              </button>

              <div className="hidden text-right sm:block">
                <p className="max-w-40 truncate text-xs font-semibold text-slate-200">
                  {userEmail || "Analyst"}
                </p>
                <p className="text-[10px] text-emerald-400">Authenticated</p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-sm font-bold text-slate-950">
                SA
              </div>

              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex items-center gap-2 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/20 disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                {isLoggingOut ? "Signing out..." : "Logout"}
              </button>
            </div>
          </header>

          <div className="space-y-8 p-5 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-cyan-400" />
                  <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">
                    Command Center
                  </p>
                </div>
                <h2 className="text-2xl font-bold text-white sm:text-3xl">
                  Good to see you, Analyst.
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Here&apos;s what&apos;s happening across your security environment.
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-slate-400">
                <Clock className="h-4 w-4" />
                Live dashboard preview
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-5 transition hover:-translate-y-1 hover:border-cyan-400/20"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-400">{stat.title}</p>
                      <div className={`rounded-xl p-2.5 ${stat.bg}`}>
                        <Icon className={`h-5 w-5 ${stat.color}`} />
                      </div>
                    </div>
                    <div className="mt-5 flex items-end justify-between">
                      <h3 className="text-3xl font-bold text-white">
                       {stat.title === "Total Events"
  ? totalEvents.toLocaleString()
  : stat.title === "Threats Detected"
    ? threatsDetected.toLocaleString()
    : stat.title === "Active Incidents"
      ? activeIncidents.toLocaleString()
      : stat.title === "Security Score"
        ? securityScore === null
          ? "Calculating..."
          : `${securityScore}%`
        : stat.value}
                      </h3>
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
                        <TrendingUp className="h-3 w-3" />
                        {stat.change}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] text-slate-600">
                      Compared with previous period
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="grid gap-5 xl:grid-cols-3">
              <div className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-5 sm:p-6 xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-white">Threat Activity</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Actual security events recorded over the last 7 days
                    </p>
                  </div>
                  <span className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-slate-400">
                    Last 7 days
                  </span>
                </div>
                <div className="mt-8 flex h-48 items-end gap-2 sm:gap-3">
                  {activityBars.map((height, index) => (
                    <div key={index} className="group flex h-full flex-1 items-end">
                      <div
                        style={{
  height: `${height === 0 ? 0 : Math.max((height / Math.max(...activityBars)) * 100, 8)}%`,
}}
                        className="w-full rounded-t-md bg-gradient-to-t from-blue-600/40 to-cyan-400 transition group-hover:from-blue-500"
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-between border-t border-white/[0.06] pt-4 text-[10px] text-slate-600">
                  <span>00:00</span>
                  <span>06:00</span>
                  <span>12:00</span>
                  <span>18:00</span>
                  <span>24:00</span>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white">Security Posture</h3>
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                </div>
                <div className="flex flex-col items-center py-7">
                  <div className="relative flex h-40 w-40 items-center justify-center rounded-full border-[10px] border-emerald-400/20">
                    <div className="absolute inset-[-10px] rounded-full border-[10px] border-emerald-400 border-b-transparent border-l-transparent rotate-[-25deg]" />
                    <div className="text-center">
                      <p className="text-4xl font-bold text-white">94.8</p>
                      <p className="mt-1 text-[10px] uppercase tracking-widest text-slate-500">
                        Out of 100
                      </p>
                    </div>
                  </div>
                  <p className="mt-5 text-sm font-semibold text-emerald-400">
                    Excellent Protection
                  </p>
                  <p className="mt-2 text-center text-xs leading-5 text-slate-500">
                    Illustrative score for the demo dashboard.
                  </p>
                </div>
                <div className="space-y-3 border-t border-white/[0.06] pt-4">
                  {[
                    ["Network Security", "96%"],
                    ["Access Control", "92%"],
                    ["Threat Response", "89%"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-slate-400">{label}</span>
                        <span className="text-slate-200">{value}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          style={{ width: value }}
                          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0D1422]">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] p-5 sm:p-6">
                <div>
                  <h3 className="font-semibold text-white">Recent Alerts</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Review recent security events and their status.
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2">
                  <Search className="h-4 w-4 text-slate-500" />
                  <input
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search alerts..."
                    className="w-32 bg-transparent text-xs text-white outline-none placeholder:text-slate-600 sm:w-44"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4 font-semibold">Alert</th>
                      <th className="px-6 py-4 font-semibold">Source</th>
                      <th className="px-6 py-4 font-semibold">Severity</th>
                      <th className="px-6 py-4 font-semibold">Time</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAlerts.length === 0 ? (
  <tr>
    <td
      colSpan={6}
      className="px-6 py-10 text-center text-sm text-slate-400"
    >
      {isLoadingAlerts
        ? "Loading alerts..."
        : "No alerts found. Add an alert in Supabase to see it here."}
    </td>
  </tr>
) : (
  filteredAlerts.map((alert) => (
                      <tr
  key={alert.id}
  onClick={() => handleAlertClick(alert.id)}
  className="cursor-pointer border-b border-white/[0.04] transition hover:bg-white/[0.04]"
>
                        <td className="px-6 py-4">
                          <p className="text-xs font-semibold text-slate-200">
                            {alert.title}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-600">
                            {alert.id}
                          </p>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-slate-400">
                          {alert.source}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`rounded-md px-2.5 py-1 text-[10px] font-bold ${
                              alert.severity === "Critical"
                                ? "bg-rose-500/10 text-rose-400"
                                : alert.severity === "High"
                                  ? "bg-orange-500/10 text-orange-400"
                                  : alert.severity === "Medium"
                                    ? "bg-amber-500/10 text-amber-400"
                                    : "bg-cyan-500/10 text-cyan-400"
                            }`}
                          >
                            {alert.severity}
                          </span>
                        </td>
                        <td className="px-6 py-4">
  <span
    className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] font-semibold ${
      alert.status === "Open"
        ? "border border-rose-400/20 bg-rose-400/10 text-rose-400"
        : alert.status === "Investigating"
          ? "border border-amber-400/20 bg-amber-400/10 text-amber-400"
          : alert.status === "Resolved"
            ? "border border-emerald-400/20 bg-emerald-400/10 text-emerald-400"
            : "border border-slate-400/20 bg-slate-400/10 text-slate-400"
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {alert.status}
  </span>
</td>
                        <td className="px-6 py-4">
  <span
    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-semibold ${
      alert.status === "Open"
        ? "border-rose-400/20 bg-rose-400/10 text-rose-400"
        : alert.status === "Investigating"
          ? "border-amber-400/20 bg-amber-400/10 text-amber-400"
          : alert.status === "Resolved"
            ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-400"
            : "border-slate-400/20 bg-slate-400/10 text-slate-400"
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {alert.status}
  </span>
</td>
                        <td className="px-6 py-4">
                          <ChevronRight className="h-4 w-4 text-slate-600" />
                          </td>
                      </tr>
                    ))
                  )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
         </section>
      </div>
    </main>
  );
}  





