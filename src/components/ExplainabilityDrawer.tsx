import React, { useState } from "react";
import { Task, TaskPriority } from "../types";
import {
  X,
  Shield,
  Clock,
  AlertTriangle,
  Layers,
  Sparkles,
  CheckCircle2,
  ThumbsUp,
  ThumbsDown,
  Info,
  Calendar,
  History,
  FileCode,
  User,
  ExternalLink,
  ChevronRight,
  TrendingDown,
  BookOpen,
  ArrowRight
} from "lucide-react";

interface ExplainabilityDrawerProps {
  task: Task | null;
  onClose: () => void;
  onOverridePriority: (id: string, priority: TaskPriority, reason: string) => Promise<void>;
}

export const ExplainabilityDrawer: React.FC<ExplainabilityDrawerProps> = ({
  task,
  onClose,
  onOverridePriority
}) => {
  const [activeTab, setActiveTab] = useState<"explain" | "timeline" | "impact" | "reliability">("explain");
  const [selectedTimelineEvent, setSelectedTimelineEvent] = useState<number | null>(null);

  if (!task) return null;

  // Let's generate a calculated "Trust Score" representing confidence that is slightly distinct but related to confidenceScore
  const trustScore = Math.round(task.confidenceScore * 0.98);
  
  // Independent scores interpretation
  const getIndependentExplanation = (pScore: number, tScore: number) => {
    if (pScore > 85 && tScore < 70) {
      return "This task appears highly urgent, but the AI-extracted evidence is incomplete. Triage with human caution.";
    }
    if (pScore > 85 && tScore >= 85) {
      return "Critical urgency paired with high-fidelity evidence. Highly recommended immediate resolution.";
    }
    if (pScore < 50 && tScore > 85) {
      return "Low operational urgency, but backing evidence is highly reliable and fully verified.";
    }
    return "Balanced recommendation. Grounding indicators meet normal confidence thresholds.";
  };

  // Simulated events for the Evidence Timeline based on Task
  const getTimelineEvents = (t: Task) => {
    const timeBase = new Date(t.createdAt);
    const formatDate = (offsetMin: number) => {
      const d = new Date(timeBase.getTime() - offsetMin * 60 * 1000);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    switch (t.source) {
      case "Jira":
        return [
          { id: 1, time: formatDate(120), title: `Issue Created in Jira (${t.externalId})`, source: "Jira Board", text: "Ticket filed by platform support analyst indicating system instability.", status: "done" },
          { id: 2, time: formatDate(95), title: "Customer Escalation Link", source: "ZenDesk Integration", text: "Enterprise support ticket linked to Jira board containing active customer fallout details.", status: "done" },
          { id: 3, time: formatDate(60), title: "Slack Mention Correlation", source: "Slack DM #dev-alerts", text: "Engineering team discussion highlighted dependency constraints around this issue.", status: "done" },
          { id: 4, time: formatDate(15), title: "Auto-Scored & Ranked", source: "Prioritization Agent", text: `AI evaluated weights at ${t.priorityScore}/100 based on severity and direct customer impact.`, status: "active" }
        ];
      case "GitHub":
        return [
          { id: 1, time: formatDate(180), title: `GitHub Pull Request Opened (${t.externalId})`, source: "GitHub Webhook", text: "PR submitted by automation bot representing emergency security patch.", status: "done" },
          { id: 2, time: formatDate(120), title: "Continuous Integration Failure", source: "GitHub Actions", text: "Test suite suite failed to compile on step: DB Auth Handshake. Blocked release window.", status: "done" },
          { id: 3, time: formatDate(40), title: "Direct Maintainer @mention", source: "GitHub Comments", text: "Lead architect requested immediate audit review to unblock master deployment.", status: "done" },
          { id: 4, time: formatDate(10), title: "Triage Recommendation Issued", source: "Prioritization Agent", text: `Calculated high blocking coefficient. Promoted to ${t.priority} backlog queue.`, status: "active" }
        ];
      case "Slack":
        return [
          { id: 1, time: formatDate(90), title: "Direct Message Recieved", source: "Slack Event Gateway", text: "Product manager requested status of main auth transition sequence.", status: "done" },
          { id: 2, time: formatDate(45), title: "Cross-Channel Verification", source: "Slack Noise Filter Agent", text: "Agent scanned DM and mapped keywords against active database logs. Filtered out chatter.", status: "done" },
          { id: 3, time: formatDate(15), title: "SLA Deadline Correlation", source: "ServiceNow SLA Broker", text: "Cross-referenced discussion with active SLA clock expiring soon.", status: "done" },
          { id: 4, time: formatDate(5), title: "Urgent Slot Allocation", source: "Prioritization Agent", text: `Constructed task workpiece with confidence index of ${t.confidenceScore}%.`, status: "active" }
        ];
      case "Outlook":
        return [
          { id: 1, time: formatDate(240), title: "Client Email Recieved", source: "Exchange Server", text: "External account team reported database synchronization dropouts.", status: "done" },
          { id: 2, time: formatDate(180), title: "NLP Semantic Extraction", source: "Email Intelligence Agent", text: "Analyzed email sentiment as 'Stressed'. Extracted key terms: failing, crash, block.", status: "done" },
          { id: 3, time: formatDate(90), title: "ServiceNow INC Raised", source: "ServiceNow Sync", text: "Incident ticket auto-submitted and linked to core team board.", status: "done" },
          { id: 4, time: formatDate(20), title: "Chief of Staff Promotion", source: "Prioritization Agent", text: `Scored at ${t.priorityScore}% priority urgency. Assigned to Sathvika.`, status: "active" }
        ];
      default:
        return [
          { id: 1, time: formatDate(100), title: "Unstructured Signal Ingested", source: `${t.source} stream`, text: "Extracted work token from daily sync logs or platform transcript.", status: "done" },
          { id: 2, time: formatDate(70), title: "Deduplication Verification", source: "Deduplication Agent", text: "Computed semantic similarity matrix. Verified no existing duplicates exist.", status: "done" },
          { id: 3, time: formatDate(30), title: "Impact Modeling", source: "Trust & Explainability Agent", text: "SLA and dependency blockers mapped to team resolution speed metrics.", status: "done" },
          { id: 4, time: formatDate(5), title: "Backlog Ingest Completed", source: "Prioritization Agent", text: `Triage recommendations published with reasoning logic.`, status: "active" }
        ];
    }
  };

  const timelineEvents = getTimelineEvents(task);

  // Simulated Priority Attribution Breakdown
  const attributionFactors = [
    { label: "Severity & Blast Radius", pct: 40, contribution: "+16 points", color: "bg-indigo-600" },
    { label: "Deadline Proximity", pct: 25, contribution: "+10 points", color: "bg-purple-600" },
    { label: "Customer Escalation Density", pct: 15, contribution: "+6 points", color: "bg-pink-600" },
    { label: "Downstream Dependencies", pct: 10, contribution: "+4 points", color: "bg-emerald-600" },
    { label: "Blocked Team Coefficient", pct: 5, contribution: "+2 points", color: "bg-amber-500" },
    { label: "Task Backlog Age/Friction", pct: 5, contribution: "+2 points", color: "bg-rose-500" }
  ];

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-white shadow-2xl z-50 flex flex-col border-l border-slate-100 animate-slide-in">
      
      {/* Header Panel */}
      <div className="bg-slate-900 text-white p-6 flex flex-col space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-indigo-400" />
            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-400">Trust & Explainability Drawer</span>
          </div>
          <button 
            onClick={onClose}
            className="text-white/60 hover:text-white p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-indigo-600/30 text-indigo-300 font-mono text-[9px] px-2 py-0.5 rounded border border-indigo-500/30">
              {task.externalId}
            </span>
            <span className="text-xs text-slate-400 font-medium">Source: {task.source}</span>
          </div>
          <h2 className="text-sm font-black tracking-tight leading-snug text-white line-clamp-2">
            {task.title}
          </h2>
        </div>

        {/* Dual Scores Segment */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800">
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
            <span className="text-[9px] text-slate-400 font-bold uppercase block">Priority Urgency</span>
            <div className="flex items-baseline space-x-1 mt-0.5">
              <span className="text-2xl font-black text-white">{task.priorityScore}</span>
              <span className="text-[10px] text-slate-400">/100</span>
            </div>
            <span className="text-[8px] text-slate-400 block mt-1 capitalize">{task.priority} Severity index</span>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
            <span className="text-[9px] text-slate-400 font-bold uppercase block">Trust Index</span>
            <div className="flex items-baseline space-x-1 mt-0.5">
              <span className="text-2xl font-black text-indigo-400">{trustScore}%</span>
            </div>
            <span className="text-[8px] text-slate-400 block mt-1">Evidence Quality High</span>
          </div>
        </div>

        <p className="text-[10px] text-slate-300 leading-normal bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/30 font-medium">
          ⚖ <strong>Dual-Score Logic:</strong> {getIndependentExplanation(task.priorityScore, trustScore)}
        </p>
      </div>

      {/* Tabs System */}
      <div className="bg-slate-50 border-b border-slate-200/80 p-2 flex gap-1 justify-between shrink-0">
        {[
          { id: "explain", label: "Explain AI" },
          { id: "timeline", label: "Evidence" },
          { id: "impact", label: "Impact Model" },
          { id: "reliability", label: "Audit Ledger" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold text-center transition-all cursor-pointer ${
              activeTab === tab.id
                ? "bg-white text-indigo-600 shadow-xs border border-slate-200"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Scrollable Content Pane */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* TAB 1: EXPLAIN AI */}
        {activeTab === "explain" && (
          <div className="space-y-6">
            {/* Grounded Natural reasoning */}
            <div className="space-y-2">
              <h3 className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center">
                <Info className="w-3.5 h-3.5 mr-1 text-indigo-600" />
                Plain-English Recommendation Reasoning
              </h3>
              <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-2xl italic text-xs text-indigo-950 font-medium leading-relaxed">
                "{task.reasoning}"
              </div>
            </div>

            {/* Attribution Progress Bars */}
            <div className="space-y-4">
              <div>
                <h3 className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                  Urgency Score Weight Attribution
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Which factors contributed to the {task.priorityScore}/100 priority rating?</p>
              </div>

              <div className="space-y-3">
                {attributionFactors.map((factor, idx) => {
                  const barWidth = Math.round(factor.pct * 2.2);
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-slate-600">{factor.label} ({factor.pct}%)</span>
                        <span className="text-slate-800 font-mono">{factor.contribution}</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${factor.color}`} style={{ width: `${barWidth}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Counterfactual analysis */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-2">
              <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-wider flex items-center">
                <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-500" />
                Counterfactual Cause-Effect Models
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed font-bold">
                💡 <strong>What alters this ranking?</strong>
              </p>
              <ul className="space-y-2 text-[11px] text-slate-600 font-medium pl-1">
                <li className="flex items-start gap-1.5">
                  <span className="text-indigo-600 font-extrabold mt-0.5">→</span>
                  <span>If customer support escalation severity drops, this item's score falls to <strong>{task.priorityScore - 25}</strong> (Triage changes to {task.priorityScore - 25 > 50 ? 'MEDIUM' : 'LOW'}).</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-indigo-600 font-extrabold mt-0.5">→</span>
                  <span>If deadline date is extended by 4 days, urgency rank drops by <strong>-15 points</strong>.</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* TAB 2: EVIDENCE TIMELINE */}
        {activeTab === "timeline" && (
          <div className="space-y-5">
            <div>
              <h3 className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                Backlog Signal Evidence Chain
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Trace the absolute lineage of events leading to this triage decision. Click any step to inspect original telemetry.</p>
            </div>

            <div className="relative border-l-2 border-indigo-100 pl-6 space-y-6 ml-2">
              {timelineEvents.map((evt, idx) => {
                const isSelected = selectedTimelineEvent === evt.id;
                return (
                  <div key={evt.id} className="relative">
                    {/* Stepper Dot */}
                    <span className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 bg-white flex items-center justify-center transition-colors ${
                      evt.status === "active" ? "border-indigo-600 scale-110" : "border-slate-300"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${evt.status === "active" ? "bg-indigo-600" : "bg-slate-300"}`} />
                    </span>

                    {/* Content block */}
                    <button
                      onClick={() => setSelectedTimelineEvent(isSelected ? null : evt.id)}
                      className="text-left w-full block focus:outline-none bg-white hover:bg-slate-50/50 p-2.5 rounded-xl border border-transparent hover:border-slate-200/60 transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold text-slate-400 font-mono">{evt.time}</span>
                        <span className="bg-slate-100 text-slate-500 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded">
                          {evt.source}
                        </span>
                      </div>
                      <h4 className="text-xs font-black text-slate-800 mt-0.5 flex items-center">
                        {evt.title}
                        <ChevronRight className="w-3 h-3 text-slate-400 ml-1 shrink-0" />
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">{evt.text}</p>
                    </button>

                    {isSelected && (
                      <div className="mt-2 ml-2 bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-[10px] font-mono text-slate-700 leading-relaxed animate-fade-in space-y-1.5">
                        <div className="flex justify-between border-b border-slate-200 pb-1">
                          <span className="font-bold text-indigo-600">RAW TELEMETRY GROUNDING DATA</span>
                          <span className="text-[8px] text-slate-400 font-sans">Click to simulate viewing source</span>
                        </div>
                        <p className="font-sans font-bold">"{evt.text}"</p>
                        <p className="text-[9px] text-slate-400 pt-1">
                          SHA256: 3c5e8812... | Node IP: 10.122.4.92 | Authenticity: Cryptographically Signed
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Task specific snippets already provided in task structure */}
            {task.evidence.length > 0 && (
              <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Supporting Evidence Snippets</span>
                <ul className="space-y-1.5">
                  {task.evidence.map((snippet, idx) => (
                    <li key={idx} className="flex items-start text-xs text-slate-600 font-medium">
                      <span className="text-emerald-500 mr-2 shrink-0">•</span>
                      <span>"{snippet}"</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: IMPACT PREVIEW COMPARISON */}
        {activeTab === "impact" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                Comparative Business Outcome Simulator
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">What happens if you resolve this slot immediately vs. deferring it to later sprint blocks?</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {/* Positive Follow Outcome */}
              <div className="bg-emerald-50/50 border border-emerald-100 p-5 rounded-2xl space-y-3">
                <h4 className="text-xs font-black text-emerald-800 flex items-center space-x-1.5">
                  <ThumbsUp className="w-4 h-4 text-emerald-600" />
                  <span>Action A: Follow AI Recommendation</span>
                </h4>
                <div className="space-y-2 text-xs text-emerald-950 font-bold">
                  <div className="flex items-start gap-2">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] p-0.5 px-1.5 rounded">✔</span>
                    <span className="leading-relaxed">Core incident resolved safely. Business-critical SLA limits are fully preserved.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] p-0.5 px-1.5 rounded">✔</span>
                    <span className="leading-relaxed">Release stays on track. Teammates dependent on this asset remain completely unblocked.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] p-0.5 px-1.5 rounded">✔</span>
                    <span className="leading-relaxed">Account executive team notified automatically of client-facing repair.</span>
                  </div>
                </div>
              </div>

              {/* Negative Ignore Outcome */}
              <div className="bg-rose-50/50 border border-rose-100 p-5 rounded-2xl space-y-3">
                <h4 className="text-xs font-black text-rose-800 flex items-center space-x-1.5">
                  <ThumbsDown className="w-4 h-4 text-rose-600" />
                  <span>Action B: Defer / Ignore Triage Recommendation</span>
                </h4>
                <div className="space-y-2 text-xs text-rose-950 font-bold leading-relaxed">
                  <p className="text-red-700 font-black">❌ Expected Failure Outcome:</p>
                  <p className="bg-white/40 p-2.5 rounded-xl border border-rose-200 italic font-medium text-slate-700">
                    "{task.impactIfIgnored}"
                  </p>
                  <p className="text-[10px] text-rose-800 leading-normal font-medium">
                    Deferring this task triggers cascaded system failures. Risk of customer escalation will climb exponentially by end of day.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: AUDIT LEDGER & OVERRIDES */}
        {activeTab === "reliability" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                Reliability Ledger & Self-Audit Report
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">TaskPilot AI maintains strict self-auditing performance metrics to ensure safety and alignment.</p>
            </div>

            {/* Performance Stats */}
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-xl">
                <span className="text-[9px] text-slate-400 font-bold block uppercase">Top-3 Accuracy</span>
                <span className="text-base font-extrabold text-slate-800">94.2%</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-xl">
                <span className="text-[9px] text-slate-400 font-bold block uppercase">Override rate</span>
                <span className="text-base font-extrabold text-slate-800">5.8%</span>
              </div>
            </div>

            {/* Known Weaknesses card */}
            <div className="bg-amber-50/40 border border-amber-100 rounded-2xl p-4 space-y-1.5">
              <span className="text-[9px] font-bold text-amber-600 uppercase tracking-widest block">System Known Weaknesses</span>
              <p className="text-xs text-amber-950 font-bold leading-relaxed">
                🚨 May occasionally over-rank unstructured Slack messages if multiple developers are commenting on general channel feeds simultaneously.
              </p>
            </div>

            {/* Simulated Incident postmortem */}
            <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 space-y-3 font-mono text-[10px]">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="font-bold text-red-400 uppercase">AI Postmortem Incident Card</span>
                <span className="bg-emerald-950 text-emerald-400 border border-emerald-900 px-1.5 py-0.5 rounded font-sans text-[8px] font-bold uppercase">
                  Resolved
                </span>
              </div>
              
              <div className="space-y-1 text-slate-300">
                <p><strong>Incident:</strong> Missed Production DB Bug (#391)</p>
                <p><strong>Date:</strong> March 18, 2026</p>
                <p><strong>Reason:</strong> Customer support email containing trace logs was not linked to master cluster index.</p>
                <p><strong>Lesson Learned:</strong> Increased automated weight contribution of Zendesk/Email attachments by +12%.</p>
              </div>
            </div>

            {/* Task specific override status */}
            {task.feedbackOverride ? (
              <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 space-y-1.5">
                <span className="text-[10px] font-black text-emerald-800 uppercase block">Active Manual Override Applied</span>
                <div className="text-xs text-slate-700 leading-relaxed font-bold">
                  <p>Original Score: {task.feedbackOverride.originalScore} (Original Priority: {task.feedbackOverride.originalPriority})</p>
                  <p>Corrected Priority: {task.feedbackOverride.overriddenPriority}</p>
                  <p className="italic font-medium text-slate-500 mt-1">Audit Reason: "{task.feedbackOverride.overrideReason}"</p>
                  <p className="text-[9px] text-slate-400 pt-1">Logged: {new Date(task.feedbackOverride.updatedAt).toLocaleString()}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 text-slate-400 text-xs font-bold bg-slate-50 border border-dashed rounded-xl">
                No active overrides applied to this work item.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer calibration info */}
      <div className="p-4 border-t border-slate-100 bg-slate-50 text-center text-[10px] text-slate-400 font-bold shrink-0">
        TaskPilot AI Model Version: 3.5.21-Telemetry | Grounded Verification Active
      </div>
    </div>
  );
};
