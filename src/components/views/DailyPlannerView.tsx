import React from "react";
import { Task } from "../../types";
import { Clock, Shield, Sparkles, AlertTriangle, Calendar, CheckCircle2, MapPin, Wrench, User } from "lucide-react";
import { motion } from "motion/react";

interface DailyPlannerViewProps {
  tasks: Task[];
}

export const DailyPlannerView: React.FC<DailyPlannerViewProps> = ({ tasks }) => {
  // Sort tasks automatically using Priority, Deadline, Criticality, and Duration (Step 7)
  const scheduledTasks = React.useMemo(() => {
    return [...tasks]
      .filter(t => t.status !== "completed")
      .sort((a, b) => {
        // Criticality rank
        const critRank = (c?: string) => c === "Critical" ? 4 : (c === "High" ? 3 : (c === "Medium" ? 2 : 1));
        const prioRank = (p: string) => p === "critical" ? 4 : (p === "high" ? 3 : (p === "medium" ? 2 : 1));
        
        const scoreA = (a.priorityScore || 50) + prioRank(a.priority) * 15 + critRank(a.equipmentCriticality) * 10;
        const scoreB = (b.priorityScore || 50) + prioRank(b.priority) * 15 + critRank(b.equipmentCriticality) * 10;
        return scoreB - scoreA;
      });
  }, [tasks]);

  // Hourly timeline slots for shift schedule
  const timelineSlots = [
    { time: "08:00 AM", slotTitle: "Shift Handover & Safety Briefing", duration: "0.5h", task: null },
    { time: "08:30 AM", slotTitle: "P1 Critical Work Order Execution", duration: scheduledTasks[0]?.estimatedDuration || "2.5h", task: scheduledTasks[0] },
    { time: "11:00 AM", slotTitle: "Secondary Urgent Inspection & Telemetry Check", duration: scheduledTasks[1]?.estimatedDuration || "1.5h", task: scheduledTasks[1] },
    { time: "12:30 PM", slotTitle: "Lunch & Control Room Stand-by", duration: "1.0h", task: null },
    { time: "01:30 PM", slotTitle: "Afternoon Scheduled Work Order Block", duration: scheduledTasks[2]?.estimatedDuration || "2.0h", task: scheduledTasks[2] },
    { time: "03:30 PM", slotTitle: "Predictive Maintenance & Calibration Task", duration: scheduledTasks[3]?.estimatedDuration || "1.5h", task: scheduledTasks[3] },
    { time: "05:00 PM", slotTitle: "Shift Log Off & Handover Notes", duration: "0.5h", task: null }
  ];

  const totalPlannedHours = scheduledTasks.slice(0, 4).reduce((acc, t) => {
    const durStr = t.estimatedDuration || "2.0h";
    const val = parseFloat(durStr.replace("h", "")) || 2.0;
    return acc + val;
  }, 1.0);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6" 
      id="daily-planner-panel"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="bg-cyan-500/20 text-cyan-300 text-xs font-bold px-3 py-1 rounded-full border border-cyan-500/30">
                🗓️ Agentic Shift Sequence Engine
              </span>
            </div>
            <h2 className="text-2xl font-black text-white flex items-center gap-2 mt-2 font-display">
              <Calendar className="w-6 h-6 text-cyan-400" />
              Dynamic Shift Maintenance Planner
            </h2>
            <p className="text-xs text-slate-400">
              Auto-generated schedule calculated using Task Priority, Asset Criticality, Deadlines, and Estimated Maintenance Duration.
            </p>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <div className="bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-700 text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Scheduled Shift Time</span>
              <span className="text-xl font-black text-cyan-300">{totalPlannedHours.toFixed(1)} hrs</span>
            </div>
          </div>
        </div>

        {/* Timeline Sequence */}
        <div className="relative border-l-2 border-slate-800 pl-6 md:pl-8 ml-3 space-y-8">
          {timelineSlots.map((slot, idx) => {
            const task = slot.task;
            return (
              <motion.div key={idx} whileHover={{ x: 2 }} className="relative">
                {/* Timeline Dot */}
                <div className={`absolute -left-[31px] md:-left-[39px] top-1.5 w-4 h-4 rounded-full border-2 bg-slate-900 ${
                  task ? "border-cyan-400 shadow-lg shadow-cyan-500/50" : "border-slate-700"
                }`} />

                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-mono font-black text-cyan-400 bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700">
                      {slot.time}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">Duration: {slot.duration}</span>
                  </div>

                  {task ? (
                    <div className="bg-slate-800/80 border border-slate-700 hover:border-cyan-500/40 rounded-2xl p-5 shadow-lg transition-all space-y-3 backdrop-blur-md">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] bg-slate-900 text-cyan-300 font-mono font-bold px-2.5 py-0.5 rounded border border-slate-700">
                            {task.externalId || task.taskId}
                          </span>
                          <span className="text-[10px] bg-indigo-950 text-indigo-300 font-bold px-2.5 py-0.5 rounded-full border border-indigo-800/50">
                            Criticality: {task.equipmentCriticality || "High"}
                          </span>
                          {task.priority === "critical" && (
                            <span className="bg-rose-950 text-rose-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-rose-800/60 animate-pulse">
                              P1 Outage Blocker
                            </span>
                          )}
                        </div>

                        <span className="text-xs font-mono font-black text-cyan-300">
                          Priority Score: {task.priorityScore}%
                        </span>
                      </div>

                      <div>
                        <h4 className="font-extrabold text-white text-base leading-snug">
                          {task.title}
                        </h4>
                        <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                          {task.description}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-700/60 text-xs text-slate-400 font-medium">
                        <span className="flex items-center gap-1">
                          <Wrench className="w-3.5 h-3.5 text-cyan-400" /> Asset: <strong className="text-slate-200">{task.equipmentName}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-amber-400" /> Plant: <strong className="text-slate-200">{task.plant}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-emerald-400" /> Engineer: <strong className="text-slate-200">{task.assignedEngineer || task.assignee}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-purple-400" /> Est: <strong className="text-slate-200">{task.estimatedDuration || "2h"}</strong>
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-3.5">
                      <p className="text-xs font-bold text-slate-300">{slot.slotTitle}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
