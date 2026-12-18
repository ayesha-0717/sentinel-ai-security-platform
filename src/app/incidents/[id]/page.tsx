import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldAlert,
  Clock,
  Globe,
  Activity,
  FileText,
  ShieldCheck,
} from "lucide-react";

import StatusUpdater from "./status-updater";
import AIAnalysis from "./ai-analysis";

type PageProps = {
  params: Promise<{ id: string }>;
};


export const instant = false;

export default async function IncidentDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Fetch incident details
  const { data: incident, error } = await supabase
    .from("alerts")
    .select(
      "id, title, source, severity, status, description, created_at, risk_score"
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !incident) {
    notFound();
  }

  // Fetch incident activity history
  const { data: activities, error: activityError } = await supabase
    .from("incident_activity")
    .select("id, action, old_status, new_status, created_at")
    .eq("alert_id", id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (activityError) {
    console.error(
      "Activity history loading error:",
      activityError.message
    );
  }

  // Severity styling
  const severityColor =
    incident.severity === "Critical"
      ? "text-rose-400 bg-rose-500/10 border-rose-500/20"
      : incident.severity === "High"
        ? "text-orange-400 bg-orange-500/10 border-orange-500/20"
        : incident.severity === "Medium"
          ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
          : "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";

  return (
    <main className="min-h-screen bg-[#080D18] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Back to Dashboard */}
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        {/* Incident Heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-cyan-400">
            <ShieldAlert size={20} />
            <span className="text-xs font-bold uppercase tracking-[0.2em]">
              Incident Investigation
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {incident.title}
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Incident ID: {incident.id}
          </p>
        </div>

        {/* Incident Statistics */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {/* Severity */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-5">
            <ShieldAlert className="mb-4 text-rose-400" />
            <p className="text-xs text-slate-500">Severity</p>
            <span
              className={`mt-2 inline-block rounded-lg border px-3 py-1 text-sm font-semibold ${severityColor}`}
            >
              {incident.severity}
            </span>
          </div>

          {/* Risk Score */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-5">
            <Activity className="mb-4 text-cyan-400" />
            <p className="text-xs text-slate-500">Risk Score</p>
            <p className="mt-2 text-2xl font-bold">
              {incident.risk_score ?? "—"}
              {incident.risk_score !== null ? "/100" : ""}
            </p>
          </div>

          {/* Status Updater */}
          <StatusUpdater
            incidentId={incident.id}
            initialStatus={incident.status}
          />

          {/* Detection Time */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-5">
            <Clock className="mb-4 text-violet-400" />
            <p className="text-xs text-slate-500">Detected At</p>
            <p className="mt-2 text-sm font-semibold">
              {new Date(incident.created_at).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Incident Information */}
        <div className="mt-6 grid gap-5 lg:grid-cols-3">

          {/* Description */}
          <section className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-6 lg:col-span-2">
            <div className="mb-5 flex items-center gap-3">
              <FileText className="text-cyan-400" />
              <h2 className="font-semibold">
                Incident Description
              </h2>
            </div>

            <p className="text-sm leading-7 text-slate-400">
              {incident.description || "No description available."}
            </p>
          </section>

          {/* Source Information */}
          <section className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-6">
            <div className="mb-5 flex items-center gap-3">
              <Globe className="text-cyan-400" />
              <h2 className="font-semibold">
                Source Information
              </h2>
            </div>

            <p className="mb-2 text-xs text-slate-500">
              Source IP
            </p>

            <p className="break-all font-mono text-sm text-cyan-300">
              {incident.source || "Unknown"}
            </p>
          </section>
        </div>

        {/* Incident Activity Timeline */}
        <section className="mt-6 rounded-2xl border border-white/[0.07] bg-[#0D1422] p-6">

          <div className="mb-6 flex items-center gap-3">
            <Activity className="text-cyan-400" size={20} />

            <div>
              <h2 className="text-lg font-semibold text-white">
                Incident Activity
              </h2>

              <p className="text-xs text-slate-500">
                History of investigation and status changes
              </p>
            </div>
          </div>

          {!activities || activities.length === 0 ? (
            <p className="text-sm text-slate-400">
              No activity recorded yet.
            </p>
          ) : (
            <div className="space-y-6">

              {activities.map((activity, index) => (
                <div
                  key={activity.id}
                  className="relative flex gap-4"
                >
                  <div className="flex flex-col items-center">

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-400">
                      <ShieldCheck size={17} />
                    </div>

                    {index !== activities.length - 1 && (
                      <div className="mt-2 h-full w-px bg-white/10" />
                    )}
                  </div>

                  <div className="pb-2">

                    <p className="text-sm font-semibold text-white">
                      {activity.action}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {activity.old_status} → {activity.new_status}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      {new Date(
                        activity.created_at
                      ).toLocaleString()}
                    </p>

                  </div>
                </div>
              ))}

            </div>
          )}
        </section>

      </div>
      <AIAnalysis alertId={incident.id} />
    </main>
  );
}




