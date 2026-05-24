import { useGetAgeDemographics, useGetGenderDemographics, useGetEducationDemographics, useGetHiringTrends, useGetTenureAnalysis } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { DashboardHeader } from "@/components/shared/dashboard-header";
import { ChartCard, CustomTooltip, CustomLegend } from "@/components/shared/chart-card";
import { CHART_COLORS, CHART_COLOR_LIST } from "@/lib/constants";
import { 
  BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell, ComposedChart, Line, AreaChart, Area
} from "recharts";
import { useEffect, useState } from "react";
import { formatCurrency, formatPercent, formatNumber } from "@/lib/formatters";

export default function Demographics() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const { data: ageData, isLoading: load1, isFetching: fetch1, dataUpdatedAt } = useGetAgeDemographics();
  const { data: genderData, isLoading: load2, isFetching: fetch2 } = useGetGenderDemographics();
  const { data: eduData, isLoading: load3, isFetching: fetch3 } = useGetEducationDemographics();
  const { data: hireData, isLoading: load4, isFetching: fetch4 } = useGetHiringTrends();
  const { data: tenureData, isLoading: load5, isFetching: fetch5 } = useGetTenureAnalysis();

  const loading = load1 || fetch1 || load2 || fetch2 || load3 || fetch3 || load4 || fetch4 || load5 || fetch5;
  
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "#e5e5e5";
  const tickColor = isDark ? "#98999C" : "#71717a";

  return (
    <AppLayout>
      <DashboardHeader 
        title="Workforce Demographics" 
        subtitle="Breakdown of employee distribution and segments."
        loading={loading}
        dataUpdatedAt={dataUpdatedAt}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Gender Distribution" data={genderData || []} filename="gender-dist" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <PieChart>
              <Pie 
                data={genderData || []} 
                dataKey="count" 
                nameKey="gender" 
                cx="50%" 
                cy="50%" 
                outerRadius={100} 
                innerRadius={60}
                cornerRadius={2} 
                paddingAngle={2} 
                isAnimationActive={false} 
                stroke="none"
              >
                {genderData?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLOR_LIST[index % CHART_COLOR_LIST.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} />
              <Legend content={<CustomLegend />} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Age Group Distribution & Attrition" data={ageData || []} filename="age-dist" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <ComposedChart data={ageData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="ageGroup" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis yAxisId="left" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `${v}%`} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Legend content={<CustomLegend />} />
              <Bar yAxisId="left" dataKey="count" name="Headcount" fill={CHART_COLORS.blue} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="attritionRate" name="Attrition %" stroke={CHART_COLORS.red} strokeWidth={2} dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Education Level Distribution" data={eduData || []} filename="edu-dist" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={eduData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="education" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Legend content={<CustomLegend />} />
              <Bar dataKey="count" name="Employee Count" fill={CHART_COLORS.purple} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Gender Pay Gap Comparison" data={genderData || []} filename="gender-pay" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <BarChart data={genderData || []} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
              <XAxis type="number" tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis dataKey="gender" type="category" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} width={80} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Bar dataKey="avgSalary" name="Average Salary" fill={CHART_COLORS.green} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} radius={[0, 4, 4, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Hiring Trends" data={hireData || []} filename="hiring-trends" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <AreaChart data={hireData || []}>
              <defs>
                <linearGradient id="colorHires" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.blue} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={CHART_COLORS.blue} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="month" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Legend content={<CustomLegend />} />
              <Area type="monotone" dataKey="hires" name="Hires" stroke={CHART_COLORS.blue} fillOpacity={1} fill="url(#colorHires)" isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Tenure Analysis" data={tenureData || []} filename="tenure-analysis" loading={loading}>
          <ResponsiveContainer width="100%" height={300} debounce={0}>
            <ComposedChart data={tenureData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="tenureGroup" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis yAxisId="left" stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `${v}%`} stroke={tickColor} tick={{ fill: tickColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} isAnimationActive={false} cursor={{ fill: 'rgba(0,0,0,0.05)', stroke: 'none' }} />
              <Legend content={<CustomLegend />} />
              <Bar yAxisId="left" dataKey="count" name="Headcount" fill={CHART_COLORS.pink} fillOpacity={0.8} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="attritionRate" name="Attrition Rate %" stroke={CHART_COLORS.red} strokeWidth={2} dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

    </AppLayout>
  );
}
