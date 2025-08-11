import { NextResponse } from "next/server";
import desks from "../../../../data/desks.json";
import clients from "../../../../data/clients.json";
import tickets from "../../../../data/tickets.json";
import ratings from "../../../../data/ratings.json";
import hygiene from "../../../../data/hygiene.json";
import { Client, Hygiene, Rating, Ticket } from "@/lib/pulse";
import { computeKPIs, deskTileMetrics } from "@/lib/aggregates";

function jitter(n: number, pct: number = 0.1) {
  const delta = n * pct;
  return Math.max(0, Math.round(n + (Math.random() * 2 - 1) * delta));
}

export async function GET() {
  const k = computeKPIs(tickets as Ticket[], ratings as Rating[]);
  const kpis = {
    ...k,
    openTickets: jitter(k.openTickets, 0.15),
    slaAtRisk: jitter(k.slaAtRisk, 0.2),
    todaysRatings: jitter(k.todaysRatings, 0.25),
  };

  const tiles = (desks as { id: number | string; name: string }[]).map((d) => {
    const m = deskTileMetrics(
      d.id,
      clients as Client[],
      tickets as Ticket[],
      ratings as Rating[],
      hygiene as Hygiene[]
    );
    const trend = Array.from({ length: 12 }, (_, i) =>
      Math.max(0, Math.min(100, m.pulseScore + (i - 10) * (Math.random() * 2 - 1)))
    );
    return { id: d.id, name: d.name, ...m, trend };
  });

  return NextResponse.json({ kpis, tiles, ts: Date.now() });
}


