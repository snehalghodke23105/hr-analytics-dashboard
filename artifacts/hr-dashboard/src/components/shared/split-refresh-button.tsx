import { useState, useRef, useEffect } from "react";
import { RefreshCw, ChevronDown, Check } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const INTERVAL_OPTIONS = [
  { label: "Every 5 min", ms: 5 * 60 * 1000 },
  { label: "Every 15 min", ms: 15 * 60 * 1000 },
  { label: "Every 1 hour", ms: 60 * 60 * 1000 },
  { label: "Every 24 hours", ms: 24 * 60 * 60 * 1000 },
];

interface SplitRefreshButtonProps {
  loading: boolean;
  isDark: boolean;
}

export function SplitRefreshButton({ loading, isDark }: SplitRefreshButtonProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [autoRefreshMs, setAutoRefreshMs] = useState<number | null>(null);
  
  const queryClient = useQueryClient();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loading) {
      setIsSpinning(true);
    } else {
      const t = setTimeout(() => setIsSpinning(false), 600);
      return () => clearTimeout(t);
    }
  }, [loading]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!autoRefreshMs) return;
    const intervalId = setInterval(() => {
      queryClient.invalidateQueries();
    }, autoRefreshMs);
    return () => clearInterval(intervalId);
  }, [autoRefreshMs, queryClient]);

  const handleRefresh = () => {
    queryClient.invalidateQueries();
  };

  return (
    <div className="relative print:hidden" ref={dropdownRef}>
      <div
        className="flex items-center rounded-[6px] overflow-hidden h-[26px] text-[12px]"
        style={{
          backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#F0F1F2",
          color: isDark ? "#c8c9cc" : "#4b5563",
        }}
      >
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center gap-1 px-2 h-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSpinning ? "animate-spin" : ""}`} />
          Refresh
        </button>
        <div
          className="w-px h-4 shrink-0"
          style={{ backgroundColor: isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)" }}
        />
        <button
          onClick={() => setDropdownOpen((o) => !o)}
          className="flex items-center justify-center px-1.5 h-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {dropdownOpen && (
        <div
          className="absolute right-0 top-full mt-1 w-48 rounded-md shadow-md py-1 border z-50 text-sm"
          style={{
            backgroundColor: isDark ? "#1f2937" : "#ffffff",
            borderColor: isDark ? "rgba(255,255,255,0.1)" : "#e5e7eb",
          }}
        >
          <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Auto Refresh
          </div>
          <button
            onClick={() => { setAutoRefreshMs(null); setDropdownOpen(false); }}
            className="w-full text-left px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between"
          >
            <span>Off</span>
            {autoRefreshMs === null && <Check className="w-4 h-4" />}
          </button>
          {INTERVAL_OPTIONS.map((opt) => (
            <button
              key={opt.label}
              onClick={() => { setAutoRefreshMs(opt.ms); setDropdownOpen(false); }}
              className="w-full text-left px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between"
            >
              <span>{opt.label}</span>
              {autoRefreshMs === opt.ms && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
