import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpIcon, ArrowDownIcon } from "lucide-react";
import { CHART_COLORS } from "@/lib/constants";

interface KPICardProps {
  title: string;
  value: string | number;
  loading?: boolean;
  change?: string;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
  valueColor?: string;
}

export function KPICard({ 
  title, 
  value, 
  loading, 
  change, 
  trend, 
  trendLabel = "from last period",
  valueColor = CHART_COLORS.blue 
}: KPICardProps) {
  const isPositive = trend === "up";
  const isNegative = trend === "down";
  
  return (
    <Card className="shadcn-card">
      <CardContent className="p-6">
        {loading ? (
          <>
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-8 w-32" />
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: valueColor }}>
              {value}
            </p>
            {change && trend && (
              <div className="flex items-center gap-1 mt-1">
                {isPositive && <ArrowUpIcon className="w-4 h-4 text-green-600 dark:text-green-400" />}
                {isNegative && <ArrowDownIcon className="w-4 h-4 text-red-600 dark:text-red-400" />}
                <span className={`text-sm ${isPositive ? "text-green-600 dark:text-green-400" : isNegative ? "text-red-600 dark:text-red-400" : "text-muted-foreground"}`}>
                  {change}
                </span>
                {trendLabel && <span className="text-sm text-muted-foreground">{trendLabel}</span>}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
