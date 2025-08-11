export type Ticket = {
  id: string | number;
  clientId: string | number;
  deskId: string | number;
  status: string;
  ownerId: string | number;
  lastTouch: string;
  promisedBy?: string;
  ageDays: number;
  slaRisk: boolean;
};

export type Rating = {
  id: string | number;
  clientId: string | number;
  userId: string | number;
  value: "sad" | "happy" | "excited";
  note?: string;
  createdAt: string;
};

export type Hygiene = {
  clientId: string | number;
  staleDevices: number;
  patchOkPct: number; // 0..100
  storageAlerts: number;
};

export type ClientNote = {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  isPrivate: boolean;
  tags?: string[];
};

export type ClientTask = {
  id: string;
  title: string;
  description?: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  priority: "low" | "medium" | "high" | "critical";
  assignedTo?: string;
  dueDate?: string;
  createdAt: string;
  completedAt?: string;
  category: "onboarding" | "health_check" | "escalation" | "success_plan" | "other";
};

export type SuccessPlan = {
  id: string;
  title: string;
  description: string;
  status: "draft" | "active" | "completed" | "on_hold";
  startDate: string;
  targetDate: string;
  completedDate?: string;
  milestones: {
    id: string;
    title: string;
    description: string;
    targetDate: string;
    completedDate?: string;
    status: "pending" | "in_progress" | "completed";
  }[];
  ownerId: string;
  createdAt: string;
  updatedAt: string;
};

export type Client = {
  id: string | number;
  name: string;
  deskId: string | number;
  amId: string | number;
  leadId: string | number;
  cautionActive: boolean;
  planStart: string;
  planEnd: string;
  // Enhanced fields
  isVip?: boolean;
  vipReason?: string;
  industry?: string;
  contractValue?: number;
  renewalDate?: string;
  healthScore?: number;
  riskLevel?: "low" | "medium" | "high" | "critical";
  notes?: ClientNote[];
  tasks?: ClientTask[];
  successPlans?: SuccessPlan[];
  tags?: string[];
  lastContactDate?: string;
  primaryContact?: {
    name: string;
    email: string;
    phone?: string;
    role: string;
  };
};

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

function sentimentToScore(value: Rating["value"]) {
  switch (value) {
    case "sad":
      return 0;
    case "happy":
      return 0.6;
    case "excited":
      return 1;
  }
}

export function computeClientPulse(
  client: Client,
  allTickets: Ticket[],
  allRatings: Rating[],
  hygiene?: Hygiene
): number {
  const tickets = allTickets.filter((t) => t.clientId === client.id && ["open", "reopened", "waiting"].includes(t.status));
  const openCount = tickets.length;
  const slaRisks = tickets.filter((t) => t.slaRisk).length;
  const avgAge = tickets.length ? tickets.reduce((s, t) => s + t.ageDays, 0) / tickets.length : 0;

  // Tickets score (lower is better)
  let ticketsScore = 1 - clamp01(openCount * 0.1 + slaRisks * 0.2 + avgAge / 60);
  ticketsScore = clamp01(ticketsScore);

  // Sentiment score from last 5 ratings
  const ratings = allRatings
    .filter((r) => r.clientId === client.id)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 5);
  const sentimentScore = ratings.length
    ? ratings.reduce((s, r) => s + sentimentToScore(r.value), 0) / ratings.length
    : 0.5;

  // Engagement score based on last touch (ratings or tickets)
  const lastTouchDates: number[] = [];
  if (ratings[0]) lastTouchDates.push(+new Date(ratings[0].createdAt));
  if (tickets[0]) lastTouchDates.push(...tickets.map((t) => +new Date(t.lastTouch)));
  const lastTouch = lastTouchDates.length ? Math.max(...lastTouchDates) : 0;
  const daysSince = lastTouch ? (Date.now() - lastTouch) / (1000 * 60 * 60 * 24) : 999;
  const engagementScore = clamp01(1 - daysSince / 30);

  // Hygiene score
  let hygieneScore = 0.7;
  if (hygiene) {
    const patch = clamp01(hygiene.patchOkPct / 100);
    const stale = clamp01(1 - hygiene.staleDevices / 20);
    const storage = clamp01(1 - hygiene.storageAlerts / 10);
    hygieneScore = (patch * 0.6 + stale * 0.25 + storage * 0.15);
  }

  // weights: tickets 0.40, sentiment 0.30, engagement 0.20, hygiene 0.10
  const score01 = ticketsScore * 0.4 + sentimentScore * 0.3 + engagementScore * 0.2 + hygieneScore * 0.1;
  return clamp01(score01) * 100;
}

export function computeDeskPulse(
  deskId: string | number,
  clients: Client[],
  tickets: Ticket[],
  ratings: Rating[],
  hygiene: Hygiene[]
): number {
  const deskClients = clients.filter((c) => c.deskId === deskId);
  if (!deskClients.length) return 0;
  const values = deskClients.map((c) =>
    computeClientPulse(c, tickets, ratings, hygiene.find((h) => h.clientId === c.id))
  );
  return values.reduce((s, v) => s + v, 0) / values.length;
}


