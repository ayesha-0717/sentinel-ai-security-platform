"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Loader2, ShieldCheck } from "lucide-react";

type StatusUpdaterProps = {
  incidentId: string;
  initialStatus: string;
};

export default function StatusUpdater({
  incidentId,
  initialStatus,
}: StatusUpdaterProps) {
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const supabase = createClient();

  async function updateStatus(newStatus: string) {
    setLoading(true);
    setMessage("");

    const { data: userData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !userData.user) {
      setMessage("Please log in again.");
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from("alerts")
      .update({ status: newStatus })
      .eq("id", incidentId)
      .eq("user_id", userData.user.id);

    if (error) {
  setMessage("Unable to update status. Please try again.");
} else {
  const { error: activityError } = await supabase
    .from("incident_activity")
    .insert({
      user_id: userData.user.id,
      alert_id: incidentId,
      actor_user_id: userData.user.id,
      action: "Status changed",
      old_status: status,
      new_status: newStatus,
    });

  setStatus(newStatus);

  if (activityError) {
    console.error("Activity history error:", activityError.message);
    setMessage("Status updated, but activity history could not be saved.");
  } else {
    setMessage("Incident status updated successfully.");
  }
}

    setLoading(false);
  }

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-5">
      <ShieldCheck className="mb-4 text-emerald-400" />

      <p className="mb-3 text-xs text-slate-500">
        Update Incident Status
      </p>

      <select
        value={status}
        onChange={(event) => updateStatus(event.target.value)}
        disabled={loading}
        className="w-full rounded-lg border border-white/10 bg-[#111B2C] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400 disabled:opacity-50"
      >
        <option value="Open">Open</option>
        <option value="Investigating">Investigating</option>
        <option value="Resolved">Resolved</option>
      </select>

      {loading && (
        <p className="mt-3 flex items-center gap-2 text-xs text-cyan-400">
          <Loader2 size={14} className="animate-spin" />
          Updating...
        </p>
      )}

      {message && (
        <p className="mt-3 text-xs text-slate-400">
          {message}
        </p>
      )}
    </div>
  );
}