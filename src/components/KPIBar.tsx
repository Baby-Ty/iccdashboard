import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type KPIBarProps = {
  openTickets: number;
  noUpdate24h: number;
  slaAtRisk: number;
  todaysNegative: number;
  todaysNeutral: number;
  todaysPositive: number;
};

const kpiItems: Array<{
  key: keyof KPIBarProps;
  label: string;
}> = [
  { key: "openTickets", label: "Open Tickets" },
  { key: "noUpdate24h", label: "No Update 24h" },
  { key: "slaAtRisk", label: "SLA at Risk" },
  { key: "todaysNegative", label: "Today's Negative" },
  { key: "todaysNeutral", label: "Today's Neutral" },
  { key: "todaysPositive", label: "Today's Positive" },
];

const getBadgeStyle = (key: keyof KPIBarProps, value: number) => {
  switch (key) {
    case "slaAtRisk":
      return value > 0 
        ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800/50" 
        : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700/50";
    case "noUpdate24h":
      return value > 0 
        ? "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800/50" 
        : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700/50";
    case "todaysNegative":
      return value > 0 
        ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800/50" 
        : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700/50";
    case "todaysPositive":
      return value > 0 
        ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800/50" 
        : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700/50";
    case "todaysNeutral":
      return value > 0 
        ? "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800/50" 
        : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700/50";
    default:
      return "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700/50";
  }
};

const getCardBackground = (key: keyof KPIBarProps, value: number) => {
  switch (key) {
    case "slaAtRisk":
      return value > 0 ? "bg-red-50/50 dark:bg-red-900/10" : "bg-white dark:bg-card";
    case "noUpdate24h":
      return value > 0 ? "bg-orange-50/50 dark:bg-orange-900/10" : "bg-white dark:bg-card";
    case "todaysNegative":
      return value > 0 ? "bg-red-50/50 dark:bg-red-900/10" : "bg-white dark:bg-card";
    case "todaysPositive":
      return value > 0 ? "bg-green-50/50 dark:bg-green-900/10" : "bg-white dark:bg-card";
    case "todaysNeutral":
      return value > 0 ? "bg-blue-50/50 dark:bg-blue-900/10" : "bg-white dark:bg-card";
    default:
      return "bg-white dark:bg-card";
  }
};

export function KPIBar(props: KPIBarProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
      {kpiItems.map((item) => {
        const value = props[item.key] as number;
        const badgeStyle = getBadgeStyle(item.key, value);
        const cardBg = getCardBackground(item.key, value);
        
        return (
          <Card key={item.key} className={`border-slate-200/60 dark:border-slate-700/50 shadow-sm ${cardBg}`}>
            <CardContent className="p-4">
              <div className="text-sm text-slate-600 dark:text-slate-400 mb-2 font-medium">{item.label}</div>
              <div className={`inline-flex items-center px-3 py-1.5 rounded-lg text-lg font-semibold border ${badgeStyle}`}>
                {value}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default KPIBar;


