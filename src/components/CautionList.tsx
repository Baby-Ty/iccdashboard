"use client";

import { useMemo, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";


export type ClientRow = {
  id: string | number;
  name: string;
  deskId: string | number;
  owner: string | number;
  openTickets: number;
  noUpdate24h: number;
  slaAtRisk: number;
  lastRating: "sad" | "happy" | "excited" | null;
  lastTouch: string; // ISO
};

const getRatingIcon = (rating: string | null) => {
  switch (rating) {
    case "excited": return "😊";
    case "happy": return "🙂";
    case "sad": return "😞";
    default: return "—";
  }
};

interface CautionListProps {
  rows: ClientRow[];
  owners: (string | number)[];
  onClientClick?: (clientId: string | number) => void;
}

export function CautionList({ rows, owners, onClientClick }: CautionListProps) {
  const [ownerFilter, setOwnerFilter] = useState<string | undefined>();
  const [slaAtRiskToggle, setSlaAtRiskToggle] = useState<boolean>(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return rows
      .filter((r) => !ownerFilter || String(r.owner) === ownerFilter)
      .filter((r) => !slaAtRiskToggle || r.slaAtRisk > 0)
      .filter((r) => r.name.toLowerCase().includes(search.toLowerCase()));
  }, [rows, ownerFilter, slaAtRiskToggle, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <Input 
          placeholder="Search clients..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
          className="max-w-xs"
        />
        <Select onValueChange={(v) => setOwnerFilter(v === "all" ? undefined : v)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by owner" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All owners</SelectItem>
            {owners.map((o) => (
              <SelectItem key={String(o)} value={String(o)}>{String(o)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="sla-at-risk"
            checked={slaAtRiskToggle}
            onChange={(e) => setSlaAtRiskToggle(e.target.checked)}
            className="rounded border-gray-300"
          />
          <label htmlFor="sla-at-risk" className="text-sm font-medium">
            SLA at Risk Only
          </label>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Open Tickets</TableHead>
              <TableHead>No Update 24h</TableHead>
              <TableHead>SLA at Risk</TableHead>
              <TableHead>Last Rating</TableHead>
              <TableHead>Last Touch</TableHead>
              <TableHead>Owner</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((client) => (
              <TableRow 
                key={String(client.id)} 
                className="cursor-pointer hover:bg-muted" 
                onClick={() => onClientClick?.(client.id)}
              >
                <TableCell className="font-medium">{client.name}</TableCell>
                <TableCell>
                  <div className="inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-medium border bg-slate-50 text-slate-600 border-slate-200">
                    {client.openTickets}
                  </div>
                </TableCell>
                <TableCell>
                  <div className={`inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-medium border ${
                    client.noUpdate24h > 0 
                      ? "bg-orange-100 text-orange-700 border-orange-200" 
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}>
                    {client.noUpdate24h}
                  </div>
                </TableCell>
                <TableCell>
                  <div className={`inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-medium border ${
                    client.slaAtRisk > 0 
                      ? "bg-red-100 text-red-700 border-red-200" 
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}>
                    {client.slaAtRisk}
                  </div>
                </TableCell>
                <TableCell className="text-lg">{getRatingIcon(client.lastRating)}</TableCell>
                <TableCell>{new Date(client.lastTouch).toLocaleDateString()}</TableCell>
                <TableCell className="text-slate-600">{String(client.owner)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <div className="text-muted-foreground">No clients found matching your criteria.</div>
        </div>
      )}
    </div>
  );
}

export default CautionList;


