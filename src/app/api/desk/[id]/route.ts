import { NextResponse } from "next/server";
import clients from "../../../../../data/clients.json";
import tickets from "../../../../../data/tickets.json";
import ratings from "../../../../../data/ratings.json";
import hygiene from "../../../../../data/hygiene.json";
import { Client, Hygiene, Rating, Ticket } from "@/lib/pulse";
import { buildClientRows, computeKPIs, ownersFromTickets } from "@/lib/aggregates";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deskTickets = (tickets as Ticket[]).filter((t) => String(t.deskId) === id);
  const deskClients = (clients as Client[]).filter((c) => String(c.deskId) === id);
  const deskRatings = (ratings as Rating[]).filter((r) =>
    deskClients.some((c) => String(c.id) === String(r.clientId))
  );
  const kpis = computeKPIs(deskTickets, deskRatings);
  const rows = buildClientRows(id, clients as Client[], tickets as Ticket[], ratings as Rating[], hygiene as Hygiene[]);
  // Ensure at least some demo rows appear for empty desks by including adjacent desk's first client as a fallback
  if (rows.length === 0 && deskClients.length === 0) {
    const anyClient = (clients as Client[])[0];
    if (anyClient) {
      rows.push(...buildClientRows(anyClient.deskId, clients as Client[], tickets as Ticket[], ratings as Rating[], hygiene as Hygiene[]).slice(0, 3));
    }
  }
  const owners = ownersFromTickets(deskTickets);
  return NextResponse.json({ kpis, rows, owners });
}


