"use client";

import useSWR from "swr";
import KPIBar, { KPIBarProps } from "@/components/KPIBar";
import DeskTile from "@/components/DeskTile";
import { Skeleton } from "@/components/ui/skeleton";

type ApiSummary = {
  kpis: KPIBarProps;
  tiles: Array<{
    id: string | number;
    name: string;
    pulseScore: number;
    clientsOnCaution: number;
    slaRisk: number;
    sadStreaks: number;
    callbacksDue: number;
  }>;
};

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function LiveHome() {
  const { data } = useSWR<ApiSummary>("/api/summary", fetcher, {
    refreshInterval: 4000,
    revalidateOnFocus: false,
  });

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <KPIBar {...data.kpis} />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {data.tiles.map((t) => (
          <DeskTile key={String(t.id)}
            id={t.id}
            name={t.name}
            pulseScore={t.pulseScore}
            clientsOnCaution={t.clientsOnCaution}
            slaRisk={t.slaRisk}
            sadStreaks={t.sadStreaks}
            callbacksDue={t.callbacksDue}
          />
        ))}
      </div>
    </div>
  );
}


