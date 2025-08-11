import { NextResponse } from "next/server";
import clients from "../../../../../data/clients.json";
import tickets from "../../../../../data/tickets.json";
import ratings from "../../../../../data/ratings.json";
import hygiene from "../../../../../data/hygiene.json";
import { Client, Hygiene, Rating, Ticket, computeClientPulse } from "@/lib/pulse";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = (clients as Client[]).find((c) => String(c.id) === id);
  if (!client) return NextResponse.json({ error: "not found" }, { status: 404 });
  const clientTickets = (tickets as Ticket[]).filter((t) => String(t.clientId) === id);
  const clientRatings = (ratings as Rating[]).filter((r) => String(r.clientId) === id);
  const clientHygiene = (hygiene as Hygiene[]).find((h) => String(h.clientId) === id);
  const pulse = computeClientPulse(client, tickets as Ticket[], ratings as Rating[], clientHygiene);
  return NextResponse.json({ client, clientTickets, clientRatings, clientHygiene, pulse });
}


