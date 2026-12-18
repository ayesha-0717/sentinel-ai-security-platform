export type Severity = "Critical" | "High" | "Medium" | "Low";

type RiskInput = {
  severity: Severity;
  failedAttempts?: number;
  suspiciousActivity?: boolean;
};

export function calculateRiskScore({
  severity,
  failedAttempts = 0,
  suspiciousActivity = false,
}: RiskInput): number {
  const severityScores: Record<Severity, number> = {
    Critical: 95,
    High: 80,
    Medium: 55,
    Low: 25,
  };

  let score = severityScores[severity];

  // Increase risk for repeated failed attempts
  if (failedAttempts >= 10) {
    score += 5;
  } else if (failedAttempts >= 5) {
    score += 3;
  }

  // Increase risk for suspicious activity
  if (suspiciousActivity) {
    score += 5;
  }

  // Keep score between 0 and 100
  return Math.min(Math.max(score, 0), 100);
}