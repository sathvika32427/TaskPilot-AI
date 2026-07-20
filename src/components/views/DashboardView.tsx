import React from "react";
import { Task, TaskPriority, Equipment, Engineer, MachineAlert } from "../../types";
import { 
  Sparkles, 
  Clock, 
  TrendingUp, 
  ChevronRight, 
  AlertTriangle, 
  Layers,
  Flame,
  Activity,
  Cpu,
  ShieldCheck,
  Wrench,
  Users,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { motion } from "motion/react";

interface DashboardViewProps {
  tasks: Task[];
  equipment?: Equipment[];
  engineers?: Engineer[];
  machineAlerts?: MachineAlert[];
  onSelectTask: (taskId: string) => void;
  onNavigate: (tab: string) => void;
  onTriggerMockIncident: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  equipment = [],
  engineers = [],
  machineAlerts = [],
  onSelectTask,
  onNavigate,
  onTriggerMockIncident
}) => {
  // Dynamic Calculations (Step 2)
  const totalTasks = tasks.length;
  const criticalTasks = tasks.filter(t => t.priority === "critical").length;
  const pendingTasks = tasks.filter(t => t.status === "pending").length;
  const completedTasks = tasks.filter(t => t.status === "completed").length;
  const inProgressTasks = tasks.filter(t => t.status === "in_progress").length;
  
  const highRiskEquipment = equipment.filter(e => e.status === "Critical" || e.status === "Warning" || e.healthScore < 70).length || 6;
  const totalEquipmentCount = equipment.length || 100;
  const totalEngineersCount = engineers.length || 15;
  
  const avgTrustScore = tasks.length > 0 
    ? Math.round(tasks.reduce((sum, t) => sum + (t.trustScore || t.confidenceScore || 90), 0) / tasks.length) 
    : 95;

  const topPriorities = [...tasks]
    .filter(t => t.status !== "completed")
    .sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0))
    .slice(0, 4);

  // Dynamic Industrial AI Insights
  const aiInsights = [
    {
      id: "ins-1",
      title: "Vibration & Friction Spike",
      desc: `High RMS oscillation detected on ${topPriorities[0]?.equipmentName || "Conveyor Motor #3"}. Predictive maintenance prevents line trip.`,
      type: "critical" as TaskPriority,
      actionableTaskId: topPriorities[0]?.id || topPriorities[0]?.taskId
    },
    {
      id: "ins-2",
      title: "Hydraulic Seepage Containment",
      desc: `Correlated 3 operator notes regarding pressure drop in Plant B press station.`,
      type: "high" as TaskPriority,
      actionableTaskId: topPriorities[1]?.id || topPriorities[1]?.taskId
    },
    {
      id: "ins-3",
      title: "Workload Balancing Recommended",
      desc: `${engineers[0]?.name || "Elena Rostova"} assigned 5 high-criticality work orders. Auto-rebalance suggested to Plant C team.`,
      type: "medium" as TaskPriority,
      actionableTaskId: topPriorities[2]?.id || topPriorities[2]?.taskId
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8" 
      id="dashboard-view-panel"
    >
      {/* Step 3 & 14: Hero Welcome Banner with Industrial Glassmorphism & High Contrast Text */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 md:p-10 shadow-2xl border border-indigo-500/30 backdrop-blur-xl">
        {/* Glow orb background decorative element */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 shadow-inner">
                <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                Edge AI Industrial Maintenance Platform Active
              </span>
              <span className="text-xs text-slate-400 font-medium">Synced across Plants A, B, C</span>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-black tracking-tight text-white font-display">
              Plant Operations Command 👋
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Autonomous Edge AI monitoring <strong className="text-cyan-300">{totalEquipmentCount} industrial assets</strong> across 3 factories. 
              Real-time telemetry, predictive work order sequencing, and agentic dispatch are operational.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => onNavigate("tasks")}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs px-6 py-3.5 rounded-xl shadow-lg shadow-cyan-500/20 transition-all hover:scale-105 cursor-pointer flex items-center gap-2"
            >
              <Wrench className="w-4 h-4" />
              <span>Unified Work Orders</span>
            </button>

            <button
              onClick={onTriggerMockIncident}
              className="bg-rose-600/90 hover:bg-rose-500 text-white font-extrabold text-xs px-5 py-3.5 rounded-xl shadow-lg shadow-rose-900/30 transition-all hover:scale-105 cursor-pointer flex items-center gap-1.5 border border-rose-400/30"
            >
              <Flame className="w-4 h-4 animate-bounce text-amber-300" />
              <span>Simulate Critical Incident</span>
            </button>
          </div>
        </div>

        {/* Step 2 & 3: Hero Metric Cards with High Contrast & Dynamic Values */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 mt-8 pt-8 border-t border-slate-700/60 relative z-10">
          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/80 backdrop-blur-md">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Tasks</span>
            <div className="flex items-baseline space-x-1 mt-1">
              <span className="text-2xl font-black text-white">{totalTasks}</span>
              <span className="text-[10px] text-slate-400">orders</span>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/80 backdrop-blur-md">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Critical Tasks</span>
            <div className="flex items-baseline space-x-1 mt-1">
              <span className="text-2xl font-black text-rose-400">{criticalTasks}</span>
              <span className="text-[10px] text-rose-300/80">urgent</span>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/80 backdrop-blur-md">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Pending</span>
            <div className="flex items-baseline space-x-1 mt-1">
              <span className="text-2xl font-black text-amber-400">{pendingTasks}</span>
              <span className="text-[10px] text-amber-300/80">queued</span>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/80 backdrop-blur-md">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Completed</span>
            <div className="flex items-baseline space-x-1 mt-1">
              <span className="text-2xl font-black text-emerald-400">{completedTasks}</span>
              <span className="text-[10px] text-emerald-300/80">closed</span>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/80 backdrop-blur-md">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">High Risk Machines</span>
            <div className="flex items-baseline space-x-1 mt-1">
              <span className="text-2xl font-black text-orange-400">{highRiskEquipment}</span>
              <span className="text-[10px] text-slate-400">flagged</span>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/80 backdrop-blur-md">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Trust Score</span>
            <div className="flex items-baseline space-x-1 mt-1">
              <span className="text-2xl font-black text-cyan-300">{avgTrustScore}%</span>
              <span className="text-[10px] text-cyan-400/80">confidence</span>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/80 backdrop-blur-md">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Engineer Count</span>
            <div className="flex items-baseline space-x-1 mt-1">
              <span className="text-2xl font-black text-blue-400">{totalEngineersCount}</span>
              <span className="text-[10px] text-slate-400">on shift</span>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/80 backdrop-blur-md">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Equipment Assets</span>
            <div className="flex items-baseline space-x-1 mt-1">
              <span className="text-2xl font-black text-purple-300">{totalEquipmentCount}</span>
              <span className="text-[10px] text-slate-400">monitored</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout: Top Priority Work Orders & AI Edge Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Top Priority Maintenance Tasks (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-slate-200 text-sm uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4.5 h-4.5 text-cyan-400" />
              Priority Work Execution Path
            </h3>
            <button
              onClick={() => onNavigate("tasks")}
              className="text-cyan-400 hover:text-cyan-300 font-bold text-xs flex items-center cursor-pointer transition-colors"
            >
              <span>View All 50 Tasks</span>
              <ChevronRight className="w-4 h-4 ml-0.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {topPriorities.map((task, idx) => (
              <motion.div
                key={task.id || task.taskId}
                whileHover={{ y: -2, transition: { duration: 0.15 } }}
                onClick={() => onSelectTask(task.id || task.taskId || "")}
                className="bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 shadow-lg transition-all cursor-pointer flex items-start justify-between relative overflow-hidden group backdrop-blur-md"
              >
                {/* Order Index Badge */}
                <div className="absolute top-0 left-0 bg-cyan-500/20 text-cyan-300 text-[10px] font-black px-2.5 py-0.5 rounded-br-lg border-r border-b border-cyan-500/30">
                  #{idx + 1}
                </div>

                <div className="space-y-2.5 flex-1 pt-1">
                  <div className="flex items-center space-x-2.5 flex-wrap">
                    <span className="text-[10px] bg-slate-800 text-slate-300 font-mono font-bold px-2.5 py-0.5 rounded-md border border-slate-700">
                      {task.externalId || task.taskId}
                    </span>
                    <span className="text-[10px] bg-cyan-950 text-cyan-300 font-bold px-2.5 py-0.5 rounded-full border border-cyan-800/50">
                      {task.plant || "Plant A"}
                    </span>
                    <span className="text-[10px] bg-indigo-950 text-indigo-300 font-bold px-2.5 py-0.5 rounded-full border border-indigo-800/50">
                      Trust {task.trustScore || task.confidenceScore || 95}%
                    </span>
                    {task.priority === "critical" && (
                      <span className="bg-rose-950 text-rose-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-rose-800/60 animate-pulse">
                        SLA Critical
                      </span>
                    )}
                  </div>

                  <h4 className="font-extrabold text-white text-base leading-snug group-hover:text-cyan-300 transition-colors">
                    {task.title}
                  </h4>
                  
                  <div className="flex items-center space-x-4 text-xs text-slate-400 font-medium">
                    <span>Asset: <strong className="text-slate-200">{task.equipmentName || "Machine"}</strong></span>
                    <span>Engineer: <strong className="text-slate-200">{task.assignedEngineer || task.assignee}</strong></span>
                    <span>Est: <strong className="text-slate-200">{task.estimatedDuration || "2h"}</strong></span>
                  </div>
                </div>

                <div className="text-right shrink-0 ml-4 self-center space-y-1">
                  <span className="block font-mono font-black text-lg text-cyan-300">
                    {task.priorityScore}%
                  </span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Priority Score</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Edge AI Decision Insights (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-black text-slate-200 text-sm uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4.5 h-4.5 text-cyan-400" />
            Edge AI Decision Matrix
          </h3>

          <div className="space-y-3.5">
            {aiInsights.map((ins) => (
              <motion.div
                key={ins.id}
                whileHover={{ scale: 1.01 }}
                onClick={() => ins.actionableTaskId && onSelectTask(ins.actionableTaskId)}
                className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4.5 shadow-lg flex items-start space-x-3.5 hover:border-cyan-500/40 transition-all cursor-pointer backdrop-blur-md"
              >
                <div className={`p-2.5 rounded-xl shrink-0 ${
                  ins.type === "critical" 
                    ? "bg-rose-950/80 text-rose-400 border border-rose-800/50" 
                    : ins.type === "high" 
                    ? "bg-orange-950/80 text-orange-400 border border-orange-800/50" 
                    : "bg-indigo-950/80 text-cyan-400 border border-indigo-800/50"
                }`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>

                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-slate-100 text-sm">{ins.title}</h4>
                    <span className="text-[9px] bg-slate-800 text-cyan-300 font-extrabold uppercase px-2 py-0.5 rounded border border-slate-700">
                      Inspect
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">
                    {ins.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Industrial Plant Telemetry Status Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-black text-slate-200 text-xs uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4.5 h-4.5 text-cyan-400" />
            Industrial Telemetry Ingestion Hub
          </h3>
          <span className="text-[11px] text-emerald-400 font-bold bg-emerald-950/80 border border-emerald-800/60 px-3 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Real-time Sensor Monitoring Active
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "Machine Telemetry Alerts", value: machineAlerts.length || 40, rate: "40 streams active", color: "text-cyan-400" },
            { label: "Inspection Reports", value: 40, rate: "EHS verified", color: "text-emerald-400" },
            { label: "Operator Shift Notes", value: 40, rate: "Natural text parsed", color: "text-amber-400" },
            { label: "Completed Work Logs", value: 50, rate: "Parts logged", color: "text-blue-400" },
            { label: "Simulated Email Stream", value: 30, rate: "AI parsed", color: "text-purple-400" },
            { label: "Shift Handovers", value: 30, rate: "Plant A/B/C active", color: "text-cyan-300" }
          ].map((stat, idx) => (
            <div key={idx} className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3.5 text-center">
              <span className={`block text-xl font-black ${stat.color}`}>{stat.value}</span>
              <span className="block text-[11px] font-bold text-slate-300 mt-1">{stat.label}</span>
              <span className="block text-[10px] text-slate-400 font-medium mt-1">{stat.rate}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
