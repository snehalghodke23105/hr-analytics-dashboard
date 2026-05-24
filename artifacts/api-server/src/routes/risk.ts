import { Router, type IRouter } from "express";
import { db, employeesTable } from "@workspace/db";
import { eq, and, sql, count, avg } from "drizzle-orm";
import { computeRiskScore } from "../lib/riskScoring";
import { generateStayInterviewGuide } from "../lib/talkingPoints";

const router: IRouter = Router();

const FIRST_NAMES = ["Alex", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Jamie", "Avery", "Quinn", "Skyler", "Drew", "Reese", "Cameron", "Blake", "Peyton", "Dakota", "Logan", "Hayden", "Kendall", "Parker"];
const LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Martinez", "Wilson", "Anderson", "Thomas", "Lee", "Harris", "Clark", "Lewis", "Robinson", "Walker", "Hall", "Young"];

function deterministicName(id: number): string {
  const first = FIRST_NAMES[id % FIRST_NAMES.length];
  const last = LAST_NAMES[Math.floor(id / FIRST_NAMES.length) % LAST_NAMES.length];
  return `${first} ${last}`;
}

// GET /hr/stay-interviews/schedule
router.get("/hr/stay-interviews/schedule", async (req, res): Promise<void> => {
  try {
    const allEmployees = await db.select().from(employeesTable);

    const scored = allEmployees.map((e) => {
      const risk = computeRiskScore({
        satisfactionScore: e.satisfactionScore,
        overtime: e.overtime,
        workLifeBalance: e.workLifeBalance,
        yearsAtCompany: e.yearsAtCompany,
        performanceRating: e.performanceRating,
        department: e.department,
        attendanceRate: e.attendanceRate,
      });
      return { e, risk };
    });

    scored.sort((a, b) => b.risk.riskScore - a.risk.riskScore);
    const top20 = scored.slice(0, 20);

    const now = new Date();
    const month = now.toLocaleString("en-US", { month: "long", year: "numeric" });
    const totalHighRisk = scored.filter((s) => s.risk.riskLevel === "high").length;

    const employees = top20.map(({ e, risk }) => {
      const guide = generateStayInterviewGuide({
        riskScore: risk.riskScore,
        riskLevel: risk.riskLevel,
        riskFactors: risk.riskFactors,
        satisfactionScore: e.satisfactionScore,
        overtime: e.overtime,
        workLifeBalance: e.workLifeBalance,
        yearsAtCompany: e.yearsAtCompany,
        performanceRating: e.performanceRating,
        department: e.department,
        attendanceRate: e.attendanceRate,
        salary: Number(e.salary),
        id: e.id,
      });

      return {
        id: e.id,
        employeeId: e.employeeId,
        name: deterministicName(e.id),
        department: e.department,
        jobRole: e.jobRole,
        riskScore: risk.riskScore,
        riskLevel: risk.riskLevel,
        riskFactors: risk.riskFactors,
        salary: Number(e.salary),
        yearsAtCompany: e.yearsAtCompany,
        urgency: guide.urgency,
        openingQuestion: guide.openingQuestion,
        conversationGuide: guide.conversationGuide,
        redFlags: guide.redFlags,
        recommendedActions: guide.recommendedActions,
        suggestedInterviewer: guide.suggestedInterviewer,
      };
    });

    res.json({ month, totalHighRisk, employees });
  } catch (err) {
    req.log.error({ err }, "Failed to build stay-interview schedule");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/attrition/risk-scores
router.get("/hr/attrition/risk-scores", async (req, res): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
    const pageSize = Math.min(100, Math.max(1, parseInt(String(req.query.pageSize ?? "50"), 10)));
    const departmentFilter = req.query.department ? String(req.query.department) : null;
    const riskLevelFilter = req.query.riskLevel ? String(req.query.riskLevel) : null;

    const conditions = [];
    if (departmentFilter) conditions.push(eq(employeesTable.department, departmentFilter));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const allEmployees = await db
      .select()
      .from(employeesTable)
      .where(whereClause)
      .orderBy(employeesTable.id);

    const scored = allEmployees.map((e) => {
      const risk = computeRiskScore({
        satisfactionScore: e.satisfactionScore,
        overtime: e.overtime,
        workLifeBalance: e.workLifeBalance,
        yearsAtCompany: e.yearsAtCompany,
        performanceRating: e.performanceRating,
        department: e.department,
        attendanceRate: e.attendanceRate,
      });
      return {
        id: e.id,
        employeeId: e.employeeId,
        name: deterministicName(e.id),
        department: e.department,
        jobRole: e.jobRole,
        riskScore: risk.riskScore,
        riskLevel: risk.riskLevel,
        riskFactors: risk.riskFactors,
        satisfactionScore: e.satisfactionScore,
        overtime: e.overtime,
        workLifeBalance: e.workLifeBalance,
        yearsAtCompany: e.yearsAtCompany,
        performanceRating: e.performanceRating,
        salary: Number(e.salary),
      };
    });

    const filtered = riskLevelFilter
      ? scored.filter((e) => e.riskLevel === riskLevelFilter)
      : scored;

    // Sort by risk score descending
    filtered.sort((a, b) => b.riskScore - a.riskScore);

    const total = filtered.length;
    const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

    res.json({ employees: paginated, total, page, pageSize });
  } catch (err) {
    req.log.error({ err }, "Failed to compute risk scores");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/attrition/risk-summary
router.get("/hr/attrition/risk-summary", async (req, res): Promise<void> => {
  try {
    const allEmployees = await db.select().from(employeesTable);

    let high = 0, medium = 0, low = 0;
    let totalScore = 0;
    const byDept: Record<string, { scores: number[]; high: number; total: number }> = {};

    for (const e of allEmployees) {
      const risk = computeRiskScore({
        satisfactionScore: e.satisfactionScore,
        overtime: e.overtime,
        workLifeBalance: e.workLifeBalance,
        yearsAtCompany: e.yearsAtCompany,
        performanceRating: e.performanceRating,
        department: e.department,
        attendanceRate: e.attendanceRate,
      });

      if (risk.riskLevel === "high") high++;
      else if (risk.riskLevel === "medium") medium++;
      else low++;

      totalScore += risk.riskScore;

      if (!byDept[e.department]) byDept[e.department] = { scores: [], high: 0, total: 0 };
      byDept[e.department].scores.push(risk.riskScore);
      byDept[e.department].total++;
      if (risk.riskLevel === "high") byDept[e.department].high++;
    }

    const total = allEmployees.length || 1;

    const deptList = Object.entries(byDept)
      .map(([dept, d]) => ({
        department: dept,
        avgRiskScore: Number((d.scores.reduce((a, b) => a + b, 0) / (d.scores.length || 1)).toFixed(1)),
        highRiskCount: d.high,
        total: d.total,
      }))
      .sort((a, b) => b.avgRiskScore - a.avgRiskScore);

    const topRiskDepartment = deptList[0]?.department ?? "";

    // Distribution buckets 0-9, 10-19, ..., 90-100
    const buckets: Record<string, number> = {
      "0-9": 0, "10-19": 0, "20-29": 0, "30-39": 0, "40-49": 0,
      "50-59": 0, "60-69": 0, "70-79": 0, "80-89": 0, "90-100": 0,
    };
    for (const e of allEmployees) {
      const risk = computeRiskScore({
        satisfactionScore: e.satisfactionScore,
        overtime: e.overtime,
        workLifeBalance: e.workLifeBalance,
        yearsAtCompany: e.yearsAtCompany,
        performanceRating: e.performanceRating,
        department: e.department,
        attendanceRate: e.attendanceRate,
      });
      const bucket = risk.riskScore >= 90 ? "90-100" : `${Math.floor(risk.riskScore / 10) * 10}-${Math.floor(risk.riskScore / 10) * 10 + 9}`;
      if (bucket in buckets) buckets[bucket]++;
    }

    res.json({
      highRiskCount: high,
      mediumRiskCount: medium,
      lowRiskCount: low,
      highRiskPercentage: Number(((high / total) * 100).toFixed(1)),
      avgRiskScore: Number((totalScore / total).toFixed(1)),
      topRiskDepartment,
      byDepartment: deptList,
      riskScoreDistribution: Object.entries(buckets).map(([bucket, count]) => ({ bucket, count })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to compute risk summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
