import React from "react";
import { Task, Equipment, Engineer, Plant } from "../../types";
import { Users, AlertCircle, TrendingUp, Sparkles, Activity, Building2, CheckCircle2, Clock, ShieldAlert, Cpu, Wrench } from "lucide-react";
import { motion } from "motion/react";

interface ManagerDashboardViewProps {
  tasks?: Task[];
  equipment?: Equipment[];
  engineers?: Engineer[];
  plants?: Plant[];
}

export const ManagerDashboardView: React.FC<ManagerDashboardViewProps> = ({
  tasks = [],
  equipment = [],
  engineers = [],
  plants = []
}) => {
  // Step 10 KPIs
  const totalEngineers = engineers.length || 15;
  const pendingTasks = tasks.filter(t => t.status === "pending").length;
  const inProgressTasks = tasks.filter(t => t.status === "in_progress").length;
  const completedTasks = tasks.filter(t => t.status === "completed").length;
  const delayedTasks = tasks.filter(t => t.status !== "completed" && t.deadline && new Date(t.deadline).getTime() < Date.now()).length;

  const totalEquipment = equipment.length || 100;
  const avgMachineHealth = equipment.length > 0 
    ? Math.round(equipment.reduce((sum, e) => sum + e.healthScore, 0) / equipment.length) 
    : 85;

  const completionPct = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 18;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6" 
      id="manager-dashboard-view"
    >
      {/* Top Banner Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-cyan-500/20 text-cyan-300 text-xs font-bold px-3 py-1 rounded-full border border-cyan-500/30">
              👔 Executive Maintenance Command
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-white mt-2 font-display">Industrial Operations & KPI Dashboard</h2>
          <p className="text-xs text-slate-400 mt-1">Cross-plant workforce productivity, asset health, and work order completion metrics.</p>
        </div>

        <div className="flex space-x-3 shrink-0">
          <div className="bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-700 text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Completion Rate</span>
            <span className="text-xl font-black text-emerald-400">{completionPct}%</span>
          </div>
        </div>
      </div>

      {/* STEP 10: 7 Key Industrial KPIs Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Engineers</span>
          <div className="flex items-baseline space-x-1 mt-1">
            <span className="text-2xl font-black text-blue-400">{totalEngineers}</span>
            <span className="text-[10px] text-slate-400">on shift</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Pending Tasks</span>
          <div className="flex items-baseline space-x-1 mt-1">
            <span className="text-2xl font-black text-amber-400">{pendingTasks}</span>
            <span className="text-[10px] text-slate-400">queued</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Delayed Tasks</span>
          <div className="flex items-baseline space-x-1 mt-1">
            <span className="text-2xl font-black text-rose-400">{delayedTasks}</span>
            <span className="text-[10px] text-rose-300">past SLA</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Avg Machine Health</span>
          <div className="flex items-baseline space-x-1 mt-1">
            <span className="text-2xl font-black text-emerald-400">{avgMachineHealth}%</span>
            <span className="text-[10px] text-slate-400">score</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Plant A Health</span>
          <div className="flex items-baseline space-x-1 mt-1">
            <span className="text-2xl font-black text-cyan-300">{plants[0]?.healthScore || 88}%</span>
            <span className="text-[10px] text-slate-400">Detroit</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Plant B Health</span>
          <div className="flex items-baseline space-x-1 mt-1">
            <span className="text-2xl font-black text-indigo-300">{plants[1]?.healthScore || 82}%</span>
            <span className="text-[10px] text-slate-400">Stuttgart</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Plant C Health</span>
          <div className="flex items-baseline space-x-1 mt-1">
            <span className="text-2xl font-black text-purple-300">{plants[2]?.healthScore || 91}%</span>
            <span className="text-[10px] text-slate-400">Yokohama</span>
          </div>
        </div>
      </div>

      {/* Grid: Engineer Productivity Matrix & Executive AI Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Engineer Productivity Roster (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4.5 h-4.5 text-cyan-400" />
              Engineer Productivity & Workload Roster
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">15 Engineers</span>
          </div>

          <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
            {engineers.map((eng, idx) => (
              <div key={eng.engineerId || idx} className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-white text-sm">{eng.name}</span>
                    <span className="text-[10px] bg-slate-900 text-cyan-300 font-mono px-2 py-0.5 rounded border border-slate-700">
                      {eng.plant}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{eng.specialization}</p>
                </div>

                <div className="flex items-center space-x-4 shrink-0">
                  <div className="text-right">
                    <span className="block text-xs font-bold text-slate-300">{eng.assignedTasksCount} active tasks</span>
                    <span className="block text-[10px] text-emerald-400 font-bold">{eng.productivityScore}% Productivity</span>
                  </div>
                  <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                    eng.status === "Active" ? "bg-emerald-950 text-emerald-300 border border-emerald-800" : "bg-purple-950 text-purple-300 border border-purple-800"
                  }`}>
                    {eng.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Manager AI Recommendations (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-cyan-400" />
              Manager AI Dispatch Recommendations
            </h3>
          </div>

          <div className="space-y-3.5">
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-cyan-300">Workload Rebalancing</span>
                <span className="text-[9px] bg-cyan-950 text-cyan-300 font-bold px-2 py-0.5 rounded">Plant A</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Marcus Vance and Elena Rostova are assigned 9 out of 18 Plant A tasks. Re-assigning 2 CNC Spindle maintenance tasks to Chen Wei reduces shift fatigue by 24%.
              </p>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-emerald-300">Preventive Maintenance SLA</span>
                <span className="text-[9px] bg-emerald-950 text-emerald-300 font-bold px-2 py-0.5 rounded">Plant C</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Plant C health score leads at 91%. All high-pressure hydraulic tests completed 4 hours ahead of monthly EHS compliance deadline.
              </p>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-rose-300">Critical Outage Warning</span>
                <span className="text-[9px] bg-rose-950 text-rose-300 font-bold px-2 py-0.5 rounded">Plant B</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Hydraulic Press Unit 7 in Plant B flagged with 3 consecutive pressure drop alerts. Instant technician dispatch advised before evening shift.
              </p>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
};
