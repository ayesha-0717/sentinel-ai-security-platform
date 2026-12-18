"use client";

import { useState } from "react";

export default function TestApiPage() {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendTestEvent() {
    setLoading(true);
    setResult("");

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_type: "Suspicious Login Activity",
          source_ip: "192.168.1.200",
          severity: "High",
          description: "Multiple failed login attempts detected.",
          failed_attempts: 10,
          suspicious_activity: true,
        }),
      });

      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
    } catch {
      setResult("Unable to connect to API.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080D18] p-8 text-white">
      <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#0D1422] p-8">
        <h1 className="text-2xl font-bold">SentinelAI API Tester</h1>

        <p className="mt-3 text-sm text-slate-400">
          Test automatic security event risk scoring.
        </p>

        <button
          onClick={sendTestEvent}
          disabled={loading}
          className="mt-6 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Send Test Security Event"}
        </button>

        {result && (
          <pre className="mt-6 overflow-x-auto rounded-xl bg-black/40 p-4 text-sm text-cyan-300">
            {result}
          </pre>
        )}
      </div>
    </main>
  );
}