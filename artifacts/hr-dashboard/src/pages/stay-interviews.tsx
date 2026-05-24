import { useState } from "react";
import { useGetStayInterviewSchedule } from "@workspace/api-client-react";
import type { StayInterviewEntry } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { DashboardHeader } from "@/components/shared/dashboard-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CalendarClock,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  Flame,
  ShieldCheck,
  User,
  Building2,
  Clock,
  DollarSign,
  MessageSquare,
  Flag,
  Lightbulb,
  X,
} from "lucide-react";

function urgencyConfig(urgency: string) {
  if (urgency === "critical")
    return {
      label: "Critical — Schedule within 48 hrs",
      color: "bg-red-500/10 text-red-600 border-red-200",
      dot: "bg-red-500",
      icon: Flame,
    };
  if (urgency === "high")
    return {
      label: "High — Schedule this week",
      color: "bg-orange-500/10 text-orange-600 border-orange-200",
      dot: "bg-orange-400",
      icon: AlertTriangle,
    };
  return {
    label: "Standard — Schedule this month",
    color: "bg-blue-500/10 text-blue-600 border-blue-200",
    dot: "bg-blue-400",
    icon: CalendarClock,
  };
}

function riskBadgeClass(level: string) {
  if (level === "high") return "bg-red-100 text-red-700 border-red-200";
  if (level === "medium") return "bg-orange-100 text-orange-700 border-orange-200";
  return "bg-emerald-100 text-emerald-700 border-emerald-200";
}

function ScoreRing({ score }: { score: number }) {
  const size = 52;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const fill = circ * (1 - score / 100);
  const color =
    score >= 80 ? "#ef4444" : score >= 60 ? "#f97316" : score >= 40 ? "#eab308" : "#22c55e";

  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="stroke-muted" fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        strokeWidth={stroke}
        fill="none"
        stroke={color}
        strokeDasharray={circ}
        strokeDashoffset={fill}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.6s ease" }}
      />
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        fill="currentColor"
        className="rotate-90 fill-foreground"
        transform={`rotate(90, ${size / 2}, ${size / 2})`}
      >
        {score}
      </text>
    </svg>
  );
}

