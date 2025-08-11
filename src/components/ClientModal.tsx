"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusIcon, XIcon } from "lucide-react";
import FeedbackStream from "./FeedbackStream";
import SuccessPlanCard from "./SuccessPlanCard";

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

interface ClientModalProps {
  client: Client | null;
  tickets: Ticket[];
  ratings: Rating[];
  tasks: Task[];
  isOpen: boolean;
  onClose: () => void;
}

const getRatingIcon = (rating: string | null) => {
  switch (rating) {
    case "excited": return "😊";
    case "happy": return "🙂";
    case "sad": return "😞";
    default: return "—";
  }
};

export default function ClientModal({ client, tickets, ratings, tasks: initialTasks, isOpen, onClose }: ClientModalProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [tasks, setTasks] = useState(initialTasks);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newNote, setNewNote] = useState("");
  const [notes, setNotes] = useState([
    { id: "1", content: "Client prefers email communication over phone calls", author: "AM-4", createdAt: "2025-01-15T10:30:00Z" },
    { id: "2", content: "Key stakeholder: John Smith (CTO) - very technical, likes detailed explanations", author: "AM-4", createdAt: "2025-01-10T14:20:00Z" },
  ]);

  if (!client) return null;

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      const newTask: Task = {
        id: `new-${Date.now()}`,
        clientId: client.id,
        title: newTaskTitle.trim(),
        owner: client.owner,
        due: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        done: false,
      };
      setTasks([...tasks, newTask]);
      setNewTaskTitle("");
    }
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, done: !task.done } : task
    ));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(task => task.id !== taskId));
  };

  const handleAddNote = () => {
    if (newNote.trim()) {
      const note = {
        id: `note-${Date.now()}`,
        content: newNote.trim(),
        author: client.owner,
        createdAt: new Date().toISOString(),
      };
      setNotes([note, ...notes]);
      setNewNote("");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl text-gray-700 dark:text-gray-300">{client.name}</DialogTitle>
          <p className="text-muted-foreground">Desk {client.deskId} • Owner: {client.owner}</p>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="feedback">Feedback</TabsTrigger>
            <TabsTrigger value="tickets">Tickets</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
            <TabsTrigger value="relationships">Relationships</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Key Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="inline-flex items-center px-3 py-1.5 rounded-lg text-lg font-semibold border bg-slate-50 text-slate-600 border-slate-200">
                    {client.openTickets}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">No Update 24h</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`inline-flex items-center px-3 py-1.5 rounded-lg text-lg font-semibold border ${
                    client.noUpdate24h > 0 
                      ? "bg-orange-100 text-orange-700 border-orange-200" 
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}>
                    {client.noUpdate24h}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">SLA at Risk</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`inline-flex items-center px-3 py-1.5 rounded-lg text-lg font-semibold border ${
                    client.slaAtRisk > 0 
                      ? "bg-red-100 text-red-700 border-red-200" 
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}>
                    {client.slaAtRisk}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Last Rating</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl">{getRatingIcon(client.lastRating)}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Last Touch</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm font-medium">{formatDate(client.lastTouch)}</div>
                </CardContent>
              </Card>
            </div>

            {/* Success Plan */}
            <SuccessPlanCard 
              startDate={client.planStart} 
              endDate={client.planEnd} 
              owner={client.owner}
            />
          </TabsContent>

          <TabsContent value="feedback" className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Client Feedback</h3>
              <p className="text-sm text-muted-foreground">
                Recent feedback and ratings from this client
              </p>
            </div>
            <div className="max-h-96 overflow-y-auto">
              <FeedbackStream ratings={ratings} />
            </div>
          </TabsContent>

          <TabsContent value="tickets" className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Support Tickets</h3>
              <p className="text-sm text-muted-foreground">
                All support tickets for this client
              </p>
            </div>
            
            <div className="rounded-md border max-h-96 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Last Touch</TableHead>
                    <TableHead>Promised By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tickets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No tickets found for this client
                      </TableCell>
                    </TableRow>
                  ) : (
                    tickets.map((ticket) => (
                      <TableRow key={ticket.id}>
                        <TableCell className="font-medium">{ticket.title}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={ticket.status === "resolved" ? "default" : ticket.slaRisk ? "destructive" : "secondary"}
                            className="capitalize"
                          >
                            {ticket.status.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{ticket.owner}</TableCell>
                        <TableCell>{formatDate(ticket.lastTouch)}</TableCell>
                        <TableCell>
                          {ticket.promisedBy ? formatDateTime(ticket.promisedBy) : "—"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="tasks" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Action Items</h3>
                <p className="text-sm text-slate-600">
                  Tasks and follow-ups for this client
                </p>
              </div>
            </div>

            {/* Add New Task */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Add New Task</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter task description..."
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
                    className="flex-1"
                  />
                  <Button onClick={handleAddTask} disabled={!newTaskTitle.trim()}>
                    <PlusIcon className="h-4 w-4" />
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Tasks List */}
            <Card>
              <CardHeader>
                <CardTitle>Current Tasks ({tasks.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {tasks.length > 0 ? (
                  <div className="space-y-3">
                    {tasks.map((task) => (
                      <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg border border-slate-200/60 hover:bg-slate-50/50 transition-colors">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => handleToggleTask(task.id)}
                          className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex-1 min-w-0">
                          <div className={`font-medium ${task.done ? "line-through text-slate-500" : "text-slate-900"}`}>
                            {task.title}
                          </div>
                          <div className="text-sm text-slate-600 mt-1">
                            Owner: {task.owner} {task.due && `• Due: ${formatDate(task.due)}`}
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDeleteTask(task.id)}
                          className="text-slate-400 hover:text-red-600 h-8 w-8 p-0"
                        >
                          <XIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <div className="text-lg mb-2">No tasks yet</div>
                    <div className="text-sm">Add your first task above to get started</div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notes Tab */}
          <TabsContent value="notes" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Client Notes</h3>
                <p className="text-sm text-slate-600">
                  Important information and observations about this client
                </p>
              </div>
            </div>

            {/* Add New Note */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Add New Note</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Textarea
                    placeholder="Enter your note here..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="min-h-[100px]"
                  />
                  <div className="flex justify-end">
                    <Button onClick={handleAddNote} disabled={!newNote.trim()}>
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Add Note
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notes List */}
            <Card>
              <CardHeader>
                <CardTitle>Notes History ({notes.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {notes.length > 0 ? (
                  <div className="space-y-4">
                    {notes.map((note) => (
                      <div key={note.id} className="p-4 rounded-lg border border-slate-200/60 bg-slate-50/30">
                        <div className="text-slate-900 mb-2 leading-relaxed">
                          {note.content}
                        </div>
                        <div className="text-sm text-slate-500 flex items-center gap-2">
                          <span className="font-medium">{note.author}</span>
                          <span>•</span>
                          <span>{formatDate(note.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <div className="text-lg mb-2">No notes yet</div>
                    <div className="text-sm">Add your first note above to get started</div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Relationships Tab */}
          <TabsContent value="relationships" className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Relationships & Contacts</h3>
              <p className="text-sm text-slate-600">
                Key contacts and stakeholders for this client
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* Primary Contacts */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Primary Contacts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-200/60">
                    <div className="font-medium text-slate-900">John Smith</div>
                    <div className="text-sm text-slate-600">Chief Technology Officer</div>
                    <div className="text-sm text-slate-500 mt-1">
                      john.smith@umbrellaco.com • +1 (555) 123-4567
                    </div>
                    <div className="text-xs text-blue-700 mt-2 bg-blue-100 inline-block px-2 py-1 rounded">
                      Technical Decision Maker
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50/50 border border-slate-200/60">
                    <div className="font-medium text-slate-900">Sarah Johnson</div>
                    <div className="text-sm text-slate-600">Project Manager</div>
                    <div className="text-sm text-slate-500 mt-1">
                      sarah.johnson@umbrellaco.com • +1 (555) 123-4568
                    </div>
                    <div className="text-xs text-slate-600 mt-2 bg-slate-100 inline-block px-2 py-1 rounded">
                      Primary Contact
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Account Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Account Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-600">Account Manager</span>
                    <span className="font-medium">AM-4</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-600">Customer Since</span>
                    <span className="font-medium">Jan 2024</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-600">Industry</span>
                    <span className="font-medium">Software Development</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-600">Company Size</span>
                    <span className="font-medium">50-200 employees</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-slate-600">Time Zone</span>
                    <span className="font-medium">EST (UTC-5)</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Communication Preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Communication Preferences</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 md:grid-cols-3">
                  <div className="p-3 rounded-lg bg-green-50/50 border border-green-200/60 text-center">
                    <div className="text-green-700 font-medium">Email</div>
                    <div className="text-sm text-green-600">Preferred</div>
                  </div>
                  <div className="p-3 rounded-lg bg-orange-50/50 border border-orange-200/60 text-center">
                    <div className="text-orange-700 font-medium">Phone</div>
                    <div className="text-sm text-orange-600">As needed</div>
                  </div>
                  <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-200/60 text-center">
                    <div className="text-blue-700 font-medium">Slack</div>
                    <div className="text-sm text-blue-600">Daily updates</div>
                  </div>
                </div>
                <div className="mt-4 p-3 rounded-lg bg-slate-50/50">
                  <div className="text-sm text-slate-600">
                    <strong>Best times to contact:</strong> 9:00 AM - 5:00 PM EST, Monday through Friday
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
