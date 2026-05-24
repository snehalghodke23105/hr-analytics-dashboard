import { useGetHrSummary, useGetAttritionTrends, useGetDepartments, useGetAttritionByDepartment } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { DashboardHeader } from "@/components/shared/dashboard-header";
import { KPICard } from "@/components/shared/kpi-card";
import { ChartCard, CustomTooltip, CustomLegend } from "@/components/shared/chart-card";
import { formatNumber, formatPercent, formatCurrency } from "@/lib/formatters";
import { CHART_COLORS } from "@/lib/constants";
import { 
  AreaChart, Area, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell
} from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const { data: summary, isLoading: isLoadingSummary, isFetching: isFetchingSummary, dataUpdatedAt: summaryUpdatedAt } = useGetHrSummary();
  const { data: trends, isLoading: isLoadingTrends, isFetching: isFetchingTrends } = useGetAttritionTrends();
  const { data: depts, isLoading: isLoadingDepts, isFetching: isFetchingDepts } = useGetDepartments();
  const { data: deptAttrition, isLoading: isLoadingDeptAtt, isFetching: isFetchingDeptAtt } = useGetAttritionByDepartment();

  const loading = isLoadingSummary || isFetchingSummary || isLoadingTrends || isFetchingTrends || isLoadingDepts || isFetchingDepts || isLoadingDeptAtt || isFetchingDeptAtt;

  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "#e5e5e5";
  const tickColor = isDark ? "#98999C" : "#71717a";

  return (
    <AppLayout>
      <DashboardHeader 
        title="Executive Overview" 
        subtitle="High-level HR analytics and workforce performance metrics."
        loading={loading}
        dataUpdatedAt={summaryUpdatedAt}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
        <KPICard 
          title="Total Employees" 
          value={summary ? formatNumber(summary.totalEmployees, "standard") : ""} 
          loading={loading}
        />
        <KPICard 
          title="Attrition Rate" 
          value={summary ? formatPercent(summary.attritionRate) : ""} 
          loading={loading}
          valueColor={summary?.attritionRate && summary.attritionRate > 15 ? CHART_COLORS.red : CHART_COLORS.blue}
        />
        <KPICard 
          title="Avg Salary" 
          value={summary ? formatCurrency(summary.avgSalary) : ""} 
          loading={loading}
        />
        <KPICard 
          title="Avg Satisfaction" 
          value={summary ? `${formatNumber(summary.avgSatisfactionScore, "standard")}/5` : ""} 
          loading={loading}
        />
        <KPICard 
          title="Promotion Rate" 
          value={summary ? formatPercent(summary.promotionRate) : ""} 
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <KPICard title="Overtime Rate" value={summary ? formatPercent(summary.overtimePercentage) : ""} loading={loading} />
        <KPICard title="Avg Tenure" value={summary ? `${formatNumber(summary.avgTenureYears, "standard")} yrs` : ""} loading={loading} />
        <KPICard title="Gender Diversity (F)" value={summary ? formatPercent(summary.genderRatio) : ""} loading={loading} />
        <KPICard title="New Hires (Month)" value={summary ? formatNumber(summary.hiringRateThisMonth, "standard") : ""} loading={loading} />
        <KPICard title="Avg Performance" value={summary ? `${formatNumber(summary.avgPerformanceScore, "standard")}/5` : ""} loading={loading} />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <ChartCard title="Monthly Attrition Trend" data={trends || []} filename="monthly-attrition" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <AreaChart data={trends || []}>
              <defs>
                <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.blue} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={CHART_COLORS.blue} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="month" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Legend content={<CustomLegend />} />
              <Area type="monotone" dataKey="attritions" name="Attritions" stroke={CHART_COLORS.red} fill="none" strokeWidth={2} isAnimationActive={false} />
              <Area type="monotone" dataKey="netChange" name="Net Change" stroke={CHART_COLORS.blue} fillOpacity={1} fill="url(#colorNet)" isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Attrition by Department" data={deptAttrition || []} filename="attrition-by-dept" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={deptAttrition || []} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
              <XAxis type="number" tickFormatter={(v) => `${v}%`} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis dataKey="department" type="category" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} width={100} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Bar dataKey="attritionRate" name="Attrition Rate %" fill={CHART_COLORS.purple} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} radius={[0, 4, 4, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Dept Table */}
      <Card className="shadcn-card">
        <CardHeader className="px-4 pt-4 pb-2">
          <CardTitle className="text-base">Department Performance</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
            </div>
          ) : (
            <div className="rounded-md border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Department</TableHead>
                    <TableHead className="text-right">Headcount</TableHead>
                    <TableHead className="text-right">Avg Salary</TableHead>
                    <TableHead className="text-right">Satisfaction / 5</TableHead>
                    <TableHead className="text-right">Attrition Rate</TableHead>
                    <TableHead className="text-right">Promotion Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {depts?.map((dept) => (
                    <TableRow key={dept.department}>
                      <TableCell className="font-medium">{dept.department}</TableCell>
                      <TableCell className="text-right">{formatNumber(dept.headcount, "standard")}</TableCell>
                      <TableCell className="text-right">{formatCurrency(dept.avgSalary)}</TableCell>
                      <TableCell className="text-right">{formatNumber(dept.avgSatisfaction, "standard")}</TableCell>
                      <TableCell className="text-right">{formatPercent(dept.attritionRate)}</TableCell>
                      <TableCell className="text-right">{formatPercent(dept.promotionRate)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </AppLayout>
  );
}
