import { useGetSatisfactionAnalysis, useGetHrSummary, useGetOvertimeAnalysis } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { DashboardHeader } from "@/components/shared/dashboard-header";
import { ChartCard, CustomTooltip, CustomLegend } from "@/components/shared/chart-card";
import { KPICard } from "@/components/shared/kpi-card";
import { CHART_COLORS } from "@/lib/constants";
import { 
  BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { useEffect, useState } from "react";
import { formatNumber, formatPercent } from "@/lib/formatters";

export default function Satisfaction() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const { data: satData, isLoading: load1, isFetching: fetch1, dataUpdatedAt } = useGetSatisfactionAnalysis();
  const { data: summary, isLoading: load2, isFetching: fetch2 } = useGetHrSummary();
  const { data: overtimeData, isLoading: load3, isFetching: fetch3 } = useGetOvertimeAnalysis();

  const loading = load1 || fetch1 || load2 || fetch2 || load3 || fetch3;
  
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "#e5e5e5";
  const tickColor = isDark ? "#98999C" : "#71717a";

  const sortedDeptSat = [...(satData?.byDepartment || [])].sort((a, b) => b.avgScore - a.avgScore);

  return (
    <AppLayout>
      <DashboardHeader 
        title="Employee Satisfaction" 
        subtitle="Work environment, engagement, and overtime impact."
        loading={loading}
        dataUpdatedAt={dataUpdatedAt}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <KPICard 
          title="Overall Satisfaction" 
          value={summary ? `${formatNumber(summary.avgSatisfactionScore, "standard")}/5` : ""} 
          loading={loading}
          valueColor={summary?.avgSatisfactionScore && summary.avgSatisfactionScore > 3.5 ? CHART_COLORS.green : CHART_COLORS.blue}
        />
        <KPICard 
          title="Top Rated Department" 
          value={sortedDeptSat.length > 0 ? sortedDeptSat[0].department : ""} 
          loading={loading}
        />
        <KPICard 
          title="Lowest Rated Department" 
          value={sortedDeptSat.length > 0 ? sortedDeptSat[sortedDeptSat.length - 1].department : ""} 
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Satisfaction Score Distribution" data={satData?.distribution || []} filename="sat-dist" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={satData?.distribution || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="label" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Legend content={<CustomLegend />} />
              <Bar dataKey="count" name="Employee Count" fill={CHART_COLORS.blue} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Satisfaction by Department" data={sortedDeptSat} filename="sat-by-dept" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={sortedDeptSat} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
              <XAxis type="number" domain={[0, 5]} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis dataKey="department" type="category" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} width={100} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Bar dataKey="avgScore" name="Avg Score" fill={CHART_COLORS.purple} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} radius={[0, 4, 4, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Overtime vs Satisfaction" data={satData?.byOvertime || []} filename="sat-by-overtime" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={satData?.byOvertime || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="overtime" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis domain={[0, 5]} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Legend content={<CustomLegend />} />
              <Bar dataKey="avgScore" name="Avg Score" fill={CHART_COLORS.red} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Overtime Rate by Department" data={overtimeData || []} filename="overtime-by-dept" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={overtimeData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="department" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis tickFormatter={(v) => `${v}%`} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Legend content={<CustomLegend />} />
              <Bar dataKey="overtimeRate" name="Overtime %" fill={CHART_COLORS.green} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

    </AppLayout>
  );
}
