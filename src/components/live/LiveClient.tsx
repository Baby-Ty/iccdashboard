"use client";

import useSWR from "swr";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FeedbackStream from "@/components/FeedbackStream";
import SuccessPlanCard from "@/components/SuccessPlanCard";
import TrendSparkline from "@/components/TrendSparkline";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

type ClientApi = {
  client: { id: string | number; name: string };
  clientTickets: Array<{ id: string | number; status: string; ownerId: string | number; lastTouch: string; promisedBy?: string }>;
  clientRatings: Array<{ id: string | number; clientId: string | number; userId: string | number; value: "sad" | "happy" | "excited"; createdAt: string; note?: string }>;
  clientHygiene?: { staleDevices: number; patchOkPct: number; storageAlerts: number };
  pulse: number;
};

export default function LiveClient({ clientId, planStart, planEnd, amId }: { clientId: string; planStart: string; planEnd: string; amId: string | number; }) {
  const { data } = useSWR<ClientApi>(`/api/client/${clientId}`, fetcher, {
    refreshInterval: 5000,
    revalidateOnFocus: false,
  });

  if (!data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const trend = Array.from({ length: 7 }, (_, i) => Math.max(0, Math.min(100, data.pulse + (i - 3) * 2)));

  return (
    <div className="space-y-6">
      <TrendSparkline values={trend} />
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
          <TabsTrigger value="tickets">Tickets</TabsTrigger>
          <TabsTrigger value="hygiene">Hygiene</TabsTrigger>
          <TabsTrigger value="relationships">Relationships</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <SuccessPlanCard
            plan={{
              startDate: planStart,
              endDate: planEnd,
              goals: [
                "Stabilize SLA on critical queues",
                "Reduce reopen rate by 20%",
                "Increase positive feedback to 75%",
              ],
              owner: `AM ${amId}`,
            }}
          />
        </TabsContent>

        <TabsContent value="feedback">
          <FeedbackStream items={data.clientRatings} />
        </TabsContent>

        <TabsContent value="tickets">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Last touch</TableHead>
                  <TableHead>Promised-by</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.clientTickets.map((t) => (
                  <TableRow key={String(t.id)}>
                    <TableCell>{String(t.id)}</TableCell>
                    <TableCell className="capitalize">{t.status}</TableCell>
                    <TableCell>{String(t.ownerId)}</TableCell>
                    <TableCell>{new Date(t.lastTouch).toLocaleString()}</TableCell>
                    <TableCell>{t.promisedBy ? new Date(t.promisedBy).toLocaleDateString() : "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="hygiene">
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-md border">
              <div className="text-sm text-muted-foreground">Stale devices</div>
              <div className="text-2xl font-semibold">{data.clientHygiene?.staleDevices ?? 0}</div>
            </div>
            <div className="p-4 rounded-md border">
              <div className="text-sm text-muted-foreground">Patch OK %</div>
              <div className="text-2xl font-semibold">{data.clientHygiene?.patchOkPct ?? 0}%</div>
            </div>
            <div className="p-4 rounded-md border">
              <div className="text-sm text-muted-foreground">Storage alerts</div>
              <div className="text-2xl font-semibold">{data.clientHygiene?.storageAlerts ?? 0}</div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="relationships" className="space-y-2">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-muted-foreground mb-1">VIPs</div>
              <ul className="list-disc pl-5 text-sm space-y-1">
                {Array.from(new Set(data.clientRatings.map((r) => r.userId)))
                  .slice(0, 3)
                  .map((u) => <li key={String(u)}>User {String(u)}</li>)}
              </ul>
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-1">Champions</div>
              <ul className="list-disc pl-5 text-sm space-y-1">
                {data.clientRatings.filter((r) => r.value === "excited").slice(0, 3).map((r) => (
                  <li key={String(r.id)}>User {String(r.userId)}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-1">Frequent reporters</div>
              <ul className="list-disc pl-5 text-sm space-y-1">
                {Array.from(
                  Object.entries(
                    data.clientRatings.reduce((acc: Record<string, number>, r) => {
                      const key = String(r.userId);
                      acc[key] = (acc[key] ?? 0) + 1;
                      return acc;
                    }, {})
                  )
                )
                  .sort((a, b) => (b[1] as number) - (a[1] as number))
                  .slice(0, 3)
                  .map(([u]) => <li key={u}>User {u}</li>)}
              </ul>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}


