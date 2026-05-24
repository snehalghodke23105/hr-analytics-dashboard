import { useState, useEffect } from "react";
import { useGetAttritionRiskScores, useGetAttritionRiskSummary } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { DashboardHeader } from "@/components/shared/dashboard-header";
import { ChartCard, CustomTooltip } from "@/components/shared/chart-card";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CHART_COLORS } from "@/lib/constants";
import { formatNumber, formatPercent } from "@/lib/formatters";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { CSVLink } from "react-csv";
import { Download, AlertTriangle, ShieldAlert, ShieldCheck, Shield } from "lucide-react";

const DEPARTMENTS = [
  "All", "Engineering", "Sales", "Marketing", "Finance", "HR",
  "Operations", "Customer Support", "Product", "Data Science", "Legal",
];

const RISK_LEVELS = ["all", "high", "medium", "low"] as const;

function RiskBadge({ level }: { level: string }) {
  if (level === "high")
    return <Badge className="bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 border-0 font-semibold text-xs px-2">High</Badge>;
  if (level === "medium")
    return <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-0 font-semibold text-xs px-2">Medium</Badge>;
  return <Badge className="bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 border-0 font-semibold text-xs px-2">Low</Badge>;
}

function RiskMeter({ score }: { score: number }) {
  const color = score >= 70 ? CHART_COLORS.red : score >= 40 ? "#f59e0b" : CHART_COLORS.green;
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-2 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${score}%`, backgroundColor: color }} />
      </div>
      <span className="text-sm font-semibold tabular-nums" style={{ color }}>{score}</span>
    </div>
  );
}

export default function RiskScores() {
  const [isDark, setIsDark] = useState(false);
  const [department, setDepartment] = useState("All");
  const [riskLevel, setRiskLevel] = useState<"all" | "high" | "medium" | "low">("all");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    const obs = new MutationObserver(() =>
      setIsDark(document.documentElement.classList.contains("dark"))
    );
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  const params = {
    ...(department !== "All" && { department }),
    ...(riskLevel !== "all" && { riskLevel }),
    page,
    pageSize,
  };

  const { data: scores, isLoading: l1, isFetching: f1, dataUpdatedAt } = useGetAttritionRiskScores(params);
  const { data: summary, isLoading: l2, isFetching: f2 } = useGetAttritionRiskSummary();

  const loading = l1 || f1 || l2 || f2;
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "#e5e5e5";
  const tickColor = isDark ? "#98999C" : "#71717a";

  const totalPages = scores ? Math.ceil(scores.total / pageSize) : 1;

  const deptChartData = summary?.byDepartment?.slice(0, 10).map(d => ({
    department: d.department,
    avgRiskScore: d.avgRiskScore,
    highRisk: d.highRiskCount,
  })) ?? [];

  const distData = summary?.riskScoreDistribution ?? [];

  const csvData = scores?.employees?.map(e => ({
    "Employee ID": e.employeeId,
    "Name": e.name,
    "Department": e.department,
    "Job Role": e.jobRole,
    "Risk Score": e.riskScore,
    "Risk Level": e.riskLevel,
    "Satisfaction": e.satisfactionScore,
    "Overtime": e.overtime,
    "WLB": e.workLifeBalance,
    "Tenure (yrs)": e.yearsAtCompany,
    "Performance": e.performanceRating,
    "Salary": e.salary,
    "Risk Factors": e.riskFactors.join("; "),
  })) ?? [];

  return (
    <AppLayout>
      <DashboardHeader
        title="Attrition Risk Scoring"
        subtitle="Employee-level risk model — identifies who is most likely to leave based on 7 behavioral and structural signals."
        loading={loading}
        dataUpdatedAt={dataUpdatedAt}
      />

      {/* Summary KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {l2 ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="shadcn-card"><CardContent className="p-6"><Skeleton className="h-14 w-full" /></CardContent></Card>
          ))
        ) : (
          <>
            <Card className="shadcn-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">High Risk</p>
                    <p className="text-2xl font-bold mt-1" style={{ color: CHART_COLORS.red }}>{formatNumber(summary?.highRiskCount ?? 0, "standard")}</p>
                    <p className="text-xs text-muted-foreground mt-1">{summary?.highRiskPercentage ?? 0}% of workforce</p>
                  </div>
                  <ShieldAlert className="w-5 h-5 mt-1" style={{ color: CHART_COLORS.red }} />
                </div>
              </CardContent>
            </Card>
            <Card className="shadcn-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Medium Risk</p>
                    <p className="text-2xl font-bold mt-1" style={{ color: "#f59e0b" }}>{formatNumber(summary?.mediumRiskCount ?? 0, "standard")}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatPercent(((summary?.mediumRiskCount ?? 0) / ((summary?.highRiskCount ?? 0) + (summary?.mediumRiskCount ?? 0) + (summary?.lowRiskCount ?? 1))) * 100)} of workforce</p>
                  </div>
                  <Shield className="w-5 h-5 mt-1 text-amber-500" />
                </div>
              </CardContent>
            </Card>
            <Card className="shadcn-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Low Risk</p>
                    <p className="text-2xl font-bold mt-1" style={{ color: CHART_COLORS.green }}>{formatNumber(summary?.lowRiskCount ?? 0, "standard")}</p>
                    <p className="text-xs text-muted-foreground mt-1">Stable employees</p>
                  </div>
                  <ShieldCheck className="w-5 h-5 mt-1" style={{ color: CHART_COLORS.green }} />
                </div>
              </CardContent>
            </Card>
            <Card className="shadcn-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Risk Score</p>
                    <p className="text-2xl font-bold mt-1" style={{ color: CHART_COLORS.blue }}>{summary?.avgRiskScore ?? 0}<span className="text-base font-normal text-muted-foreground">/100</span></p>
                    <p className="text-xs text-muted-foreground mt-1">Top dept: {summary?.topRiskDepartment}</p>
                  </div>
                  <AlertTriangle className="w-5 h-5 mt-1" style={{ color: CHART_COLORS.blue }} />
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Avg Risk Score by Department" data={deptChartData} filename="risk-by-dept" loading={l2 || f2}>
          <ResponsiveContainer width="100%" height={280} debounce={0}>
            <BarChart data={deptChartData} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
              <XAxis type="number" domain={[0, 100]} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis dataKey="department" type="category" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} width={105} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: "rgba(0,0,0,0.05)" }} />
              <Bar dataKey="avgRiskScore" name="Avg Risk Score" isAnimationActive={false} radius={[0, 4, 4, 0]}>
                {deptChartData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={entry.avgRiskScore >= 50 ? CHART_COLORS.red : entry.avgRiskScore >= 35 ? "#f59e0b" : CHART_COLORS.green}
                    fillOpacity={0.85}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Risk Score Distribution" data={distData} filename="risk-distribution" loading={l2 || f2}>
          <ResponsiveContainer width="100%" height={280} debounce={0}>
            <BarChart data={distData} margin={{ left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="bucket" stroke={tickColor} tick={{ fill: tickColor, fontSize: 11 }} />
              <YAxis stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: "rgba(0,0,0,0.05)" }} />
              <Bar dataKey="count" name="Employees" isAnimationActive={false} radius={[3, 3, 0, 0]}>
                {distData.map((entry, i) => {
                  const bucketStart = parseInt(entry.bucket.split("-")[0]);
                  const fill = bucketStart >= 70 ? CHART_COLORS.red : bucketStart >= 40 ? "#f59e0b" : CHART_COLORS.green;
                  return <Cell key={i} fill={fill} fillOpacity={0.85} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Employee risk table */}
      <Card className="shadcn-card">
        <CardHeader className="px-4 pt-4 pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-base">Employee Risk Register</CardTitle>
            <div className="flex items-center gap-2 flex-wrap">
              <Select value={department} onValueChange={(v) => { setDepartment(v); setPage(1); }}>
                <SelectTrigger className="w-[160px] h-8 text-sm">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={riskLevel} onValueChange={(v) => { setRiskLevel(v as typeof riskLevel); setPage(1); }}>
                <SelectTrigger className="w-[130px] h-8 text-sm">
                  <SelectValue placeholder="Risk Level" />
                </SelectTrigger>
                <SelectContent>
                  {RISK_LEVELS.map(r => (
                    <SelectItem key={r} value={r}>{r === "all" ? "All Levels" : r.charAt(0).toUpperCase() + r.slice(1) + " Risk"}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {csvData.length > 0 && (
                <CSVLink data={csvData} filename="employee-risk-scores.csv" className="inline-flex items-center gap-1.5 h-8 px-3 text-sm font-medium rounded-md border border-border bg-background hover:bg-muted transition-colors">
                  <Download className="w-3.5 h-3.5" />
                  Export
                </CSVLink>
              )}
            </div>
          </div>
          {scores && (
            <p className="text-xs text-muted-foreground mt-1">{scores.total} employees — page {page} of {totalPages}</p>
          )}
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {l1 ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}
            </div>
          ) : (
            <>
              <div className="rounded-md border border-border overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card z-10">
                    <TableRow>
                      <TableHead className="w-[90px]">Emp ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Risk Score</TableHead>
                      <TableHead>Level</TableHead>
                      <TableHead className="text-right">Sat.</TableHead>
                      <TableHead>Overtime</TableHead>
                      <TableHead className="text-right">WLB</TableHead>
                      <TableHead className="text-right">Tenure</TableHead>
                      <TableHead>Key Flags</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scores?.employees?.map((emp) => (
                      <TableRow key={emp.id} className={emp.riskLevel === "high" ? "bg-red-50/40 dark:bg-red-950/20" : ""}>
                        <TableCell className="font-mono text-xs text-muted-foreground">{emp.employeeId}</TableCell>
                        <TableCell className="font-medium whitespace-nowrap">{emp.name}</TableCell>
                        <TableCell className="text-sm">{emp.department}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{emp.jobRole}</TableCell>
                        <TableCell><RiskMeter score={emp.riskScore} /></TableCell>
                        <TableCell><RiskBadge level={emp.riskLevel} /></TableCell>
                        <TableCell className="text-right">{emp.satisfactionScore.toFixed(1)}</TableCell>
                        <TableCell>
                          <span className={emp.overtime === "Yes" ? "text-amber-600 dark:text-amber-400 font-medium text-sm" : "text-muted-foreground text-sm"}>
                            {emp.overtime}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">{emp.workLifeBalance}/5</TableCell>
                        <TableCell className="text-right">{emp.yearsAtCompany} yr{emp.yearsAtCompany !== 1 ? "s" : ""}</TableCell>
                        <TableCell className="max-w-[200px]">
                          <span className="text-xs text-muted-foreground line-clamp-2">
                            {emp.riskFactors.slice(0, 2).join(", ")}
                            {emp.riskFactors.length > 2 && ` +${emp.riskFactors.length - 2} more`}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-3">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1.5 text-sm rounded-md border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-muted-foreground">
                    Page {page} of {totalPages} &middot; {scores?.total} employees
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1.5 text-sm rounded-md border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </AppLayout>
  );
}
