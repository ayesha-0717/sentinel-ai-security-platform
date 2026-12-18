import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const requestSchema = z.object({
  alertId: z.string().uuid(),
});

function generateIncidentAnalysis(alert: {
  title: string;
  source: string;
  severity: string;
  status: string;
  description: string;
  risk_score: number | null;
}) {
  const score = alert.risk_score ?? 0;
  const severity = alert.severity.toLowerCase();

  let threatLevel = "Low";
  let explanation = "The incident requires routine monitoring.";

  if (score >= 90 || severity === "critical") {
    threatLevel = "Critical";
    explanation =
      "This incident indicates a potentially severe security threat requiring immediate investigation.";
  } else if (score >= 70 || severity === "high") {
    threatLevel = "High";
    explanation =
      "This incident indicates suspicious activity that could compromise system security.";
  } else if (score >= 40 || severity === "medium") {
    threatLevel = "Medium";
    explanation =
      "This incident contains unusual activity that should be investigated.";
  }

  const recommendations = [
    "Investigate the source IP address and review related security logs.",
    "Check for additional suspicious authentication or network activity.",
    "Preserve relevant logs and evidence for further investigation.",
  ];

  if (score >= 70) {
    recommendations.unshift(
      "Prioritize this incident and investigate it immediately."
    );
    recommendations.push(
      "Consider temporarily blocking the suspicious source IP if confirmed malicious."
    );
  }

  return {
    title: alert.title,
    threatLevel,
    riskScore: score,
    explanation,
    possibleImpact:
      "If the activity is malicious, it may lead to unauthorized access or compromise of affected systems.",
    recommendations,
    incidentStatus: alert.status,
    sourceIP: alert.source,
    disclaimer:
      "This is an automated rule-based assessment, not an AI-generated conclusion. Verify findings before taking action.",
  };
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = requestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid alert ID." },
        { status: 400 }
      );
    }

    const { data: alert, error: alertError } = await supabase
      .from("alerts")
      .select(
        "title, source, severity, status, description, risk_score"
      )
      .eq("id", validation.data.alertId)
      .eq("user_id", user.id)
      .single();

    if (alertError || !alert) {
      return NextResponse.json(
        { error: "Alert not found." },
        { status: 404 }
      );
    }

    const analysis = generateIncidentAnalysis(alert);

    return NextResponse.json({
      success: true,
      analysis,
      provider: "SentinelAI Free Rule-Based Engine",
    });
  } catch (error) {
    console.error("Incident analysis error:", error);

    return NextResponse.json(
      { error: "Unable to analyze the incident." },
      { status: 500 }
    );
  }
}