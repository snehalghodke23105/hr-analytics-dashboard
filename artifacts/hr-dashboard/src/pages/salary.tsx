import { useGetSalaryByDepartment, useGetSalaryByRole, useGetPromotionAnalysis } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { DashboardHeader } from "@/components/shared/dashboard-header";
import { ChartCard, CustomTooltip, CustomLegend } from "@/components/shared/chart-card";
import { CHART_COLORS } from "@/lib/constants";
import { 
  BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/formatters";
import { useEffect, useState } from "react";

export default function Salary() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const { data: deptSalary, isLoading: load1, isFetching: fetch1, dataUpdatedAt } = useGetSalaryByDepartment();
  const { data: roleSalary, isLoading: load2, isFetching: fetch2 } = useGetSalaryByRole();
  const { data: promotionData, isLoading: load3, isFetching: fetch3 } = useGetPromotionAnalysis();

  const loading = load1 || fetch1 || load2 || fetch2 || load3 || fetch3;
  
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "#e5e5e5";
  const tickColor = isDark ? "#98999C" : "#71717a";

  const sortedDeptSalary = [...(deptSalary || [])].sort((a, b) => b.avgSalary - a.avgSalary);

  return (
    <AppLayout>
      <DashboardHeader 
        title="Salary & Compensation" 
        subtitle="Remuneration analysis across departments and roles."
        loading={loading}
        dataUpdatedAt={dataUpdatedAt}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Average Salary by Department" data={sortedDeptSalary} filename="avg-salary-dept" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={sortedDeptSalary} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
              <XAxis type="number" tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis dataKey="department" type="category" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} width={100} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Bar dataKey="avgSalary" name="Average Salary" fill={CHART_COLORS.blue} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} radius={[0, 4, 4, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Salary Ranges by Department" data={deptSalary || []} filename="salary-ranges" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={deptSalary || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="department" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Legend content={<CustomLegend />} />
              <Bar dataKey="minSalary" name="Min Salary" fill={CHART_COLORS.purple} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
              <Bar dataKey="avgSalary" name="Avg Salary" fill={CHART_COLORS.blue} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
              <Bar dataKey="maxSalary" name="Max Salary" fill={CHART_COLORS.green} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Promotion Rate by Department" data={promotionData?.byDepartment || []} filename="promotion-by-dept" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={promotionData?.byDepartment || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="department" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis tickFormatter={(v) => `${v}%`} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Legend content={<CustomLegend />} />
              <Bar dataKey="promotionRate" name="Promotion Rate" fill={CHART_COLORS.pink} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Promotion Rate by Tenure" data={promotionData?.byTenure || []} filename="promotion-by-tenure" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={promotionData?.byTenure || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="tenureGroup" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis tickFormatter={(v) => `${v}%`} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Legend content={<CustomLegend />} />
              <Bar dataKey="promotionRate" name="Promotion Rate" fill={CHART_COLORS.green} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <Card className="shadcn-card mb-4">
        <CardHeader className="px-4 pt-4 pb-2">
          <CardTitle className="text-base">Salary by Job Role</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
            </div>
          ) : (
            <div className="rounded-md border border-border h-[400px] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card z-10">
                  <TableRow>
                    <TableHead>Job Role</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead className="text-right">Employee Count</TableHead>
                    <TableHead className="text-right">Avg Salary</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roleSalary?.map((role, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{role.jobRole}</TableCell>
                      <TableCell>{role.department}</TableCell>
                      <TableCell className="text-right">{formatNumber(role.employeeCount, "standard")}</TableCell>
                      <TableCell className="text-right font-medium text-primary">
                        {formatCurrency(role.avgSalary)}
                      </TableCell>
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
