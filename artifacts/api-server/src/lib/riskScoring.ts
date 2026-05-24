export interface RiskInput {
  satisfactionScore: number;
  overtime: string;
  workLifeBalance: number;
  yearsAtCompany: number;
  performanceRating: number;
  department: string;
  attendanceRate: number;
}

export interface RiskResult {
  riskScore: number;
  riskLevel: "high" | "medium" | "low";
  riskFactors: string[];
}

const HIGH_RISK_DEPTS = new Set(["Customer Support", "Sales"]);

export function computeRiskScore(emp: RiskInput): RiskResult {
  let score = 0;
  const factors: string[] = [];

  // Satisfaction (max 30 pts) — biggest predictor
  if (emp.satisfactionScore < 2.0) {
    score += 30;
    factors.push("Very low satisfaction score");
  } else if (emp.satisfactionScore < 3.0) {
    score += 20;
    factors.push("Low satisfaction score");
  } else if (emp.satisfactionScore < 3.5) {
    score += 10;
  }

  // Overtime (max 20 pts)
  if (emp.overtime === "Yes") {
    score += 20;
    factors.push("Working overtime");
  }

  // Work-life balance (max 15 pts)
  if (emp.workLifeBalance === 1) {
    score += 15;
    factors.push("Poor work-life balance");
  } else if (emp.workLifeBalance === 2) {
    score += 10;
    factors.push("Below-average work-life balance");
  }

  // Early tenure = higher flight risk (max 15 pts)
  if (emp.yearsAtCompany === 0) {
    score += 15;
    factors.push("Less than 1 year at company");
  } else if (emp.yearsAtCompany <= 2) {
    score += 10;
    factors.push("Early tenure (1-2 years)");
  } else if (emp.yearsAtCompany <= 4) {
    score += 5;
  }

  // Low performance can indicate disengagement (max 10 pts)
  if (emp.performanceRating === 1) {
    score += 10;
    factors.push("Low performance rating");
  } else if (emp.performanceRating === 2) {
    score += 6;
    factors.push("Below-average performance");
  }

  // High-risk department bonus (max 8 pts)
  if (HIGH_RISK_DEPTS.has(emp.department)) {
    score += 8;
    factors.push(`High-turnover department (${emp.department})`);
  }

  // Attendance issues (max 5 pts)
  if (emp.attendanceRate < 90) {
    score += 5;
    factors.push("Low attendance rate");
  } else if (emp.attendanceRate < 93) {
    score += 3;
  }

  // Compound: overtime + low satisfaction together
  if (emp.overtime === "Yes" && emp.satisfactionScore < 3.0) {
    score += 5;
    factors.push("Overtime compounded with low satisfaction");
  }

  const capped = Math.min(100, score);
  const riskLevel: "high" | "medium" | "low" =
    capped >= 70 ? "high" : capped >= 40 ? "medium" : "low";

  return { riskScore: capped, riskLevel, riskFactors: factors };
}
