import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type DeskTileProps = {
  id: string | number;
  name: string;
  clientsOnCaution: number;
  openTickets: number;
  noUpdate24h: number;
  slaAtRisk: number;
  callbacksDue: number;
  isExpanded?: boolean;
  onClick?: () => void;
};

export function DeskTile(props: DeskTileProps) {
  return (
    <Card 
      className={`cursor-pointer transition-all duration-300 bg-white dark:bg-card shadow-sm border-slate-200/60 dark:border-slate-700/50 ${
        props.isExpanded 
          ? "ring-2 ring-primary/30 shadow-md bg-blue-50/20 dark:bg-blue-900/20 border-primary/20" 
          : "hover:shadow-md hover:bg-slate-50/40 dark:hover:bg-slate-800/30 hover:-translate-y-1 hover:border-primary/30"
      }`}
      onClick={props.onClick}
    >
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center justify-between text-gray-700 dark:text-gray-300">
          {props.name}
          <svg 
            className={`h-4 w-4 transition-transform duration-200 ${
              props.isExpanded ? "rotate-180" : ""
            }`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex justify-between items-center">
          <span className="text-slate-600 dark:text-slate-400">Clients on Caution</span>
          <div className={`inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-medium border ${
            props.clientsOnCaution > 0 
              ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800/50" 
              : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700/50"
          }`}>
            {props.clientsOnCaution}
          </div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600 dark:text-slate-400">Open Tickets</span>
          <div className="inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-medium border bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700/50">
            {props.openTickets}
          </div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600 dark:text-slate-400">No Update 24h</span>
          <div className={`inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-medium border ${
            props.noUpdate24h > 0 
              ? "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800/50" 
              : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700/50"
          }`}>
            {props.noUpdate24h}
          </div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600 dark:text-slate-400">SLA at Risk</span>
          <div className={`inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-medium border ${
            props.slaAtRisk > 0 
              ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800/50" 
              : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700/50"
          }`}>
            {props.slaAtRisk}
          </div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600 dark:text-slate-400">Callbacks Due</span>
          <div className={`inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-medium border ${
            props.callbacksDue > 0 
              ? "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800/50" 
              : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700/50"
          }`}>
            {props.callbacksDue}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default DeskTile;


