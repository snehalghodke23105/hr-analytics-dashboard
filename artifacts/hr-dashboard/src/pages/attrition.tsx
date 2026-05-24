import { useGetAttritionByDepartment, useGetAttritionRiskFactors, useGetAttritionTrends } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { DashboardHeader } from "@/components/shared/dashboard-header";
import { ChartCard, CustomTooltip, CustomLegend } from "@/components/shared/chart-card";
import { CHART_COLORS } from "@/lib/constants";
import { 
  BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, Legend, LineChart, Line
} from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPercent, formatNumber } from "@/lib/formatters";
import { useEffect, useState } from "react";

export default function AttritionAnalysis() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const { data: deptAttrition, isLoading: load1, isFetching: fetch1, dataUpdatedAt } = useGetAttritionByDepartment();
  const { data: riskFactors, isLoading: load2, isFetching: fetch2 } = useGetAttritionRiskFactors();
  const { data: trends, isLoading: load3, isFetching: fetch3 } = useGetAttritionTrends();

  const loading = load1 || fetch1 || load2 || fetch2 || load3 || fetch3;
  
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "#e5e5e5";
  const tickColor = isDark ? "#98999C" : "#71717a";

  const sortedRiskFactors = [...(riskFactors || [])].sort((a, b) => b.attritionRate - a.attritionRate);

  return (
    <AppLayout>
      <DashboardHeader 
        title="Attrition Analysis" 
        subtitle="Deep dive into employee turnover drivers and trends."
        loading={loading}
        dataUpdatedAt={dataUpdatedAt}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Attrition Rate by Department" data={deptAttrition || []} filename="attrition-by-dept" loading={loading}>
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

        <ChartCard title="Top Risk Factors" data={sortedRiskFactors.slice(0, 10)} filename="attrition-risk-factors" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={sortedRiskFactors.slice(0, 10)} layout="vertical" margin={{ left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
              <XAxis type="number" tickFormatter={(v) => `${v}%`} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis dataKey="factor" type="category" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} width={120} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Bar dataKey="attritionRate" name="Attrition Rate %" fill={CHART_COLORS.red} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} radius={[0, 4, 4, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <ChartCard title="Monthly Attrition vs Hires" data={trends || []} filename="attrition-vs-hires" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <LineChart data={trends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="month" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ stroke: tickColor, strokeDasharray: '3 3' }} />
              <Legend content={<CustomLegend />} />
              <Line type="linear" dataKey="attritions" name="Attritions" stroke={CHART_COLORS.red} strokeWidth={2} dot={false} activeDot={{ r: 5, fill: CHART_COLORS.red, stroke: '#ffffff', strokeWidth: 3 }} isAnimationActive={false} />
              <Line type="linear" dataKey="hires" name="Hires" stroke={CHART_COLORS.green} strokeWidth={2} dot={false} activeDot={{ r: 5, fill: CHART_COLORS.green, stroke: '#ffffff', strokeWidth: 3 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <Card className="shadcn-card">
          <CardHeader className="px-4 pt-4 pb-2">
            <CardTitle className="text-base">High-Risk Factors Table</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
              </div>
            ) : (
              <div className="rounded-md border border-border h-[300px] overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card z-10">
                    <TableRow>
                      <TableHead>Risk Factor</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Emp. Count</TableHead>
                      <TableHead className="text-right">Attrition Rate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedRiskFactors?.map((factor, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{factor.factor}</TableCell>
                        <TableCell>{factor.category}</TableCell>
                        <TableCell className="text-right">{formatNumber(factor.employeeCount, "standard")}</TableCell>
                        <TableCell className="text-right text-red-600 dark:text-red-400 font-medium">
                          {formatPercent(factor.attritionRate)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
