import { Client, Hygiene, Rating, Ticket, computeClientPulse } from "./pulse";

export function computeKPIs(tickets: Ticket[], ratings: Rating[]) {
  const open = tickets.filter((t) => ["open", "reopened", "waiting"].includes(t.status));
  const openTickets = open.length;
  const slaAtRisk = open.filter((t) => t.slaRisk).length;
  const avgAgeDays = open.length ? open.reduce((s, t) => s + t.ageDays, 0) / open.length : 0;
  const reopens = tickets.filter((t) => t.status === "reopened").length;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const todaysRatings = ratings.filter((r) => {
    const d = new Date(r.createdAt);
    return d >= today && d < tomorrow;
  }).length;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recent = ratings.filter((r) => new Date(r.createdAt) >= sevenDaysAgo);
  const sad = recent.filter((r) => r.value === "sad").length;
  const excited = recent.filter((r) => r.value === "excited").length;
  const denom = Math.max(1, recent.length);
  const sadPct = sad / denom;
  const excitedPct = excited / denom;

  return { openTickets, slaAtRisk, avgAgeDays, reopens, todaysRatings, sadPct, excitedPct };
}

export function ownersFromTickets(tickets: Ticket[]) {
  return Array.from(new Set(tickets.map((t) => String(t.ownerId))));
}

export function buildClientRows(
  deskId: string | number,
  clients: Client[],
  tickets: Ticket[],
  ratings: Rating[],
  hygiene: Hygiene[]
) {
  const deskClients = clients.filter((c) => String(c.deskId) === String(deskId));
  return deskClients.map((c) => {
    const clientTickets = tickets.filter((t) => t.clientId === c.id && ["open", "reopened", "waiting"].includes(t.status));
    const openTickets = clientTickets.length;
    const slaAtRisk = clientTickets.filter((t) => t.slaRisk).length;
    const lastTouch = clientTickets.length
      ? clientTickets.slice().sort((a, b) => +new Date(b.lastTouch) - +new Date(a.lastTouch))[0].lastTouch
      : c.planStart;
    const lastRating = ratings
      .filter((r) => r.clientId === c.id)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0]?.value ?? null;
    const owner = clientTickets[0]?.ownerId ?? c.amId;
    const pulse = computeClientPulse(c, tickets, ratings, hygiene.find((h) => h.clientId === c.id));
    // simple trend: last 7 days pulse sampled with slight noise
    const base = pulse;
    const trend7d = Array.from({ length: 7 }, (_, i) => Math.max(0, Math.min(100, base + (i - 3) * 1.5)));
    return { id: c.id, name: c.name, deskId, owner, pulse, openTickets, slaAtRisk, lastRating, lastTouch, trend7d };
  });
}

export function deskTileMetrics(
  deskId: string | number,
  clients: Client[],
  tickets: Ticket[],
  ratings: Rating[],
  hygiene: Hygiene[]
) {
  const rows = buildClientRows(deskId, clients, tickets, ratings, hygiene);
  const pulseScore = rows.length ? rows.reduce((s, r) => s + r.pulse, 0) / rows.length : 0;
  const clientsOnCaution = clients.filter((c) => c.deskId === deskId && c.cautionActive).length;
  const slaRisk = rows.reduce((s, r) => s + r.slaAtRisk, 0);
  const sadStreaks = clients
    .filter((c) => c.deskId === deskId)
    .filter((c) => {
      const lastTwo = ratings
        .filter((r) => r.clientId === c.id)
        .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
        .slice(0, 2);
      return lastTwo.length === 2 && lastTwo.every((r) => r.value === "sad");
    }).length;
  const callbacksDue = tickets
    .filter((t) => t.deskId === deskId && t.promisedBy)
    .filter((t) => +new Date(t.promisedBy as string) < Date.now()).length;
  return { pulseScore, clientsOnCaution, slaRisk, sadStreaks, callbacksDue };
}


