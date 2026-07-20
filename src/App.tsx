import React, { useState, useEffect, useMemo } from "react";
import { 
  Task, 
  ChatMessage, 
  TrustAnalytics as TrustAnalyticsType, 
  TaskPriority, 
  TaskStatus, 
  TaskSource,
  Plant,
  Engineer,
  Equipment,
  MachineAlert,
  InspectionReport,
  OperatorNote,
  MaintenanceLog,
  MaintenanceEmail,
  ShiftHandover
} from "./types";
import { TaskCard } from "./components/TaskCard";
import { ExplainabilityDrawer } from "./components/ExplainabilityDrawer";
import { TaskKnowledgeGraph } from "./components/TaskKnowledgeGraph";
import { DashboardView } from "./components/views/DashboardView";
import { AIInboxView } from "./components/views/AIInboxView";
import { DailyPlannerView } from "./components/views/DailyPlannerView";
import { TrustCenterView } from "./components/views/TrustCenterView";
import { AnalyticsView } from "./components/views/AnalyticsView";
import { ManagerDashboardView } from "./components/views/ManagerDashboardView";
import { SettingsView } from "./components/views/SettingsView";
import { ChatAssistant } from "./components/ChatAssistant";
import {
  Shield,
  Search,
  Plus,
  RefreshCw,
  Layers,
  Sparkles,
  Zap,
  MessageSquare,
  Network,
  BarChart3,
  HelpCircle,
  LayoutDashboard,
  Inbox,
  Calendar,
  Settings,
  Users,
  Moon,
  Sun,
  Clock,
  Menu,
  Wrench,
  Activity,
  CheckCircle2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [engineers, setEngineers] = useState<Engineer[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [machineAlerts, setMachineAlerts] = useState<MachineAlert[]>([]);
  const [inspectionReports, setInspectionReports] = useState<InspectionReport[]>([]);
  const [operatorNotes, setOperatorNotes] = useState<OperatorNote[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>([]);
  const [emails, setEmails] = useState<MaintenanceEmail[]>([]);
  const [shiftHandovers, setShiftHandovers] = useState<ShiftHandover[]>([]);

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [analytics, setAnalytics] = useState<TrustAnalyticsType | null>(null);

  // Active Tab navigation state
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("taskpilot-theme");
    return saved !== null ? saved === "dark" : true; // Default to dark navy theme
  });

  useEffect(() => {
    localStorage.setItem("taskpilot-theme", isDarkMode ? "dark" : "light");
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);
  
  // Floating Chat Assistant Drawer state
  const [chatOpen, setChatOpen] = useState<boolean>(false);

  // Filters & State for Unified Tasks view (Step 5)
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPriority, setSelectedPriority] = useState<string>("all");
  const [selectedPlant, setSelectedPlant] = useState<string>("all");
  const [selectedEngineer, setSelectedEngineer] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedSource, setSelectedSource] = useState<string>("all");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [hideDuplicates, setHideDuplicates] = useState(false);
  const [explainedTask, setExplainedTask] = useState<Task | null>(null);

  // Ingestion form state
  const [ingestText, setIngestText] = useState("");
  const [ingestSource, setIngestSource] = useState<TaskSource>("Operator Note");

  // Loading indicators
  const [isExtracting, setIsExtracting] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Notifications
  const [notifications, setNotifications] = useState<string[]>([
    "💡 Edge AI: Monitoring 100 equipment assets across Plant A, B, and C.",
    "⚙️ Auto-Triage: High-frequency telemetry vibration detected on Conveyor Motor #3."
  ]);

  const addNotification = (msg: string) => {
    setNotifications(prev => [msg, ...prev].slice(0, 5));
  };

  // Load initial industrial datasets
  const fetchState = async () => {
    try {
      const [dataRes, chatRes, analyticsRes] = await Promise.all([
        fetch("/api/datasets"),
        fetch("/api/chat/history"),
        fetch("/api/analytics")
      ]);

      if (dataRes.ok) {
        const fullData = await dataRes.json();
        setTasks(fullData.tasks || []);
        setPlants(fullData.plants || []);
        setEngineers(fullData.engineers || []);
        setEquipment(fullData.equipment || []);
        setMachineAlerts(fullData.machineAlerts || []);
        setInspectionReports(fullData.inspectionReports || []);
        setOperatorNotes(fullData.operatorNotes || []);
        setMaintenanceLogs(fullData.maintenanceLogs || []);
        setEmails(fullData.emails || []);
        setShiftHandovers(fullData.shiftHandovers || []);
      }

      if (chatRes.ok) setChatHistory(await chatRes.json());
      if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
    } catch (err) {
      console.error("Failed to load TaskPilot state:", err);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  useEffect(() => {
    if (tasks.length > 0 && !selectedTaskId) {
      setSelectedTaskId(tasks[0].id || tasks[0].taskId || null);
    }
  }, [tasks]);

  // Handle task status transitions
  const handleStatusChange = async (id: string, status: TaskStatus) => {
    try {
      const res = await fetch(`/api/tasks/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        await fetchState();
        addNotification(`✔ Work Order status updated to: ${status.toUpperCase()}`);
      }
    } catch (err) {
      console.error("Failed to update task status:", err);
    }
  };

  // Handle task priority overrides
  const handleOverridePriority = async (id: string, priority: TaskPriority, reason: string) => {
    try {
      const res = await fetch(`/api/tasks/${id}/override`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priority, overrideReason: reason })
      });
      if (res.ok) {
        await fetchState();
        addNotification(`⭐ Continuous training override logged for AI priority re-alignment.`);
      }
    } catch (err) {
      console.error("Failed to override priority:", err);
    }
  };

  // Handle manual task deduplication / linking
  const handleMergeTask = async (primaryId: string, duplicateId: string, relationType: string) => {
    try {
      const res = await fetch(`/api/tasks/merge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ primaryId, duplicateId, relationType })
      });
      if (res.ok) {
        await fetchState();
        addNotification("🔗 Duplicate work order correlation mapped.");
      }
    } catch (err) {
      console.error("Failed to merge duplicate task:", err);
    }
  };

  // Ingest unstructured communication text
  const handleIngestSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!ingestText.trim()) return;

    setIsExtracting(true);
    try {
      const res = await fetch("/api/tasks/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: ingestText, source: ingestSource })
      });

      if (res.ok) {
        const data = await res.json();
        setIngestText("");
        await fetchState();
        addNotification(`✨ New work order extracted from ${ingestSource}.`);
        if (data.task) {
          setSelectedTaskId(data.task.id || data.task.taskId);
          setActiveTab("tasks");
        }
      }
    } catch (err) {
      console.error("Failed to ingest task:", err);
    } finally {
      setIsExtracting(false);
    }
  };

  // Direct Inbox Conversion handler (Step 6)
  const handleAddTaskFromInbox = async (newTaskPartial: Partial<Task>) => {
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTaskPartial)
      });
      if (res.ok) {
        await fetchState();
        addNotification(`✅ Converted AI discovery into active Work Order!`);
        setActiveTab("tasks");
      }
    } catch (err) {
      console.error("Failed to convert inbox item:", err);
    }
  };

  // Direct inbox text parser helper
  const handleInboxIngestDirectly = async (text: string, source: any) => {
    setIsExtracting(true);
    try {
      const res = await fetch("/api/tasks/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, source })
      });
      if (res.ok) {
        await fetchState();
        addNotification(`✨ Extracted work order from inbox discovery.`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsExtracting(false);
    }
  };

  // Trigger P1 Incident Simulation
  const handleTriggerSimulatedIncident = async () => {
    const p1Incident = {
      title: "CRITICAL: Boiler Pressure Differential Exceeds 180 Bar",
      description: "Emergency sensor alert on High Pressure Boiler #2 in Plant B. Pressure differential rising dangerously near relief limit.",
      priority: "critical" as TaskPriority,
      priorityScore: 99,
      source: "Sensor",
      equipmentName: "High Pressure Boiler #2",
      equipmentId: "EQ-006",
      plant: "Plant B",
      location: "Boiler Room B",
      severity: "critical" as TaskPriority,
      assignedEngineer: "Sarah Jenkins",
      estimatedDuration: "1.5h",
      equipmentCriticality: "Critical" as any,
      productionImpact: "High" as any,
      trustScore: 99,
      confidenceScore: 98,
      reasoning: "Immediate emergency P1 incident. Thermal & pressure runaway risks catastrophic boiler rupture.",
      evidence: ["Sensor telemetry spike: 184.2 bar", "Pressure relief margin < 2%"],
      impactIfIgnored: "Severe explosive rupture hazard and immediate emergency plant shutdown."
    };

    await handleAddTaskFromInbox(p1Incident);
    addNotification("🚨 SIMULATED P1 INCIDENT DISPATCHED TO PLANT B!");
  };

  // Submit chat message
  const handleSendMessage = async (msgText: string) => {
    setIsChatting(true);
    const userMsg: ChatMessage = {
      id: `user-opt-${Date.now()}`,
      sender: "user",
      text: msgText,
      timestamp: new Date().toISOString()
    };
    setChatHistory(prev => [...prev, userMsg]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msgText })
      });

      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error("Failed to submit chat message:", err);
    } finally {
      setIsChatting(false);
    }
  };

  const handleClearChat = async () => {
    try {
      const res = await fetch("/api/chat/clear", { method: "POST" });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error("Failed to clear chat log:", err);
    }
  };

  const handleResetBacklog = async () => {
    setIsResetting(true);
    try {
      const res = await fetch("/api/tasks/reset", { method: "POST" });
      if (res.ok) {
        await fetchState();
        addNotification("🔄 Industrial datasets restored to initial seed state.");
      }
    } catch (err) {
      console.error("Failed to reset backlog:", err);
    } finally {
      setIsResetting(false);
    }
  };

  // Step 5 Unified Tasks Filters Logic
  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      if (selectedPriority !== "all" && t.priority !== selectedPriority) return false;
      if (selectedPlant !== "all" && t.plant !== selectedPlant) return false;
      if (selectedEngineer !== "all" && (t.assignedEngineer !== selectedEngineer && t.assignee !== selectedEngineer)) return false;
      if (selectedStatus !== "all" && t.status !== selectedStatus) return false;
      if (selectedSource !== "all" && t.source !== selectedSource) return false;

      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesTitle = t.title.toLowerCase().includes(query);
        const matchesDesc = t.description.toLowerCase().includes(query);
        const matchesId = (t.externalId || t.taskId || "").toLowerCase().includes(query);
        const matchesEq = (t.equipmentName || "").toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesId && !matchesEq) return false;
      }

      if (hideDuplicates && t.isDuplicate) return false;

      return true;
    });
  }, [tasks, searchQuery, selectedPriority, selectedPlant, selectedEngineer, selectedStatus, selectedSource, hideDuplicates]);

  // Navigation Items
  const sidebarItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "tasks", label: "Unified Tasks", icon: Layers },
    { id: "inbox", label: "AI Inbox", icon: Inbox },
    { id: "planner", label: "Daily Planner", icon: Calendar },
    { id: "graph", label: "Knowledge Graph", icon: Network },
    { id: "trust", label: "Trust Center ⭐", icon: Shield },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "manager", label: "Manager Dashboard", icon: Users },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  return (
    <div className={`min-h-screen ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-[#0b1329] text-slate-100"} font-sans antialiased flex flex-col md:flex-row relative transition-colors duration-300`}>
      
      {/* Sidebar Navigation */}
      <aside className={`bg-slate-900 border-r border-slate-800 flex flex-col transition-all duration-300 z-40 shrink-0 ${
        sidebarOpen ? "w-64" : "w-20"
      }`}>
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="p-2.5 bg-cyan-600 text-white rounded-xl shadow-lg shadow-cyan-600/30 shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="text-sm font-black tracking-tight text-white uppercase font-display">TaskPilot AI</h1>
                <span className="text-[10px] text-cyan-400 font-bold">Industrial Maintenance AI</span>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 cursor-pointer hidden md:block"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>

        {/* Sidebar Links */}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {sidebarItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 p-3 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
              >
                <IconComponent className="w-4.5 h-4.5 shrink-0" />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* User Session */}
        {sidebarOpen && (
          <div className="p-4 border-t border-slate-800 bg-slate-900/50 m-3 rounded-2xl">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Active Industrial Session</span>
            <span className="font-extrabold text-xs text-white block mt-1">Industrial Plant Command</span>
            <span className="text-[9px] text-cyan-400 font-semibold">Plants A, B, C Operational</span>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="bg-slate-900/90 border-b border-slate-800 py-3.5 px-6 sticky top-0 z-30 shadow-md backdrop-blur-xl flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3 flex-1 max-w-md">
            <div className="relative w-full flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 50 tasks, 100 equipment assets, alerts..."
                className="w-full bg-slate-800/80 focus:bg-slate-800 border border-slate-700 focus:border-cyan-500 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-slate-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden lg:flex items-center space-x-3 text-xs">
              <div className="bg-cyan-950 text-cyan-300 font-bold px-3 py-1.5 rounded-lg border border-cyan-800/50 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-cyan-400" /> Trust 95%
              </div>
              <div className="bg-emerald-950 text-emerald-300 font-bold px-3 py-1.5 rounded-lg border border-emerald-800/50 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" /> 100 Assets
              </div>
            </div>

            <button
              onClick={() => setChatOpen(!chatOpen)}
              title="AI Industrial Assistant"
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-xl cursor-pointer transition-all relative border border-slate-700"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
            </button>

            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-xl cursor-pointer transition-all border border-slate-700"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
            </button>

            <button
              onClick={handleResetBacklog}
              disabled={isResetting}
              className="hidden md:flex items-center space-x-1.5 bg-slate-800 hover:bg-rose-950/80 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-800 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
              <span>Reset Data</span>
            </button>
          </div>
        </header>

        {/* Live Notification Banner */}
        {notifications.length > 0 && (
          <div className="bg-cyan-950/90 border-b border-cyan-800/60 px-6 py-2 flex items-center justify-between text-xs text-cyan-200 font-semibold backdrop-blur-md">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
              {notifications[0]}
            </span>
            <button onClick={() => setNotifications(prev => prev.slice(1))} className="text-cyan-400 hover:text-cyan-200 font-bold ml-4 cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Workspace Views Container */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === "dashboard" && (
            <DashboardView
              tasks={tasks}
              equipment={equipment}
              engineers={engineers}
              machineAlerts={machineAlerts}
              onSelectTask={(id) => {
                setSelectedTaskId(id);
                setActiveTab("tasks");
              }}
              onNavigate={setActiveTab}
              onTriggerMockIncident={handleTriggerSimulatedIncident}
            />
          )}

          {/* Step 5: Unified Tasks View */}
          {activeTab === "tasks" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Ingest Hub & Filters (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Manual Extraction / Ingest Hub */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Zap className="w-4 h-4 text-cyan-400" />
                    Industrial Telemetry & Log Ingestion
                  </h3>

                  <form onSubmit={handleIngestSubmit} className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Input Channel Source</label>
                      <select
                        value={ingestSource}
                        onChange={(e) => setIngestSource(e.target.value as TaskSource)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none font-bold"
                      >
                        <option value="Operator Note">Operator Shift Note</option>
                        <option value="Inspection">EHS Inspection Report</option>
                        <option value="Email">Maintenance Email</option>
                        <option value="Sensor">Machine Telemetry Sensor</option>
                        <option value="Slack">Slack / Teams Alert</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Raw Maintenance Text</label>
                      <textarea
                        rows={3}
                        value={ingestText}
                        onChange={(e) => setIngestText(e.target.value)}
                        placeholder="Paste operator note, thermal reading log, or inspection finding..."
                        required
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isExtracting || !ingestText.trim()}
                      className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs py-3 px-4 rounded-xl cursor-pointer disabled:opacity-40 shadow-lg shadow-cyan-500/20"
                    >
                      {isExtracting ? "Extracting Work Order..." : "Ingest & Calibrate Priority"}
                    </button>
                  </form>
                </div>

                {/* Unified Tasks Filters (Step 5) */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-cyan-400" />
                    Unified Task Filters
                  </h3>

                  <div className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      {/* Priority Filter */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Priority</label>
                        <select
                          value={selectedPriority}
                          onChange={(e) => setSelectedPriority(e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-xs text-white focus:outline-none font-bold"
                        >
                          <option value="all">All Priorities</option>
                          <option value="critical">Critical Only</option>
                          <option value="high">High Only</option>
                          <option value="medium">Medium Only</option>
                          <option value="low">Low Only</option>
                        </select>
                      </div>

                      {/* Plant Filter */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Factory Plant</label>
                        <select
                          value={selectedPlant}
                          onChange={(e) => setSelectedPlant(e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-xs text-white focus:outline-none font-bold"
                        >
                          <option value="all">All Plants</option>
                          <option value="Plant A">Plant A (Detroit)</option>
                          <option value="Plant B">Plant B (Stuttgart)</option>
                          <option value="Plant C">Plant C (Yokohama)</option>
                        </select>
                      </div>

                      {/* Status Filter */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Status</label>
                        <select
                          value={selectedStatus}
                          onChange={(e) => setSelectedStatus(e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-xs text-white focus:outline-none font-bold"
                        >
                          <option value="all">All Statuses</option>
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>

                      {/* Engineer Filter */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Assigned Engineer</label>
                        <select
                          value={selectedEngineer}
                          onChange={(e) => setSelectedEngineer(e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-xs text-white focus:outline-none font-bold"
                        >
                          <option value="all">All Engineers</option>
                          {engineers.map(e => (
                            <option key={e.engineerId} value={e.name}>{e.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 pt-1">
                      <input
                        type="checkbox"
                        id="hide-dup-main"
                        checked={hideDuplicates}
                        onChange={(e) => setHideDuplicates(e.target.checked)}
                        className="rounded border-slate-700 text-cyan-500 focus:ring-cyan-500 w-4 h-4 bg-slate-800"
                      />
                      <label htmlFor="hide-dup-main" className="text-xs text-slate-300 font-bold select-none cursor-pointer">
                        Hide duplicate work orders
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Work Orders List (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-cyan-400" />
                    Prioritized Work Orders ({filteredTasks.length} items)
                  </span>
                </h3>

                <div className="space-y-4 max-h-[850px] overflow-y-auto pr-1">
                  {filteredTasks.length > 0 ? (
                    filteredTasks.map((task) => (
                      <TaskCard
                        key={task.id || task.taskId}
                        task={task}
                        onStatusChange={handleStatusChange}
                        onOverridePriority={handleOverridePriority}
                        onMergeTask={handleMergeTask}
                        allTasks={tasks}
                        onExplainClick={setExplainedTask}
                      />
                    ))
                  ) : (
                    <div className="text-center py-20 border border-dashed border-slate-800 rounded-3xl bg-slate-900/50 space-y-2">
                      <HelpCircle className="w-8 h-8 text-slate-500 mx-auto" />
                      <p className="text-xs text-slate-400">No active work orders match selection criteria.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: AI Inbox */}
          {activeTab === "inbox" && (
            <AIInboxView 
              emails={emails}
              operatorNotes={operatorNotes}
              inspectionReports={inspectionReports}
              onAddTaskFromInbox={handleAddTaskFromInbox}
              onIngestTextDirectly={handleInboxIngestDirectly}
            />
          )}

          {/* STEP 7: Daily Planner */}
          {activeTab === "planner" && (
            <DailyPlannerView tasks={tasks} />
          )}

          {/* STEP 8: Knowledge Graph */}
          {activeTab === "graph" && (
            <TaskKnowledgeGraph
              tasks={tasks}
              equipment={equipment}
              machineAlerts={machineAlerts}
              inspectionReports={inspectionReports}
              engineers={engineers}
              plants={plants}
              onSelectTask={(id) => {
                setSelectedTaskId(id);
                setActiveTab("tasks");
              }}
              selectedTaskId={selectedTaskId}
            />
          )}

          {/* STEP 9: Trust Center */}
          {activeTab === "trust" && (
            <TrustCenterView 
              tasks={tasks}
              onOverridePriority={handleOverridePriority}
            />
          )}

          {/* STEP 4: Analytics */}
          {activeTab === "analytics" && (
            <AnalyticsView 
              tasks={tasks}
              equipment={equipment}
              engineers={engineers}
              plants={plants}
              machineAlerts={machineAlerts}
              maintenanceLogs={maintenanceLogs}
            />
          )}

          {/* STEP 10: Manager Dashboard */}
          {activeTab === "manager" && (
            <ManagerDashboardView 
              tasks={tasks}
              equipment={equipment}
              engineers={engineers}
              plants={plants}
            />
          )}

          {/* Settings View */}
          {activeTab === "settings" && (
            <SettingsView />
          )}
        </main>
      </div>

      {/* Floating AI Chat Drawer */}
      {chatOpen && (
        <div className="fixed bottom-24 right-6 w-96 max-w-full bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col h-[550px] animate-slide-in">
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
              <div>
                <h4 className="text-xs font-black uppercase">Industrial Edge AI Assistant</h4>
                <p className="text-[9px] text-cyan-300 font-medium">Grounded in local JSON datasets</p>
              </div>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 bg-slate-950">
            <ChatAssistant
              chatHistory={chatHistory}
              onSendMessage={handleSendMessage}
              isLoading={isChatting}
              onClearHistory={handleClearChat}
            />
          </div>
        </div>
      )}

      {/* Floating Action Trigger Button */}
      <button
        onClick={() => setChatOpen(!chatOpen)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs py-3.5 px-5 rounded-full shadow-2xl shadow-cyan-500/30 z-50 flex items-center space-x-2 transition-all hover:scale-105 cursor-pointer"
      >
        <Sparkles className="w-4.5 h-4.5" />
        <span>Ask Edge AI Assistant</span>
      </button>

      {/* Slide-out Explainability Drawer */}
      {explainedTask && (
        <ExplainabilityDrawer
          task={explainedTask}
          onClose={() => setExplainedTask(null)}
          onOverridePriority={handleOverridePriority}
        />
      )}

    </div>
  );
}
