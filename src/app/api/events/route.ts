import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculateRiskScore, type Severity } from "@/lib/risk-scoring";
import { z } from "zod";

const eventSchema = z.object({
  event_type: z.string().min(1).max(100),
  source_ip: z.string().min(1).max(45),
  severity: z.enum(["Critical", "High", "Medium", "Low"]),
  description: z.string().min(1).max(1000),
  failed_attempts: z.number().int().min(0).max(1000).optional(),
  suspicious_activity: z.boolean().optional(),
});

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
    const validation = eventSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid event data", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const event = validation.data;

    const riskScore = calculateRiskScore({
      severity: event.severity as Severity,
      failedAttempts: event.failed_attempts,
      suspiciousActivity: event.suspicious_activity,
    });

    const { data: savedEvent, error } = await supabase
      .from("security_events")
      .insert({
        user_id: user.id,
        event_type: event.event_type,
        source_ip: event.source_ip,
        severity: event.severity,
        risk_score: riskScore,
        description: event.description,
        raw_data: {
          failed_attempts: event.failed_attempts ?? 0,
          suspicious_activity: event.suspicious_activity ?? false,
        },
      })
      .select()
      .single();

    if (error) {
      console.error("Event ingestion error:", error.message);

      return NextResponse.json(
        { error: "Unable to save security event." },
        { status: 500 }
      );
    }
    // Automatically create an alert for detected threats
    if (riskScore >= 70) {
      const { error: alertError } = await supabase
        .from("alerts")
        .insert({
          user_id: user.id,
          event_id: savedEvent.id,
          title: event.event_type,
          source: event.source_ip,
          severity: event.severity,
          status: "Open",
          description: event.description,
          risk_score: riskScore,
        });

      if (alertError) {
        console.error("Alert creation error:", alertError.message);

        return NextResponse.json(
          {
            message: "Event saved, but alert creation failed.",
            event: savedEvent,
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      {
        message: "Security event recorded successfully.",
        event: savedEvent,
        risk_score: riskScore,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Event API error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}