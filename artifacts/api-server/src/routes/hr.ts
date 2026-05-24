import { Router, type IRouter } from "express";
import { db, employeesTable } from "@workspace/db";
import { sql, eq, and, count, avg, min, max } from "drizzle-orm";
import { logger } from "../lib/logger";

const router: IRouter = Router();

// GET /hr/summary
router.get("/hr/summary", async (req, res): Promise<void> => {
  try {
    const [totals] = await db
      .select({
        total: count(),
        attrited: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
        active: sql<number>`COUNT(*) FILTER (WHERE attrition = 'No')`,
        avgSalary: avg(employeesTable.salary),
        avgSatisfaction: avg(employeesTable.satisfactionScore),
        promotedCount: sql<number>`COUNT(*) FILTER (WHERE promoted = 'Yes')`,
        overtimeCount: sql<number>`COUNT(*) FILTER (WHERE overtime = 'Yes')`,
        avgTenure: avg(employeesTable.yearsAtCompany),
        femaleCount: sql<number>`COUNT(*) FILTER (WHERE gender = 'Female')`,
        avgPerformance: avg(employeesTable.performanceRating),
      })
      .from(employeesTable);

    const thisMonth = new Date();
    const monthStr = `${thisMonth.getFullYear()}-${String(thisMonth.getMonth() + 1).padStart(2, "0")}`;
    const [hiringResult] = await db
      .select({ hires: count() })
      .from(employeesTable)
      .where(sql`LEFT(hire_date, 7) = ${monthStr}`);

    const total = Number(totals.total) || 1;
    res.json({
      totalEmployees: Number(totals.total),
      activeEmployees: Number(totals.active),
      totalAttrited: Number(totals.attrited),
      attritionRate: Number(((Number(totals.attrited) / total) * 100).toFixed(2)),
      avgSalary: Number(Number(totals.avgSalary).toFixed(2)),
      avgSatisfactionScore: Number(Number(totals.avgSatisfaction).toFixed(2)),
      promotionRate: Number(((Number(totals.promotedCount) / total) * 100).toFixed(2)),
      overtimePercentage: Number(((Number(totals.overtimeCount) / total) * 100).toFixed(2)),
      avgTenureYears: Number(Number(totals.avgTenure).toFixed(1)),
      genderRatio: Number(((Number(totals.femaleCount) / total) * 100).toFixed(1)),
      hiringRateThisMonth: Number(hiringResult?.hires ?? 0),
      avgPerformanceScore: Number(Number(totals.avgPerformance).toFixed(2)),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch HR summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/employees
router.get("/hr/employees", async (req, res): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
    const pageSize = Math.min(100, Math.max(1, parseInt(String(req.query.pageSize ?? "50"), 10)));
    const offset = (page - 1) * pageSize;

    const conditions = [];
    if (req.query.department) conditions.push(eq(employeesTable.department, String(req.query.department)));
    if (req.query.attrition) conditions.push(eq(employeesTable.attrition, String(req.query.attrition)));
    if (req.query.gender) conditions.push(eq(employeesTable.gender, String(req.query.gender)));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult, employees] = await Promise.all([
      db.select({ total: count() }).from(employeesTable).where(whereClause),
      db
        .select()
        .from(employeesTable)
        .where(whereClause)
        .limit(pageSize)
        .offset(offset)
        .orderBy(employeesTable.id),
    ]);

    res.json({
      employees: employees.map((e) => ({
        ...e,
        salary: Number(e.salary),
      })),
      total: Number(totalResult[0]?.total ?? 0),
      page,
      pageSize,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch employees");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/attrition/by-department
router.get("/hr/attrition/by-department", async (req, res): Promise<void> => {
  try {
    const rows = await db
      .select({
        department: employeesTable.department,
        total: count(),
        attrited: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
        avgSatisfaction: avg(employeesTable.satisfactionScore),
      })
      .from(employeesTable)
      .groupBy(employeesTable.department)
      .orderBy(employeesTable.department);

    res.json(
      rows.map((r) => ({
        department: r.department,
        total: Number(r.total),
        attrited: Number(r.attrited),
        attritionRate: Number(((Number(r.attrited) / (Number(r.total) || 1)) * 100).toFixed(2)),
        avgSatisfaction: Number(Number(r.avgSatisfaction).toFixed(2)),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch attrition by department");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/attrition/trends
router.get("/hr/attrition/trends", async (req, res): Promise<void> => {
  try {
    const attritions = await db
      .select({
        month: sql<string>`LEFT(hire_date, 7)`,
        attritions: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
        hires: count(),
      })
      .from(employeesTable)
      .groupBy(sql`LEFT(hire_date, 7)`)
      .orderBy(sql`LEFT(hire_date, 7)`);

    res.json(
      attritions.map((r) => ({
        month: r.month,
        attritions: Number(r.attritions),
        hires: Number(r.hires),
        netChange: Number(r.hires) - Number(r.attritions),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch attrition trends");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/attrition/risk-factors
router.get("/hr/attrition/risk-factors", async (req, res): Promise<void> => {
  try {
    const [overtimeRows, satisfactionRows, tenureRows, workLifeRows] = await Promise.all([
      db
        .select({
          factor: employeesTable.overtime,
          total: count(),
          attrited: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
        })
        .from(employeesTable)
        .groupBy(employeesTable.overtime),
      db
        .select({
          factor: sql<string>`CASE WHEN satisfaction_score < 2.5 THEN 'Low (<2.5)' WHEN satisfaction_score < 3.5 THEN 'Medium (2.5-3.5)' ELSE 'High (>3.5)' END`,
          total: count(),
          attrited: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
        })
        .from(employeesTable)
        .groupBy(sql`CASE WHEN satisfaction_score < 2.5 THEN 'Low (<2.5)' WHEN satisfaction_score < 3.5 THEN 'Medium (2.5-3.5)' ELSE 'High (>3.5)' END`),
      db
        .select({
          factor: sql<string>`CASE WHEN years_at_company <= 1 THEN '0-1 yrs' WHEN years_at_company <= 3 THEN '2-3 yrs' WHEN years_at_company <= 5 THEN '4-5 yrs' ELSE '5+ yrs' END`,
          total: count(),
          attrited: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
        })
        .from(employeesTable)
        .groupBy(sql`CASE WHEN years_at_company <= 1 THEN '0-1 yrs' WHEN years_at_company <= 3 THEN '2-3 yrs' WHEN years_at_company <= 5 THEN '4-5 yrs' ELSE '5+ yrs' END`),
      db
        .select({
          factor: sql<string>`CAST(work_life_balance AS TEXT)`,
          total: count(),
          attrited: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
        })
        .from(employeesTable)
        .groupBy(sql`CAST(work_life_balance AS TEXT)`),
    ]);

    const result = [
      ...overtimeRows.map((r) => ({
        factor: `Overtime: ${r.factor}`,
        category: "Overtime",
        attritionRate: Number(((Number(r.attrited) / (Number(r.total) || 1)) * 100).toFixed(2)),
        employeeCount: Number(r.total),
      })),
      ...satisfactionRows.map((r) => ({
        factor: `Satisfaction ${r.factor}`,
        category: "Satisfaction",
        attritionRate: Number(((Number(r.attrited) / (Number(r.total) || 1)) * 100).toFixed(2)),
        employeeCount: Number(r.total),
      })),
      ...tenureRows.map((r) => ({
        factor: `Tenure ${r.factor}`,
        category: "Tenure",
        attritionRate: Number(((Number(r.attrited) / (Number(r.total) || 1)) * 100).toFixed(2)),
        employeeCount: Number(r.total),
      })),
      ...workLifeRows.map((r) => ({
        factor: `Work-Life Balance: ${r.factor}`,
        category: "Work-Life Balance",
        attritionRate: Number(((Number(r.attrited) / (Number(r.total) || 1)) * 100).toFixed(2)),
        employeeCount: Number(r.total),
      })),
    ];

    res.json(result.sort((a, b) => b.attritionRate - a.attritionRate));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch risk factors");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/departments
router.get("/hr/departments", async (req, res): Promise<void> => {
  try {
    const rows = await db
      .select({
        department: employeesTable.department,
        headcount: count(),
        avgSalary: avg(employeesTable.salary),
        avgSatisfaction: avg(employeesTable.satisfactionScore),
        attrited: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
        promoted: sql<number>`COUNT(*) FILTER (WHERE promoted = 'Yes')`,
        overtime: sql<number>`COUNT(*) FILTER (WHERE overtime = 'Yes')`,
        avgPerformance: avg(employeesTable.performanceRating),
      })
      .from(employeesTable)
      .groupBy(employeesTable.department)
      .orderBy(employeesTable.department);

    res.json(
      rows.map((r) => {
        const total = Number(r.headcount) || 1;
        return {
          department: r.department,
          headcount: Number(r.headcount),
          avgSalary: Number(Number(r.avgSalary).toFixed(2)),
          avgSatisfaction: Number(Number(r.avgSatisfaction).toFixed(2)),
          attritionRate: Number(((Number(r.attrited) / total) * 100).toFixed(2)),
          promotionRate: Number(((Number(r.promoted) / total) * 100).toFixed(2)),
          overtimeRate: Number(((Number(r.overtime) / total) * 100).toFixed(2)),
          avgPerformance: Number(Number(r.avgPerformance).toFixed(2)),
        };
      })
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch departments");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/demographics/age
router.get("/hr/demographics/age", async (req, res): Promise<void> => {
  try {
    const rows = await db
      .select({
        ageGroup: sql<string>`CASE WHEN age < 25 THEN 'Under 25' WHEN age < 35 THEN '25-34' WHEN age < 45 THEN '35-44' WHEN age < 55 THEN '45-54' ELSE '55+' END`,
        count: count(),
        attrited: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
      })
      .from(employeesTable)
      .groupBy(sql`CASE WHEN age < 25 THEN 'Under 25' WHEN age < 35 THEN '25-34' WHEN age < 45 THEN '35-44' WHEN age < 55 THEN '45-54' ELSE '55+' END`);

    const order = ["Under 25", "25-34", "35-44", "45-54", "55+"];
    res.json(
      rows
        .map((r) => ({
          ageGroup: r.ageGroup,
          count: Number(r.count),
          attritionRate: Number(((Number(r.attrited) / (Number(r.count) || 1)) * 100).toFixed(2)),
        }))
        .sort((a, b) => order.indexOf(a.ageGroup) - order.indexOf(b.ageGroup))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch age demographics");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/demographics/gender
router.get("/hr/demographics/gender", async (req, res): Promise<void> => {
  try {
    const [totalResult, rows] = await Promise.all([
      db.select({ total: count() }).from(employeesTable),
      db
        .select({
          gender: employeesTable.gender,
          count: count(),
          avgSalary: avg(employeesTable.salary),
          attrited: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
        })
        .from(employeesTable)
        .groupBy(employeesTable.gender),
    ]);

    const total = Number(totalResult[0]?.total ?? 1);
    res.json(
      rows.map((r) => ({
        gender: r.gender,
        count: Number(r.count),
        percentage: Number(((Number(r.count) / total) * 100).toFixed(1)),
        avgSalary: Number(Number(r.avgSalary).toFixed(2)),
        attritionRate: Number(((Number(r.attrited) / (Number(r.count) || 1)) * 100).toFixed(2)),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch gender demographics");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/demographics/education
router.get("/hr/demographics/education", async (req, res): Promise<void> => {
  try {
    const [totalResult, rows] = await Promise.all([
      db.select({ total: count() }).from(employeesTable),
      db
        .select({
          education: employeesTable.education,
          count: count(),
          avgSalary: avg(employeesTable.salary),
          attrited: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
        })
        .from(employeesTable)
        .groupBy(employeesTable.education),
    ]);

    const total = Number(totalResult[0]?.total ?? 1);
    res.json(
      rows.map((r) => ({
        education: r.education,
        count: Number(r.count),
        percentage: Number(((Number(r.count) / total) * 100).toFixed(1)),
        avgSalary: Number(Number(r.avgSalary).toFixed(2)),
        attritionRate: Number(((Number(r.attrited) / (Number(r.count) || 1)) * 100).toFixed(2)),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch education demographics");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/salary/by-department
router.get("/hr/salary/by-department", async (req, res): Promise<void> => {
  try {
    const rows = await db
      .select({
        department: employeesTable.department,
        avgSalary: avg(employeesTable.salary),
        minSalary: min(employeesTable.salary),
        maxSalary: max(employeesTable.salary),
        medianSalary: sql<number>`PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY CAST(salary AS NUMERIC))`,
      })
      .from(employeesTable)
      .groupBy(employeesTable.department)
      .orderBy(sql`avg(CAST(salary AS NUMERIC)) DESC`);

    res.json(
      rows.map((r) => ({
        department: r.department,
        avgSalary: Number(Number(r.avgSalary).toFixed(2)),
        minSalary: Number(Number(r.minSalary).toFixed(2)),
        maxSalary: Number(Number(r.maxSalary).toFixed(2)),
        medianSalary: Number(Number(r.medianSalary).toFixed(2)),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch salary by department");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/salary/by-role
router.get("/hr/salary/by-role", async (req, res): Promise<void> => {
  try {
    const rows = await db
      .select({
        jobRole: employeesTable.jobRole,
        department: employeesTable.department,
        avgSalary: avg(employeesTable.salary),
        employeeCount: count(),
      })
      .from(employeesTable)
      .groupBy(employeesTable.jobRole, employeesTable.department)
      .orderBy(sql`avg(CAST(salary AS NUMERIC)) DESC`);

    res.json(
      rows.map((r) => ({
        jobRole: r.jobRole,
        department: r.department,
        avgSalary: Number(Number(r.avgSalary).toFixed(2)),
        employeeCount: Number(r.employeeCount),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch salary by role");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/satisfaction
router.get("/hr/satisfaction", async (req, res): Promise<void> => {
  try {
    const [distribution, byDepartment, byOvertime] = await Promise.all([
      db
        .select({
          score: sql<number>`ROUND(satisfaction_score)::INTEGER`,
          count: count(),
        })
        .from(employeesTable)
        .groupBy(sql`ROUND(satisfaction_score)::INTEGER`)
        .orderBy(sql`ROUND(satisfaction_score)::INTEGER`),
      db
        .select({
          department: employeesTable.department,
          avgScore: avg(employeesTable.satisfactionScore),
        })
        .from(employeesTable)
        .groupBy(employeesTable.department)
        .orderBy(sql`avg(satisfaction_score) DESC`),
      db
        .select({
          overtime: employeesTable.overtime,
          avgScore: avg(employeesTable.satisfactionScore),
          count: count(),
        })
        .from(employeesTable)
        .groupBy(employeesTable.overtime),
    ]);

    const labels: Record<number, string> = { 1: "Very Dissatisfied", 2: "Dissatisfied", 3: "Neutral", 4: "Satisfied", 5: "Very Satisfied" };

    res.json({
      distribution: distribution.map((r) => ({
        label: labels[Number(r.score)] ?? String(r.score),
        score: Number(r.score),
        count: Number(r.count),
      })),
      byDepartment: byDepartment.map((r) => ({
        department: r.department,
        avgScore: Number(Number(r.avgScore).toFixed(2)),
      })),
      byOvertime: byOvertime.map((r) => ({
        overtime: r.overtime,
        avgScore: Number(Number(r.avgScore).toFixed(2)),
        count: Number(r.count),
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch satisfaction analysis");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/hiring/trends
router.get("/hr/hiring/trends", async (req, res): Promise<void> => {
  try {
    const rows = await db
      .select({
        month: sql<string>`LEFT(hire_date, 7)`,
        department: employeesTable.department,
        hires: count(),
      })
      .from(employeesTable)
      .groupBy(sql`LEFT(hire_date, 7)`, employeesTable.department)
      .orderBy(sql`LEFT(hire_date, 7)`, employeesTable.department);

    res.json(
      rows.map((r) => ({
        month: r.month,
        hires: Number(r.hires),
        department: r.department,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch hiring trends");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/promotions
router.get("/hr/promotions", async (req, res): Promise<void> => {
  try {
    const [totals, byDepartment, byTenure] = await Promise.all([
      db
        .select({
          total: count(),
          promoted: sql<number>`COUNT(*) FILTER (WHERE promoted = 'Yes')`,
        })
        .from(employeesTable),
      db
        .select({
          department: employeesTable.department,
          total: count(),
          promoted: sql<number>`COUNT(*) FILTER (WHERE promoted = 'Yes')`,
        })
        .from(employeesTable)
        .groupBy(employeesTable.department),
      db
        .select({
          tenureGroup: sql<string>`CASE WHEN years_at_company <= 2 THEN '0-2 yrs' WHEN years_at_company <= 5 THEN '3-5 yrs' WHEN years_at_company <= 10 THEN '6-10 yrs' ELSE '10+ yrs' END`,
          total: count(),
          promoted: sql<number>`COUNT(*) FILTER (WHERE promoted = 'Yes')`,
        })
        .from(employeesTable)
        .groupBy(sql`CASE WHEN years_at_company <= 2 THEN '0-2 yrs' WHEN years_at_company <= 5 THEN '3-5 yrs' WHEN years_at_company <= 10 THEN '6-10 yrs' ELSE '10+ yrs' END`),
    ]);

    const total = Number(totals[0]?.total ?? 1);
    res.json({
      overallRate: Number(((Number(totals[0]?.promoted ?? 0) / total) * 100).toFixed(2)),
      byDepartment: byDepartment.map((r) => ({
        department: r.department,
        total: Number(r.total),
        promoted: Number(r.promoted),
        promotionRate: Number(((Number(r.promoted) / (Number(r.total) || 1)) * 100).toFixed(2)),
      })),
      byTenure: byTenure.map((r) => ({
        tenureGroup: r.tenureGroup,
        promotionRate: Number(((Number(r.promoted) / (Number(r.total) || 1)) * 100).toFixed(2)),
        count: Number(r.total),
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch promotion analysis");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/overtime
router.get("/hr/overtime", async (req, res): Promise<void> => {
  try {
    const rows = await db
      .select({
        department: employeesTable.department,
        total: count(),
        overtimeCount: sql<number>`COUNT(*) FILTER (WHERE overtime = 'Yes')`,
        attritionWithOvertime: sql<number>`COUNT(*) FILTER (WHERE overtime = 'Yes' AND attrition = 'Yes')`,
        attritionWithoutOvertime: sql<number>`COUNT(*) FILTER (WHERE overtime = 'No' AND attrition = 'Yes')`,
        noOvertimeCount: sql<number>`COUNT(*) FILTER (WHERE overtime = 'No')`,
      })
      .from(employeesTable)
      .groupBy(employeesTable.department)
      .orderBy(employeesTable.department);

    res.json(
      rows.map((r) => ({
        department: r.department,
        total: Number(r.total),
        overtimeCount: Number(r.overtimeCount),
        overtimeRate: Number(((Number(r.overtimeCount) / (Number(r.total) || 1)) * 100).toFixed(2)),
        attritionWithOvertime: Number(((Number(r.attritionWithOvertime) / (Number(r.overtimeCount) || 1)) * 100).toFixed(2)),
        attritionWithoutOvertime: Number(((Number(r.attritionWithoutOvertime) / (Number(r.noOvertimeCount) || 1)) * 100).toFixed(2)),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch overtime analysis");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hr/tenure
router.get("/hr/tenure", async (req, res): Promise<void> => {
  try {
    const rows = await db
      .select({
        tenureGroup: sql<string>`CASE WHEN years_at_company = 0 THEN '<1 yr' WHEN years_at_company <= 2 THEN '1-2 yrs' WHEN years_at_company <= 5 THEN '3-5 yrs' WHEN years_at_company <= 10 THEN '6-10 yrs' ELSE '10+ yrs' END`,
        count: count(),
        attrited: sql<number>`COUNT(*) FILTER (WHERE attrition = 'Yes')`,
        avgSalary: avg(employeesTable.salary),
      })
      .from(employeesTable)
      .groupBy(sql`CASE WHEN years_at_company = 0 THEN '<1 yr' WHEN years_at_company <= 2 THEN '1-2 yrs' WHEN years_at_company <= 5 THEN '3-5 yrs' WHEN years_at_company <= 10 THEN '6-10 yrs' ELSE '10+ yrs' END`);

    const order = ["<1 yr", "1-2 yrs", "3-5 yrs", "6-10 yrs", "10+ yrs"];
    res.json(
      rows
        .map((r) => ({
          tenureGroup: r.tenureGroup,
          count: Number(r.count),
          attritionRate: Number(((Number(r.attrited) / (Number(r.count) || 1)) * 100).toFixed(2)),
          avgSalary: Number(Number(r.avgSalary).toFixed(2)),
        }))
        .sort((a, b) => order.indexOf(a.tenureGroup) - order.indexOf(b.tenureGroup))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch tenure analysis");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
