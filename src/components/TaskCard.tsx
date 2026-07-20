import React, { useState } from "react";
import { Task, TaskPriority, TaskStatus, TaskSource } from "../types";
import {
  AlertTriangle,
  Clock,
  Shield,
  CheckCircle2,
  Circle,
  Play,
  ChevronDown,
  ChevronUp,
  Link2,
  ExternalLink,
  Lock,
  GitBranch,
  Mail,
  Slack as SlackIcon,
  Layers,
  Sparkles,
  User,
  Trash2
} from "lucide-react";

interface TaskCardProps {
  task: Task;
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>;
  onOverridePriority: (id: string, priority: TaskPriority, reason: string) => Promise<void>;
  onMergeTask: (primaryId: string, duplicateId: string, relationType: string) => Promise<void>;
  allTasks: Task[]; // For selecting duplicate targets
  onExplainClick?: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onStatusChange,
  onOverridePriority,
  onMergeTask,
  allTasks,
  onExplainClick
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showOverride, setShowOverride] = useState(false);
  const [selectedNewPriority, setSelectedNewPriority] = useState<TaskPriority>(task.priority);
  const [overrideReason, setOverrideReason] = useState("");
  const [isOverriding, setIsOverriding] = useState(false);

  const [showMerge, setShowMerge] = useState(false);
  const [targetMergeId, setTargetMergeId] = useState("");
  const [mergeRelation, setMergeRelation] = useState("Core problem context");
  const [isMerging, setIsMerging] = useState(false);

  // Styling helper for sources
  const getSourceStyle = (source: TaskSource | string) => {
    switch (source) {
      case "Jira":
        return { bg: "bg-blue-50 text-blue-700 border-blue-100", label: "Jira Issue" };
      case "GitHub":
        return { bg: "bg-neutral-100 text-neutral-800 border-neutral-200", label: "GitHub PR" };
      case "Slack":
        return { bg: "bg-purple-50 text-purple-700 border-purple-100", label: "Slack Thread" };
      case "Outlook":
        return { bg: "bg-sky-50 text-sky-700 border-sky-100", label: "Outlook Email" };
      case "ServiceNow":
        return { bg: "bg-emerald-50 text-emerald-700 border-emerald-100", label: "ServiceNow INC" };
      case "Meeting Notes":
        return { bg: "bg-indigo-50 text-indigo-700 border-indigo-100", label: "Sync Memo" };
      case "Sensor":
        return { bg: "bg-cyan-50 text-cyan-700 border-cyan-100", label: "Telemetry Sensor" };
      case "Inspection":
        return { bg: "bg-emerald-50 text-emerald-700 border-emerald-100", label: "EHS Audit" };
      case "Operator Note":
        return { bg: "bg-amber-50 text-amber-700 border-amber-100", label: "Operator Note" };
      default:
        return { bg: "bg-gray-50 text-gray-700 border-gray-100", label: "Work Item" };
    }
  };

  const getSourceIcon = (source: TaskSource | string) => {
    switch (source) {
      case "Jira":
        return <Layers className="w-3.5 h-3.5 mr-1" />;
      case "GitHub":
        return <GitBranch className="w-3.5 h-3.5 mr-1" />;
      case "Slack":
        return <SlackIcon className="w-3.5 h-3.5 mr-1" />;
      case "Outlook":
        return <Mail className="w-3.5 h-3.5 mr-1" />;
      case "ServiceNow":
        return <Lock className="w-3.5 h-3.5 mr-1" />;
      default:
        return <Clock className="w-3.5 h-3.5 mr-1" />;
    }
  };

  // Styling helper for priority tags
  const getPriorityStyle = (priority: TaskPriority) => {
    switch (priority) {
      case "critical":
        return "bg-red-50 text-red-700 border-red-200/60";
      case "high":
        return "bg-orange-50 text-orange-700 border-orange-200/60";
      case "medium":
        return "bg-yellow-50 text-yellow-700 border-yellow-200/60";
      case "low":
        return "bg-blue-50 text-blue-700 border-blue-200/60";
      default:
        return "bg-gray-50 text-gray-700 border-gray-100";
    }
  };

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideReason.trim()) return;
    setIsOverriding(true);
    try {
      await onOverridePriority(task.id, selectedNewPriority, overrideReason);
      setShowOverride(false);
      setOverrideReason("");
    } catch (err) {
      console.error(err);
    } finally {
      setIsOverriding(false);
    }
  };

  const handleMergeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetMergeId) return;
    setIsMerging(true);
    try {
      await onMergeTask(targetMergeId, task.id, mergeRelation);
      setShowMerge(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsMerging(false);
    }
  };

  const sourceMeta = getSourceStyle(task.source);

  // Other tasks available to merge into (only primary tasks, excluding self)
  const mergeTargets = allTasks.filter(t => t.id !== task.id && !t.isDuplicate);

  return (
    <div
      className={`bg-white border rounded-2xl transition-all duration-200 shadow-xs ${
        isExpanded ? "border-indigo-200 ring-2 ring-indigo-50/50" : "border-gray-100 hover:border-gray-200"
      }`}
      id={`task-card-${task.id}`}
    >
      {/* Primary Card View */}
      <div
        className="p-5 flex items-start justify-between cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="space-y-2 flex-1 mr-4">
          <div className="flex flex-wrap items-center gap-2">
            {/* Source ID Tag */}
            <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full border ${sourceMeta.bg}`}>
              {getSourceIcon(task.source)}
              {task.externalId}
            </span>

            {/* Priority Score Tag */}
            <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${getPriorityStyle(task.priority)}`}>
              {task.priority} Priority ({task.priorityScore}%)
            </span>

            {/* Status indicators */}
            {task.status === "completed" && (
              <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                <CheckCircle2 className="w-3 h-3 mr-1" /> Complete
              </span>
            )}
            {task.status === "in_progress" && (
              <span className="inline-flex items-center text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                <Play className="w-3 h-3 mr-1" /> Triage Active
              </span>
            )}

            {/* Duplicate Flag */}
            {task.isDuplicate && (
              <span className="inline-flex items-center text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100 animate-pulse">
                <AlertTriangle className="w-3 h-3 mr-1" /> Duplicate of {task.duplicateOf}
              </span>
            )}
          </div>

          <h3 className="font-bold text-gray-800 text-sm md:text-base tracking-tight leading-snug">
            {task.title}
          </h3>

          <p className="text-xs text-gray-500 line-clamp-1 leading-relaxed">
            {task.description}
          </p>

          {/* Correlations footer */}
          {task.correlations.length > 0 && (
            <div className="flex items-center space-x-1.5 pt-1 text-[10px] text-gray-400 font-medium">
              <Link2 className="w-3 h-3 text-purple-500" />
              <span>Unifies: {task.correlations.map(c => c.externalId).join(", ")}</span>
            </div>
          )}
        </div>

        {/* Expand Action icon */}
        <div className="text-gray-400 p-1.5 hover:bg-gray-50 rounded-lg shrink-0">
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </div>

      {/* Expanded Trust, Explainability & Control Panel */}
      {isExpanded && (
        <div className="border-t border-gray-100 bg-slate-50/50 p-5 rounded-b-2xl space-y-5 text-xs text-gray-700">
          {/* Detailed description */}
          <div className="space-y-1 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
            <h4 className="font-bold text-gray-800 uppercase tracking-wide text-[10px] flex items-center">
              <ExternalLink className="w-3 h-3 mr-1 text-gray-400" />
              Full Workpiece Details
            </h4>
            <p className="leading-relaxed mt-1.5 text-gray-600 font-medium">{task.description}</p>
            <div className="flex flex-wrap items-center gap-4 text-[10px] text-gray-400 font-medium pt-3 border-t border-gray-50 mt-3">
              <span className="flex items-center">
                <User className="w-3.5 h-3.5 mr-1" /> Assignee: {task.assignee}
              </span>
              <span>•</span>
              <span>Opened: {new Date(task.createdAt).toLocaleString()}</span>
              {task.deadline && (
                <>
                  <span>•</span>
                  <span className="text-red-500 font-bold">Deadline: {new Date(task.deadline).toLocaleDateString()}</span>
                </>
              )}
            </div>
          </div>

          {/* Explainability Engine Frame */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Natural language reasoning (left) */}
            <div className="md:col-span-2 bg-indigo-50/40 border border-indigo-100/50 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-indigo-900 uppercase tracking-wide text-[10px] flex items-center">
                  <Shield className="w-3.5 h-3.5 mr-1 text-indigo-600" />
                  Decision Intelligence Reasoning (Trust Layer)
                </h4>
                <div className="flex items-center space-x-1 bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded text-[9px]">
                  <span>AI Confidence:</span>
                  <span>{task.confidenceScore}%</span>
                </div>
              </div>
              <p className="leading-relaxed text-indigo-950 font-medium italic">
                "{task.reasoning}"
              </p>
            </div>

            {/* Consequence of Ignoring (right) */}
            <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 space-y-2">
              <h4 className="font-bold text-amber-800 uppercase tracking-wide text-[10px] flex items-center">
                <AlertTriangle className="w-3.5 h-3.5 mr-1 text-amber-600" />
                Impact Analysis (If Ignored)
              </h4>
              <p className="leading-relaxed text-amber-950 font-medium">
                {task.impactIfIgnored}
              </p>
            </div>
          </div>

          {/* Evidence Checklist */}
          {task.evidence.length > 0 && (
            <div className="space-y-1.5 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
              <h4 className="font-bold text-gray-800 uppercase tracking-wide text-[10px] flex items-center mb-1">
                <Sparkles className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                Evidence & Supporting Context
              </h4>
              <ul className="space-y-1.5 text-gray-600">
                {task.evidence.map((snippet, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shrink-0 mt-1.5" />
                    <span className="leading-relaxed font-medium">{snippet}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action and Control Center */}
          <div className="border-t border-gray-100 pt-4 flex flex-wrap items-center justify-between gap-3">
            {/* Status controls */}
            <div className="flex items-center space-x-2 bg-white p-1 rounded-lg border border-gray-100">
              <button
                onClick={() => onStatusChange(task.id, "pending")}
                className={`flex items-center space-x-1 font-bold text-[10px] px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
                  task.status === "pending"
                    ? "bg-slate-100 text-slate-800"
                    : "text-gray-400 hover:text-slate-700"
                }`}
              >
                <Circle className="w-3 h-3" />
                <span>Pending</span>
              </button>
              <button
                onClick={() => onStatusChange(task.id, "in_progress")}
                className={`flex items-center space-x-1 font-bold text-[10px] px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
                  task.status === "in_progress"
                    ? "bg-indigo-100 text-indigo-800"
                    : "text-gray-400 hover:text-indigo-700"
                }`}
              >
                <Play className="w-3 h-3" />
                <span>Active Triage</span>
              </button>
              <button
                onClick={() => onStatusChange(task.id, "completed")}
                className={`flex items-center space-x-1 font-bold text-[10px] px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
                  task.status === "completed"
                    ? "bg-emerald-100 text-emerald-800"
                    : "text-gray-400 hover:text-emerald-700"
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>Resolved</span>
              </button>
            </div>

            <div className="flex items-center space-x-2">
              {/* Duplicate Merger Selector Trigger */}
              {!task.isDuplicate && mergeTargets.length > 0 && (
                <button
                  onClick={() => {
                    setShowMerge(!showMerge);
                    setShowOverride(false);
                  }}
                  className={`border font-bold text-[10px] py-1.5 px-3 rounded-lg transition-colors cursor-pointer ${
                    showMerge
                      ? "bg-purple-50 text-purple-700 border-purple-200"
                      : "bg-white text-gray-600 hover:bg-gray-50 border-gray-200"
                  }`}
                >
                  Merge Duplicate
                </button>
              )}

              {/* Priority override trigger */}
              <button
                onClick={() => {
                  setShowOverride(!showOverride);
                  setShowMerge(false);
                }}
                className={`border font-bold text-[10px] py-1.5 px-3 rounded-lg transition-colors cursor-pointer ${
                  showOverride
                    ? "bg-orange-50 text-orange-700 border-orange-200"
                    : "bg-white text-gray-600 hover:bg-gray-50 border-gray-200"
                }`}
              >
                Override Priority
              </button>

              {/* Explain Triage trigger */}
              {onExplainClick && (
                <button
                  onClick={() => onExplainClick(task)}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[10px] py-1.5 px-3.5 rounded-lg transition-colors cursor-pointer flex items-center space-x-1 border border-indigo-100"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Explain Triage</span>
                </button>
              )}
            </div>
          </div>

          {/* Merge Duplicate Drawer Box */}
          {showMerge && (
            <form onSubmit={handleMergeSubmit} className="bg-white border border-purple-100 p-4 rounded-xl space-y-3 shadow-xs">
              <div>
                <h5 className="font-bold text-purple-900 text-[10px] uppercase">Identify duplicate context / Link system tickets</h5>
                <p className="text-[10px] text-gray-400 mt-0.5">Combine this task into another active master item to wipe duplicate efforts.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500">Target Master Ticket:</label>
                  <select
                    value={targetMergeId}
                    onChange={(e) => setTargetMergeId(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-xs focus:outline-none focus:border-purple-500"
                  >
                    <option value="">-- Choose Master Task --</option>
                    {mergeTargets.map(t => (
                      <option key={t.id} value={t.id}>
                        [{t.externalId}] {t.title.substring(0, 40)}...
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500">Relationship Type:</label>
                  <select
                    value={mergeRelation}
                    onChange={(e) => setMergeRelation(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-xs focus:outline-none"
                  >
                    <option value="Duplicate Task">Direct Semantic Duplicate</option>
                    <option value="Core problem context">Root Cause Contributor</option>
                    <option value="Downstream Block">Downstream Blocked Task</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowMerge(false)}
                  className="bg-gray-50 hover:bg-gray-100 border border-gray-200 font-bold text-[10px] py-1.5 px-3 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!targetMergeId || isMerging}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-[10px] py-1.5 px-3 rounded-lg shadow-sm"
                >
                  Merge into Master
                </button>
              </div>
            </form>
          )}

          {/* Continuous Learning Override form */}
          {showOverride && (
            <form onSubmit={handleOverrideSubmit} className="bg-white border border-orange-100 p-4 rounded-xl space-y-3 shadow-xs">
              <div>
                <h5 className="font-bold text-orange-900 text-[10px] uppercase">Engineer Priority Override & Algorithm Calibration</h5>
                <p className="text-[10px] text-gray-400 mt-0.5">Overrides provide manual training feedback to re-align future priority heuristics.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500">New Calibrated Priority:</label>
                  <select
                    value={selectedNewPriority}
                    onChange={(e) => setSelectedNewPriority(e.target.value as TaskPriority)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-xs focus:outline-none focus:border-orange-500"
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-gray-500">Provide Override Rationale (Required):</label>
                  <input
                    type="text"
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    required
                    placeholder="e.g. CEO escalated this email, or database connection pools are safe after temporary expansion"
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-xs focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowOverride(false)}
                  className="bg-gray-50 hover:bg-gray-100 border border-gray-200 font-bold text-[10px] py-1.5 px-3 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!overrideReason.trim() || isOverriding}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-[10px] py-1.5 px-3 rounded-lg shadow-sm"
                >
                  Commit & Train AI
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
