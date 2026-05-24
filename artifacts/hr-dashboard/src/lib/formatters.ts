export function formatNumber(value: number, type: "currency" | "percent" | "compact" | "standard"): string {
  if (value === undefined || value === null || isNaN(value)) return "--";
  switch (type) {
    case "currency": 
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
    case "percent": 
      return new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value / 100);
    case "compact": 
      return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
    case "standard":
    default:
      return new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value);
  }
}

export function formatCurrency(value: number): string {
  return formatNumber(value, "currency");
}

export function formatPercent(value: number): string {
  return formatNumber(value, "percent");
}

export function formatCompact(value: number): string {
  return formatNumber(value, "compact");
}
