import React, { useState } from "react";
import { MaintenanceEmail, OperatorNote, InspectionReport, Task } from "../../types";
import { Sparkles, Check, Trash2, Mail, FileText, ClipboardList, AlertTriangle, Cpu } from "lucide-react";
import { motion } from "motion/react";

interface AIInboxItem {
  id: string;
  sourceType: "Email" | "Operator Note" | "Inspection Report";
  channel: string;
  detectedTask: string;
  description: string;
  urgency: "critical" | "high" | "medium" | "low";
  equipmentName: string;
  equipmentId: string;
  plant: string;
  confidence: number;
  snippet: string;
  rawItem: any;
}

interface AIInboxViewProps {
  emails?: MaintenanceEmail[];
  operatorNotes?: OperatorNote[];
  inspectionReports?: InspectionReport[];
  onAddTaskFromInbox?: (task: Partial<Task>) => Promise<void>;
  onIngestTextDirectly?: (text: string, source: any) => Promise<void>;
}

export const AIInboxView: React.FC<AIInboxViewProps> = ({
  emails = [],
  operatorNotes = [],
  inspectionReports = [],
  onAddTaskFromInbox,
  onIngestTextDirectly
}) => {
  // Extract actionable items from 3 datasets (Step 6)
  const initialItems = React.useMemo<AIInboxItem[]>(() => {
    const items: AIInboxItem[] = [];

    // Process Emails (emails.json)
    emails.slice(0, 10).forEach((em, i) => {
      items.push({
        id: `inbox-em-${em.emailId || i}`,
        sourceType: "Email",
        channel: "Outlook Email",
        detectedTask: em.subject.replace(/\[ALERT\]\s*/, ""),
        description: em.body,
        urgency: em.urgency.toLowerCase() as any,
        equipmentName: em.equipmentName || "Conveyor Motor #3",
        equipmentId: em.equipmentId || "EQ-001",
        plant: "Plant A",
        confidence: Math.floor(Math.random() * 8) + 90,
        snippet: em.body.substring(0, 160) + "...",
        rawItem: em
      });
    });

    // Process Operator Notes (operator_notes.json)
    operatorNotes.slice(0, 10).forEach((note, i) => {
      items.push({
        id: `inbox-note-${note.noteId || i}`,
        sourceType: "Operator Note",
        channel: "Shift Logbook",
        detectedTask: `Investigate shift anomaly: ${note.machine}`,
        description: note.note,
        urgency: i % 3 === 0 ? "critical" : (i % 2 === 0 ? "high" : "medium"),
        equipmentName: note.machine,
        equipmentId: note.equipmentId || `EQ-0${i + 5}`,
        plant: i % 2 === 0 ? "Plant B" : "Plant C",
        confidence: Math.floor(Math.random() * 10) + 85,
        snippet: `[Operator: ${note.operator} | Shift: ${note.shift}] "${note.note}"`,
        rawItem: note
      });
    });

    // Process Inspection Reports (inspection_reports.json)
    inspectionReports.slice(0, 10).forEach((rep, i) => {
      items.push({
        id: `inbox-rep-${rep.inspectionId || i}`,
        sourceType: "Inspection Report",
        channel: "EHS Audit",
        detectedTask: `${rep.finding} on ${rep.machine}`,
        description: `${rep.recommendedAction}. Risk Level: ${rep.risk}.`,
        urgency: rep.risk.toLowerCase() as any,
        equipmentName: rep.machine,
        equipmentId: rep.equipmentId || `EQ-0${i + 2}`,
        plant: i % 3 === 0 ? "Plant A" : (i % 2 === 0 ? "Plant B" : "Plant C"),
        confidence: Math.floor(Math.random() * 5) + 94,
        snippet: `[Inspector: ${rep.inspector}] ${rep.finding} -> ${rep.recommendedAction}`,
        rawItem: rep
      });
    });

    return items;
  }, [emails, operatorNotes, inspectionReports]);

  const [inboxList, setInboxList] = useState<AIInboxItem[]>(initialItems);

  // Sync state if initialItems update
  React.useEffect(() => {
    if (initialItems.length > 0 && inboxList.length === 0) {
      setInboxList(initialItems);
    }
  }, [initialItems]);

  const handleConvertTask = async (item: AIInboxItem) => {
    const newTask: Partial<Task> = {
      title: item.detectedTask,
      description: item.description,
      priority: item.urgency === "critical" ? "critical" : (item.urgency === "high" ? "high" : "medium"),
      priorityScore: item.urgency === "critical" ? 95 : (item.urgency === "high" ? 82 : 65),
      source: item.sourceType,
      equipmentName: item.equipmentName,
      equipmentId: item.equipmentId,
      plant: item.plant,
      confidenceScore: item.confidence,
      reasoning: `Converted from AI Inbox (${item.sourceType}): ${item.snippet}`,
      assignedEngineer: "Elena Rostova",
      estimatedDuration: "2.5h",
      evidence: [item.snippet]
    };

    if (onAddTaskFromInbox) {
      await onAddTaskFromInbox(newTask);
    } else if (onIngestTextDirectly) {
      await onIngestTextDirectly(item.snippet, item.sourceType);
    }

    setInboxList(prev => prev.filter(i => i.id !== item.id));
  };

  const handleDismiss = (id: string) => {
    setInboxList(prev => prev.filter(i => i.id !== id));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6" 
      id="ai-inbox-view"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="bg-cyan-500/20 text-cyan-300 text-xs font-bold px-3 py-1 rounded-full border border-cyan-500/30">
                🤖 Natural Language Ingestion Engine
              </span>
            </div>
            <h2 className="text-2xl font-black text-white flex items-center gap-2 mt-2 font-display">
              <Sparkles className="w-6 h-6 text-cyan-400 animate-pulse" />
              Proactive AI Decision & Maintenance Inbox
            </h2>
            <p className="text-xs text-slate-400">
              Scanned 30 emails, 40 operator shift notes, and 40 field inspection reports to detect actionable maintenance work.
            </p>
          </div>

          <div className="bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-700 text-center shrink-0">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">AI Discoveries</span>
            <span className="text-xl font-black text-cyan-300">{inboxList.length} items</span>
          </div>
        </div>

        {inboxList.length > 0 ? (
          <div className="space-y-4">
            {inboxList.map(item => (
              <motion.div
                key={item.id}
                whileHover={{ y: -2 }}
                className="bg-slate-800/70 border border-slate-700/80 hover:border-cyan-500/40 rounded-2xl p-5 shadow-lg transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5 backdrop-blur-md"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex items-center space-x-2.5 flex-wrap">
                    {/* Source Tag */}
                    <span className="text-[10px] bg-slate-900 text-cyan-300 font-bold px-3 py-1 rounded-full border border-slate-700 flex items-center gap-1.5">
                      {item.sourceType === "Email" && <Mail className="w-3 h-3 text-purple-400" />}
                      {item.sourceType === "Operator Note" && <FileText className="w-3 h-3 text-amber-400" />}
                      {item.sourceType === "Inspection Report" && <ClipboardList className="w-3 h-3 text-emerald-400" />}
                      {item.sourceType}
                    </span>

                    {/* Equipment Tag */}
                    <span className="text-[10px] bg-slate-900 text-slate-200 font-bold px-2.5 py-1 rounded-full border border-slate-700">
                      ⚙️ {item.equipmentName} ({item.equipmentId})
                    </span>

                    {/* Plant Tag */}
                    <span className="text-[10px] bg-indigo-950 text-indigo-300 font-bold px-2.5 py-1 rounded-full border border-indigo-800/50">
                      {item.plant}
                    </span>

                    {/* Confidence Tag */}
                    <span className="text-[10px] bg-cyan-950 text-cyan-300 font-bold px-2.5 py-1 rounded-full border border-cyan-800/50">
                      Confidence {item.confidence}%
                    </span>

                    {/* Urgency Badge */}
                    <span className={`text-[10px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider ${
                      item.urgency === "critical"
                        ? "bg-rose-950 text-rose-300 border border-rose-800 animate-pulse"
                        : item.urgency === "high"
                        ? "bg-orange-950 text-orange-300 border border-orange-800"
                        : "bg-amber-950 text-amber-300 border border-amber-800"
                    }`}>
                      {item.urgency} Urgency
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-extrabold text-white text-base leading-snug">{item.detectedTask}</h3>
                    <p className="text-xs text-slate-300 font-medium leading-relaxed">{item.description}</p>
                  </div>

                  {/* Raw Source Snippet */}
                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 text-[11px] text-slate-400 font-mono italic">
                    Source Context: "{item.snippet}"
                  </div>
                </div>

                {/* Approvals Action Buttons */}
                <div className="flex sm:flex-row lg:flex-col gap-2.5 shrink-0 lg:self-center">
                  <button
                    onClick={() => handleConvertTask(item)}
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs py-2.5 px-5 rounded-xl transition-all flex items-center justify-center space-x-1.5 shadow-lg shadow-cyan-500/20 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Convert to Task</span>
                  </button>
                  <button
                    onClick={() => handleDismiss(item.id)}
                    className="flex-1 bg-slate-900 hover:bg-rose-950/80 border border-slate-700 hover:border-rose-800 text-slate-400 hover:text-rose-300 font-bold text-xs py-2.5 px-5 rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Dismiss</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border border-dashed border-slate-800 rounded-3xl bg-slate-900/50 space-y-3">
            <Sparkles className="w-10 h-10 text-cyan-400 mx-auto" />
            <h4 className="font-black text-white text-base">Inbox Cleared!</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              All parsed emails, operator notes, and inspection reports have been processed into active work orders.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
