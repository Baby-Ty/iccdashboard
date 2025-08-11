"use client";

import { useMemo, useState } from "react";
import KPIBar, { KPIBarProps } from "./KPIBar";
import DeskTile, { DeskTileProps } from "./DeskTile";
import CautionList, { ClientRow } from "./CautionList";
import ClientModal from "./ClientModal";
import { Card, CardContent } from "@/components/ui/card";
import desks from "../../data/desks.json";
import clients from "../../data/clients.json";
import tickets from "../../data/tickets.json";
import ratings from "../../data/ratings.json";
import tasks from "../../data/tasks.json";

type Desk = {
  id: number;
  name: string;
};

type Client = {
  id: string | number;
  name: string;
  deskId: string | number;
  openTickets: number;
  noUpdate24h: number;
  slaAtRisk: number;
  lastRating: "sad" | "happy" | "excited" | null;
  lastTouch: string;
  owner: string;
  planStart: string;
  planEnd: string;
};

type Ticket = {
  id: string;
  clientId: string | number;
  title: string;
  status: string;
  owner: string;
  lastTouch: string;
  promisedBy: string | null;
  slaRisk: boolean;
};

type Rating = {
  id: string;
  clientId: string | number;
  value: "sad" | "happy" | "excited";
  note?: string;
  createdAt: string;
};

type Task = {
  id: string;
  clientId: string | number;
  title: string;
  owner: string;
  due: string;
  done: boolean;
};

