"use client";

import useSWR from "swr";
import KPIBar, { KPIBarProps } from "@/components/KPIBar";
import CautionList from "@/components/CautionList";
import { Skeleton } from "@/components/ui/skeleton";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

import type { ClientRow } from "@/components/CautionList";
type DeskApi = { kpis: KPIBarProps; rows: ClientRow[]; owners: string[] };

export default function LiveDesk({ deskId }: { deskId: string }) {
  const { data } = useSWR<DeskApi>(`/api/desk/${deskId}`, fetcher, {
    refreshInterval: 5000,
    revalidateOnFocus: false,
  });

  if (!data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <KPIBar {...data.kpis} />
      <CautionList rows={data.rows} owners={data.owners} />
    </div>
  );
}


