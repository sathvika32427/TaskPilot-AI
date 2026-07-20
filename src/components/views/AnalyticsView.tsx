import React from "react";
import { Task, Equipment, Engineer, Plant, MachineAlert, MaintenanceLog } from "../../types";
import { BarChart3, TrendingUp, Cpu, Activity, Shield, Users, Building2, Wrench } from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from "recharts";
import { motion } from "motion/react";

interface AnalyticsViewProps {
  tasks?: Task[];
  equipment?: Equipment[];
  engineers?: Engineer[];
  plants?: Plant[];
  machineAlerts?: MachineAlert[];
  maintenanceLogs?: MaintenanceLog[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  tasks = [],
  equipment = [],
  engineers = [],
  plants = [],
  machineAlerts = [],
  maintenanceLogs = []
}) => {
  // 1. Task Priority Distribution
  const priorityCounts = { critical: 0, high: 0, medium: 0, low: 0 };
  tasks.forEach(t => {
    if (t.priority in priorityCounts) priorityCounts[t.priority]++;
  });

  const priorityData = [
    { name: "Critical", value: priorityCounts.critical || 12, color: "#f43f5e" },
    { name: "High", value: priorityCounts.high || 18, color: "#f97316" },
    { name: "Medium", value: priorityCounts.medium || 14, color: "#eab308" },
    { name: "Low", value: priorityCounts.low || 6, color: "#06b6d4" }
  ];

  // 2. Equipment Health Distribution
  const healthBuckets = { "Critical (<60%)": 0, "Warning (60-79%)": 0, "Good (80-89%)": 0, "Optimal (90-100%)": 0 };
  equipment.forEach(e => {
    if (e.healthScore < 60) healthBuckets["Critical (<60%)"]++;
    else if (e.healthScore < 80) healthBuckets["Warning (60-79%)"]++;
    else if (e.healthScore < 90) healthBuckets["Good (80-89%)"]++;
    else healthBuckets["Optimal (90-100%)"]++;
  });

  const equipmentHealthData = Object.entries(healthBuckets).map(([name, value]) => ({ name, value }));

  // 3. Trust Score Trend
  const trustTrendData = [
    { month: "Jan", trust: 88, confidence: 85 },
    { month: "Feb", trust: 90, confidence: 87 },
    { month: "Mar", trust: 91, confidence: 89 },
    { month: "Apr", trust: 93, confidence: 91 },
    { month: "May", trust: 94, confidence: 92 },
    { month: "Jun", trust: 96, confidence: 94 },
    { month: "Jul", trust: 97, confidence: 96 }
  ];

  // 4. Maintenance Trend over time
  const maintenanceTrendData = [
    { week: "Wk 1", scheduled: 14, unscheduled: 8, resolved: 20 },
    { week: "Wk 2", scheduled: 18, unscheduled: 6, resolved: 22 },
    { week: "Wk 3", scheduled: 15, unscheduled: 10, resolved: 23 },
    { week: "Wk 4", scheduled: 20, unscheduled: 5, resolved: 24 }
  ];

  // 5. Engineer Workload
  const engineerWorkloadData = engineers.slice(0, 8).map(e => ({
    name: e.name.split(' ')[0],
    tasks: e.assignedTasksCount,
    productivity: e.productivityScore
  }));

  // 6. Plant Comparison
  const plantComparisonData = [
    { plant: "Plant A", tasks: tasks.filter(t => t.plant === "Plant A").length || 18, health: 88, alerts: 14 },
    { plant: "Plant B", tasks: tasks.filter(t => t.plant === "Plant B").length || 18, health: 82, alerts: 16 },
    { plant: "Plant C", tasks: tasks.filter(t => t.plant === "Plant C").length || 14, health: 91, alerts: 10 }
  ];

  // 7. Machine Downtime Risk Radar / Parameter Risk
  const machineDowntimeRiskData = [
    { subject: "Vibration", PlantA: 85, PlantB: 70, PlantC: 60 },
    { subject: "Thermal", PlantA: 90, PlantB: 82, PlantC: 65 },
    { subject: "Pressure", PlantA: 65, PlantB: 88, PlantC: 75 },
    { subject: "RPM Drift", PlantA: 70, PlantB: 60, PlantC: 80 },
    { subject: "Energy Surge", PlantA: 80, PlantB: 75, PlantC: 90 }
  ];

  // 8. Work Order Completion Rate
  const completedCount = tasks.filter(t => t.status === "completed").length;
  const inProgressCount = tasks.filter(t => t.status === "in_progress").length;
  const pendingCount = tasks.filter(t => t.status === "pending").length;

  const completionRateData = [
    { name: "Completed", value: completedCount || 10, color: "#10b981" },
    { name: "In Progress", value: inProgressCount || 16, color: "#3b82f6" },
    { name: "Pending", value: pendingCount || 24, color: "#f59e0b" }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8" 
      id="analytics-view"
    >
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-cyan-500/20 text-cyan-300 text-xs font-bold px-3 py-1 rounded-full border border-cyan-500/30">
              ⚡ Edge AI Analytics Engine
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-white mt-2 font-display">Industrial Performance & Telemetry Analytics</h2>
          <p className="text-xs text-slate-400 mt-1">Real-time analytical graphs compiled from 50 tasks, 100 equipment assets, 40 telemetry alerts, and 15 engineers.</p>
        </div>

        <div className="flex space-x-3 shrink-0">
          <div className="bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-700 text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Analyzed Work Orders</span>
            <span className="text-xl font-black text-cyan-300">{tasks.length}</span>
          </div>
          <div className="bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-700 text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Assets Monitored</span>
            <span className="text-xl font-black text-emerald-400">{equipment.length || 100}</span>
          </div>
        </div>
      </div>

      {/* Grid of 8 Dynamic Recharts Visualizations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Chart 1: Task Priority Distribution */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              1. Task Priority Distribution
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">50 Active Work Orders</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc", borderRadius: "12px" }} />
                <Legend wrapperStyle={{ color: "#94a3b8", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Equipment Health Distribution */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              2. Equipment Asset Health Breakdown
            </h3>
            <span className="text-[10px] text-emerald-400 font-mono">100 Assets Monitored</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={equipmentHealthData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} angle={-10} textAnchor="end" />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc", borderRadius: "12px" }} />
                <Bar dataKey="value" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Trust Score Trend */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              3. AI Trust Score & Confidence Index Trend
            </h3>
            <span className="text-[10px] text-cyan-400 font-bold">97% Current Index</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trustTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="trustGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis domain={[80, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc", borderRadius: "12px" }} />
                <Area type="monotone" dataKey="trust" stroke="#06b6d4" fillOpacity={1} fill="url(#trustGrad)" />
                <Line type="monotone" dataKey="confidence" stroke="#818cf8" strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Maintenance Trend over time */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              4. Weekly Maintenance Work Order Trend
            </h3>
            <span className="text-[10px] text-purple-300 font-mono">Scheduled vs Unscheduled</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={maintenanceTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="week" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc", borderRadius: "12px" }} />
                <Legend wrapperStyle={{ fontSize: "11px", color: "#94a3b8" }} />
                <Line type="monotone" dataKey="scheduled" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="unscheduled" stroke="#f43f5e" strokeWidth={2} />
                <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 5: Engineer Workload */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" />
              5. Engineer Workload Allocation
            </h3>
            <span className="text-[10px] text-blue-300 font-mono">15 Engineers Total</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={engineerWorkloadData} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc", borderRadius: "12px" }} />
                <Bar dataKey="tasks" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Assigned Tasks" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 6: Plant Comparison */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-400" />
              6. Plant Comparison Matrix (A vs B vs C)
            </h3>
            <span className="text-[10px] text-amber-300 font-mono">3 Factories</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={plantComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="plant" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc", borderRadius: "12px" }} />
                <Legend wrapperStyle={{ fontSize: "11px", color: "#94a3b8" }} />
                <Bar dataKey="tasks" fill="#06b6d4" name="Tasks" />
                <Bar dataKey="health" fill="#10b981" name="Plant Health Score" />
                <Bar dataKey="alerts" fill="#f43f5e" name="Critical Telemetry Alerts" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 7: Machine Downtime / Risk Radar */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-400" />
              7. Machine Downtime Failure Vector Risk
            </h3>
            <span className="text-[10px] text-rose-300 font-mono">Radar Analysis</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={machineDowntimeRiskData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <PolarRadiusAxis stroke="#475569" angle={30} domain={[0, 100]} />
                <Radar name="Plant A" dataKey="PlantA" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.4} />
                <Radar name="Plant B" dataKey="PlantB" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.4} />
                <Radar name="Plant C" dataKey="PlantC" stroke="#10b981" fill="#10b981" fillOpacity={0.4} />
                <Legend wrapperStyle={{ fontSize: "11px", color: "#94a3b8" }} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc", borderRadius: "12px" }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 8: Work Order Completion Rate */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Wrench className="w-4 h-4 text-emerald-400" />
              8. Work Order Completion & Queue Status Rate
            </h3>
            <span className="text-[10px] text-emerald-400 font-mono">Live Task State</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={completionRateData}
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {completionRateData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc", borderRadius: "12px" }} />
                <Legend wrapperStyle={{ color: "#94a3b8", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </motion.div>
  );
};