export default function HomePage() {
  const allClients = clients as Client[];
  const allDesks = desks as Desk[];
  const allTickets = tickets as Ticket[];
  const allRatings = ratings as Rating[];
  const allTasks = tasks as Task[];
  
  const [expandedDeskId, setExpandedDeskId] = useState<string | number | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | number | null>(null);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);

  const globalKPIs: KPIBarProps = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    
    return {
      openTickets: allClients.reduce((sum, c) => sum + c.openTickets, 0),
      noUpdate24h: allClients.reduce((sum, c) => sum + c.noUpdate24h, 0),
      slaAtRisk: allClients.reduce((sum, c) => sum + c.slaAtRisk, 0),
      todaysNegative: allClients.filter(c => 
        c.lastRating === "sad" && 
        c.lastTouch.startsWith(today)
      ).length,
      todaysNeutral: allClients.filter(c => 
        c.lastRating === "happy" && 
        c.lastTouch.startsWith(today)
      ).length,
      todaysPositive: allClients.filter(c => 
        c.lastRating === "excited" && 
        c.lastTouch.startsWith(today)
      ).length,
    };
  }, [allClients]);

  const deskTiles: DeskTileProps[] = useMemo(() => {
    return allDesks.map(desk => {
      const deskClients = allClients.filter(c => c.deskId === desk.id);
      const cautionClients = deskClients.filter(c => c.slaAtRisk > 0 || c.noUpdate24h > 0);
      
      return {
        id: desk.id,
        name: desk.name,
        clientsOnCaution: cautionClients.length,
        openTickets: deskClients.reduce((sum, c) => sum + c.openTickets, 0),
        noUpdate24h: deskClients.reduce((sum, c) => sum + c.noUpdate24h, 0),
        slaAtRisk: deskClients.reduce((sum, c) => sum + c.slaAtRisk, 0),
        callbacksDue: Math.floor(Math.random() * 5), // Mock data for now
        isExpanded: expandedDeskId === desk.id,
        onClick: () => setExpandedDeskId(expandedDeskId === desk.id ? null : desk.id),
      };
    });
  }, [allDesks, allClients, expandedDeskId]);

  const expandedDesk = useMemo(() => {
    if (!expandedDeskId) return null;
    return allDesks.find(d => d.id === expandedDeskId);
  }, [expandedDeskId, allDesks]);

  const expandedDeskClients = useMemo(() => {
    if (!expandedDeskId) return [];
    return allClients.filter(c => c.deskId === expandedDeskId);
  }, [expandedDeskId, allClients]);

  const expandedDeskKPIs: KPIBarProps = useMemo(() => {
    if (!expandedDeskClients.length) return {
      openTickets: 0,
      noUpdate24h: 0,
      slaAtRisk: 0,
      todaysNegative: 0,
      todaysNeutral: 0,
      todaysPositive: 0,
    };

    const today = new Date().toISOString().split('T')[0];
    
    return {
      openTickets: expandedDeskClients.reduce((sum, c) => sum + c.openTickets, 0),
      noUpdate24h: expandedDeskClients.reduce((sum, c) => sum + c.noUpdate24h, 0),
      slaAtRisk: expandedDeskClients.reduce((sum, c) => sum + c.slaAtRisk, 0),
      todaysNegative: expandedDeskClients.filter(c => 
        c.lastRating === "sad" && 
        c.lastTouch.startsWith(today)
      ).length,
      todaysNeutral: expandedDeskClients.filter(c => 
        c.lastRating === "happy" && 
        c.lastTouch.startsWith(today)
      ).length,
      todaysPositive: expandedDeskClients.filter(c => 
        c.lastRating === "excited" && 
        c.lastTouch.startsWith(today)
      ).length,
    };
  }, [expandedDeskClients]);

  const clientRows: ClientRow[] = useMemo(() => {
    return expandedDeskClients.map(client => ({
      id: client.id,
      name: client.name,
      deskId: client.deskId,
      owner: client.owner,
      openTickets: client.openTickets,
      noUpdate24h: client.noUpdate24h,
      slaAtRisk: client.slaAtRisk,
      lastRating: client.lastRating,
      lastTouch: client.lastTouch,
    }));
  }, [expandedDeskClients]);

  const owners = useMemo(() => {
    return [...new Set(expandedDeskClients.map(c => c.owner))];
  }, [expandedDeskClients]);

  const selectedClient = useMemo(() => {
    if (!selectedClientId) return null;
    return allClients.find(c => c.id === selectedClientId) || null;
  }, [selectedClientId, allClients]);

  const selectedClientTickets = useMemo(() => {
    if (!selectedClientId) return [];
    return allTickets.filter(t => String(t.clientId) === String(selectedClientId));
  }, [selectedClientId, allTickets]);

  const selectedClientRatings = useMemo(() => {
    if (!selectedClientId) return [];
    return allRatings.filter(r => String(r.clientId) === String(selectedClientId));
  }, [selectedClientId, allRatings]);

  const selectedClientTasks = useMemo(() => {
    if (!selectedClientId) return [];
    return allTasks.filter(t => String(t.clientId) === String(selectedClientId));
  }, [selectedClientId, allTasks]);

  const handleClientClick = (clientId: string | number) => {
    setSelectedClientId(clientId);
    setIsClientModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsClientModalOpen(false);
    setSelectedClientId(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-300">All Service Desks</h2>
        <KPIBar {...globalKPIs} />
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-300">Service Desks</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {deskTiles.map((desk) => (
            <DeskTile key={String(desk.id)} {...desk} />
          ))}
        </div>
      </div>

      {/* Expanded Desk Details */}
      {expandedDesk && (
        <div className="space-y-6 animate-in slide-in-from-top-4 duration-300">
          <Card className="border-blue-200/60 dark:border-blue-800/50 bg-blue-50/30 dark:bg-blue-900/20 shadow-sm">
            <CardContent className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-bold tracking-tight text-gray-700 dark:text-gray-300">{expandedDesk.name}</h3>
                  <p className="text-muted-foreground mt-1">
                    {expandedDeskClients.length} clients • {expandedDeskKPIs.openTickets} open tickets
                  </p>
                </div>

                <KPIBar {...expandedDeskKPIs} />

                <div>
                  <h4 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">Clients</h4>
                  <CautionList rows={clientRows} owners={owners} onClientClick={handleClientClick} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Client Modal */}
      <ClientModal
        client={selectedClient}
        tickets={selectedClientTickets}
        ratings={selectedClientRatings}
        tasks={selectedClientTasks}
        isOpen={isClientModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}