function EmployeeDrawer({
  emp,
  onClose,
}: {
  emp: StayInterviewEntry;
  onClose: () => void;
}) {
  const urgency = urgencyConfig(emp.urgency);
  const UrgencyIcon = urgency.icon;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl bg-background border-l border-border h-full overflow-y-auto shadow-2xl flex flex-col">
        <div className="sticky top-0 bg-background border-b border-border px-6 py-4 flex items-start justify-between gap-4 z-10">
          <div>
            <h2 className="text-lg font-bold">{emp.name}</h2>
            <p className="text-sm text-muted-foreground">
              {emp.jobRole} · {emp.department}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground mt-0.5 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* Quick stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2 p-3 rounded-lg border border-border bg-muted/30">
              <ScoreRing score={emp.riskScore} />
              <div>
                <p className="text-xs text-muted-foreground">Risk Score</p>
                <p className="text-xs font-semibold capitalize">{emp.riskLevel} risk</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-lg border border-border bg-muted/30">
              <UrgencyIcon className="w-5 h-5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Urgency</p>
                <p className="text-xs font-semibold capitalize">{emp.urgency}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-lg border border-border bg-muted/30">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Tenure</p>
                <p className="text-xs font-semibold">{emp.yearsAtCompany} yrs</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-lg border border-border bg-muted/30">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Salary</p>
                <p className="text-xs font-semibold">${emp.salary.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Risk factors */}
          {emp.riskFactors.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Risk Signals</p>
              <div className="flex flex-wrap gap-2">
                {emp.riskFactors.map((f) => (
                  <span
                    key={f}
                    className="text-xs px-2 py-1 rounded-full bg-destructive/10 text-destructive border border-destructive/20"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Suggested interviewer */}
          <div className="flex items-center gap-2 p-3 rounded-lg border border-border bg-primary/5">
            <User className="w-4 h-4 text-primary shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Suggested Interviewer</p>
              <p className="text-sm font-semibold text-primary">{emp.suggestedInterviewer}</p>
            </div>
          </div>

          {/* Opening question */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" /> Opening Question
            </p>
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20 text-sm font-medium italic text-foreground">
              "{emp.openingQuestion}"
            </div>
          </div>

          {/* Conversation guide */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" /> Conversation Guide
            </p>
            <div className="space-y-3">
              {emp.conversationGuide.map((section, i) => (
                <TopicSection key={i} section={section} />
              ))}
            </div>
          </div>

          {/* Red flags */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5 text-destructive" /> Red Flags to Watch For
            </p>
            <ul className="space-y-2">
              {emp.redFlags.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-2 text-sm text-foreground"
                >
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Recommended actions */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Recommended Actions
            </p>
            <ul className="space-y-2">
              {emp.recommendedActions.map((a) => (
                <li key={a} className="flex items-start gap-2 text-sm text-foreground">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function TopicSection({
  section,
}: {
  section: { topic: string; questions: string[] };
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-muted/40 hover:bg-muted/70 transition-colors text-left"
      >
        <span className="text-xs font-semibold text-foreground">{section.topic}</span>
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
        )}
      </button>
      {open && (
        <ul className="px-4 py-3 space-y-2 bg-background">
          {section.questions.map((q) => (
            <li key={q} className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-primary/50" />
              {q}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EmployeeRow({
  emp,
  rank,
  onClick,
}: {
  emp: StayInterviewEntry;
  rank: number;
  onClick: () => void;
}) {
  const urgency = urgencyConfig(emp.urgency);

  return (
    <tr
      className="border-b border-border last:border-0 hover:bg-muted/30 cursor-pointer transition-colors"
      onClick={onClick}
    >
      <td className="px-4 py-3 text-xs text-muted-foreground font-mono w-8">{rank}</td>
      <td className="px-4 py-3">
        <div className="font-medium text-sm">{emp.name}</div>
        <div className="text-xs text-muted-foreground">{emp.jobRole}</div>
      </td>
      <td className="px-4 py-3 text-sm">
        <div className="flex items-center gap-1.5">
          <Building2 className="w-3 h-3 text-muted-foreground" />
          {emp.department}
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <ScoreRing score={emp.riskScore} />
        </div>
      </td>
      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full border font-medium ${urgency.color}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${urgency.dot}`} />
          {emp.urgency.charAt(0).toUpperCase() + emp.urgency.slice(1)}
        </span>
      </td>
      <td className="px-4 py-3">
        <Badge variant="outline" className={`text-xs ${riskBadgeClass(emp.riskLevel)}`}>
          {emp.riskLevel}
        </Badge>
      </td>
      <td className="px-4 py-3 text-xs text-muted-foreground">
        {emp.conversationGuide.length} topics
      </td>
      <td className="px-4 py-3 text-right">
        <button className="text-xs font-medium text-primary hover:underline flex items-center gap-1 ml-auto">
          View guide <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </td>
    </tr>
  );
}

export default function StayInterviews() {
  const { data, isLoading, dataUpdatedAt } = useGetStayInterviewSchedule();
  const [selected, setSelected] = useState<StayInterviewEntry | null>(null);
  const [filter, setFilter] = useState<"all" | "critical" | "high" | "standard">("all");

  const employees = data?.employees ?? [];
  const filtered =
    filter === "all" ? employees : employees.filter((e) => e.urgency === filter);

  const criticalCount = employees.filter((e) => e.urgency === "critical").length;
  const highCount = employees.filter((e) => e.urgency === "high").length;
  const standardCount = employees.filter((e) => e.urgency === "standard").length;

  return (
    <AppLayout>
      <DashboardHeader
        title="Stay Interview Scheduler"
        subtitle={
          data
            ? `${data.month} — ${employees.length} employees flagged from ${data.totalHighRisk} high-risk workforce`
            : "Loading schedule..."
        }
        loading={isLoading}
        dataUpdatedAt={dataUpdatedAt}
      />
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="border-border">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <CalendarClock className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{employees.length}</p>
                <p className="text-xs text-muted-foreground">Total Scheduled</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-200 bg-red-50/50 dark:bg-red-950/10">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                <Flame className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-red-600">{criticalCount}</p>
                <p className="text-xs text-muted-foreground">Critical (48 hrs)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50/50 dark:bg-orange-950/10">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-600">{highCount}</p>
                <p className="text-xs text-muted-foreground">High (this week)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/10">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{standardCount}</p>
                <p className="text-xs text-muted-foreground">Standard (this month)</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        {(["all", "critical", "high", "standard"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              filter === f
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
            }`}
          >
            {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Employee Queue — click any row to open the conversation guide
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground text-sm">Loading schedule...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-2.5 text-xs font-semibold text-muted-foreground">#</th>
                    <th className="px-4 py-2.5 text-xs font-semibold text-muted-foreground">Employee</th>
                    <th className="px-4 py-2.5 text-xs font-semibold text-muted-foreground">Department</th>
                    <th className="px-4 py-2.5 text-xs font-semibold text-muted-foreground">Risk Score</th>
                    <th className="px-4 py-2.5 text-xs font-semibold text-muted-foreground">Urgency</th>
                    <th className="px-4 py-2.5 text-xs font-semibold text-muted-foreground">Level</th>
                    <th className="px-4 py-2.5 text-xs font-semibold text-muted-foreground">Guide</th>
                    <th className="px-4 py-2.5 text-xs font-semibold text-muted-foreground"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((emp, i) => (
                    <EmployeeRow
                      key={emp.id}
                      emp={emp}
                      rank={i + 1}
                      onClick={() => setSelected(emp)}
                    />
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No employees match this filter.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Drawer */}
      {selected && (
        <EmployeeDrawer emp={selected} onClose={() => setSelected(null)} />
      )}
    </AppLayout>
  );
}
