import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Users, 
  PieChart, 
  DollarSign, 
  Smile, 
  Briefcase,
  ShieldAlert,
  CalendarClock,
} from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Overview", icon: LayoutDashboard },
    { href: "/attrition", label: "Attrition Risk", icon: Briefcase },
    { href: "/risk-scores", label: "Risk Scoring", icon: ShieldAlert },
    { href: "/demographics", label: "Demographics", icon: PieChart },
    { href: "/salary", label: "Compensation", icon: DollarSign },
    { href: "/satisfaction", label: "Satisfaction", icon: Smile },
    { href: "/employees", label: "Employees", icon: Users },
    { href: "/stay-interviews", label: "Stay Interviews", icon: CalendarClock },
  ];

  return (
    <div className="w-[240px] shrink-0 border-r border-border bg-card flex flex-col h-full print:hidden">
      <div className="p-6 border-b border-border">
        <h2 className="font-bold text-lg text-primary tracking-tight flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-primary text-primary-foreground flex items-center justify-center">
            <LayoutDashboard className="w-4 h-4" />
          </div>
          Nexus HR
        </h2>
        <p className="text-xs text-muted-foreground mt-1 tracking-wide uppercase font-semibold">Analytics Command</p>
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="block">
                <div 
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isActive 
                      ? "bg-primary text-primary-foreground" 
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm font-bold text-secondary-foreground border border-border">
            AD
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium leading-none">Admin User</span>
            <span className="text-xs text-muted-foreground leading-tight">HR Director</span>
          </div>
        </div>
      </div>
    </div>
  );
}
