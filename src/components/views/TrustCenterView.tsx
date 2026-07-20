import React, { useState } from "react";
import { Task, TaskPriority } from "../../types";
import { 
  Shield, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  Sliders, 
  Layers, 
  HelpCircle, 
  Activity, 
  ThumbsUp, 
  ThumbsDown,
  Brain,
  Cpu,
  Terminal,
  MessageSquare,
  Network,
  Zap,
  Play,
  FileCode,
  Lock,
  Sparkles,
  Clock,
  User,
  Check,
  Database
} from "lucide-react";

interface TrustCenterViewProps {
  tasks: Task[];
  onOverridePriority: (id: string, priority: TaskPriority, reason: string) => Promise<void>;
}

export const TrustCenterView: React.FC<TrustCenterViewProps> = ({ tasks, onOverridePriority }) => {
  const [activeSubTab, setActiveSubTab] = useState<"calibration" | "agents" | "debate" | "memory">("calibration");
  
  // Tab 1: Calibration / Timeline State
  const [selectedTaskEvidence, setSelectedTaskEvidence] = useState(tasks[0]?.id || "task-1");
  const [overrideTaskId, setOverrideTaskId] = useState(tasks[0]?.id || "task-1");
  const [overridePriority, setOverridePriority] = useState<TaskPriority>("high");
  const [overrideReason, setOverrideReason] = useState("");
  const [showOverrideConfirm, setShowOverrideConfirm] = useState(false);

  // Tab 2: Agents JSON Inspection State
  const [selectedAgentId, setSelectedAgentId] = useState<string>("agt-11");

  // Tab 3: Agent Debate Arena State
  const [debateTaskA, setDebateTaskA] = useState<string>(tasks[0]?.id || "task-1");
  const [debateTaskB, setDebateTaskB] = useState<string>(tasks[1]?.id || "task-2");
  const [debateDialogue, setDebateDialogue] = useState<{ sender: string; avatar: string; role: string; text: string; time: string }[]>([]);
  const [isDebating, setIsDebating] = useState(false);
  const [debateResult, setDebateResult] = useState<string | null>(null);

  // Tab 4: Local Memory Logs State
  const [memoryLogs, setMemoryLogs] = useState([
    { id: 1, time: "08:30 AM", type: "positive", msg: "Memory Agent logged positive reinforcement for SLA-bound priority INC-20412. Confidence threshold increased." },
    { id: 2, time: "07:15 AM", type: "preference", msg: "Optimal core engineering deep-work focus block calculated: 09:00 AM - 12:00 PM based on historic resolution velocity." },
    { id: 3, time: "06:00 AM", type: "override", msg: "Stored manual override feedback for P2 Slack ticket. Reduced automated Slack priority coefficient slightly." },
    { id: 4, time: "05:12 AM", type: "positive", msg: "Sanitized credentials task linked via correlation mapping. Correctly labeled high trust index (95%)." }
  ]);
  const [isCalibrated, setIsCalibrated] = useState(false);

  // Fallback structures if tasks are empty (safeguard)
  const activeTaskObj = tasks.find(t => t.id === selectedTaskEvidence) || tasks[0];

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideReason.trim()) return;
    
    await onOverridePriority(overrideTaskId, overridePriority, overrideReason);
    setShowOverrideConfirm(true);
    
    // Add override to memory timeline logs
    const taskName = tasks.find(t => t.id === overrideTaskId)?.title || "Task";
    setMemoryLogs(prev => [
      {
        id: Date.now(),
        time: "Just Now",
        type: "override",
        msg: `Manual override submitted for "${taskName.substring(0, 30)}..." to ${overridePriority.toUpperCase()}. Feedback captured in Memory Agent log database.`
      },
      ...prev
    ]);

    setTimeout(() => {
      setShowOverrideConfirm(false);
      setOverrideReason("");
    }, 3000);
  };

  // 15 Specialized Agents List
  const agentsList = [
    { 
      id: "agt-1", 
      num: 1,
      name: "Ingestion Coordinator", 
      role: "Enterprise Source Orchestration", 
      status: "Polling & Listening", 
      color: "emerald",
      desc: "Polls active external queues (Jira, Slack, Gmail, ServiceNow, Outlook) and schedules ingestion pipelines without duplicate ingestion.",
      payload: {
        agent_id: "AGT-01",
        coordinator_state: "POLLING_ACTIVE",
        active_gateways: ["jira_cloud", "slack_rtm", "exchange_imap"],
        polling_interval_ms: 15000,
        queued_items: 0,
        last_poll_utc: new Date(Date.now() - 12000).toISOString()
      }
    },
    { 
      id: "agt-2", 
      num: 2,
      name: "Email Intelligence Agent", 
      role: "Outlook & Exchange Extractor", 
      status: "Idle", 
      color: "slate",
      desc: "Scrapes Outlook threads to extract hidden action items, identify direct customer-facing escalations, and detect requested deadlines.",
      payload: {
        agent_id: "AGT-02",
        nlp_model: "gemini-3.5-flash-custom",
        confidence_threshold: 0.85,
        detected_deadlines: ["Friday End of Day"],
        urgency_score: 0.78,
        sentiment: "Highly Stressed"
      }
    },
    { 
      id: "agt-3", 
      num: 3,
      name: "Meeting Intelligence Agent", 
      role: "Sync Transcript Parser", 
      status: "Idle", 
      color: "slate",
      desc: "Transcribes and analyzes team sync recordings to map verbal agreements, actions, and responsible assignees directly into formal tickets.",
      payload: {
        agent_id: "AGT-03",
        transcript_source: "Zoom/Meet integration",
        action_item_count: 2,
        detected_owners: ["Sathvika Erumalla"],
        last_parsed_meeting: "Weekly Platform Standup"
      }
    },
    { 
      id: "agt-4", 
      num: 4,
      name: "Jira Sync Agent", 
      role: "Jira Epics & Bug Ingest", 
      status: "Polling & Listening", 
      color: "emerald",
      desc: "Fetches active sprint backlogs, bugs, and epics, parsing story points and transition states to align Jira statuses with active code files.",
      payload: {
        agent_id: "AGT-04",
        jira_project_key: "PROD",
        synced_sprints: ["Sprint 42 - Core Platform"],
        active_tickets_count: 14,
        webhook_status: "HEALTHY"
      }
    },
    { 
      id: "agt-5", 
      num: 5,
      name: "GitHub Intelligence Agent", 
      role: "PR & Review Watcher", 
      status: "Polling & Listening", 
      color: "emerald",
      desc: "Monitors pull requests, pending code reviews, and blocking issues to flag when an developer is blocked or a merge window is closing.",
      payload: {
        agent_id: "AGT-05",
        repos: ["platform-service", "auth-gateway"],
        blocked_pr_ids: ["PR-340"],
        pending_reviewers: ["Sathvika Erumalla"],
        last_webhook_utc: new Date(Date.now() - 42000).toISOString()
      }
    },
    { 
      id: "agt-6", 
      num: 6,
      name: "Slack Noise Filter Agent", 
      role: "DM & Channel Monitor", 
      status: "Analyzing", 
      color: "amber",
      desc: "Filters high-noise Slack channels to capture only high-trust escalations, direct team @mentions, and operational alerts.",
      payload: {
        agent_id: "AGT-06",
        channels_monitored: ["#dev-alerts", "#ops-channel", "#sec-leaks"],
        noise_reduction_ratio: "94.2%",
        alerts_promoted_today: 3,
        last_processed_ts: "1721464923.0019"
      }
    },
    { 
      id: "agt-7", 
      num: 7,
      name: "ServiceNow SLA Agent", 
      role: "Incident Escalation Tracker", 
      status: "Idle", 
      color: "slate",
      desc: "Tracks business-critical SLA clocks on production outages and maps customer tickets to relevant Jira engineering bug tickets.",
      payload: {
        agent_id: "AGT-07",
        monitored_incidents: ["INC-20412"],
        breach_warning_minutes: 60,
        severity_mapping: { P1: "critical", P2: "high" },
        api_state: "CONNECTED"
      }
    },
    { 
      id: "agt-8", 
      num: 8,
      name: "Task Normalization Agent", 
      role: "Schema Alignment Parser", 
      status: "Idle", 
      color: "slate",
      desc: "Ingests raw fragmented data from multiple channels and converts them into our unified, typed, actionable Task schema.",
      payload: {
        agent_id: "AGT-08",
        target_schema: "TaskPilot.v1.JSON",
        mapped_fields: ["id", "title", "priorityScore", "evidence", "confidenceScore"],
        normalization_accuracy: "99.8%"
      }
    },
    { 
      id: "agt-9", 
      num: 9,
      name: "Deduplication Agent", 
      role: "Semantic Duplication Merger", 
      status: "Idle", 
      color: "slate",
      desc: "Calculates similarity indices (Jaccard and Gemini semantic embeddings) to auto-link duplicate support logs or Slack messages under one master issue.",
      payload: {
        agent_id: "AGT-09",
        similarity_embedding_model: "text-embedding-004",
        jaccard_overlap_weight: 0.3,
        duplicate_clumps_found: 2,
        auto_resolve_duplicates: true
      }
    },
    { 
      id: "agt-10", 
      num: 10,
      name: "Prioritization Agent", 
      role: "Weighted Mathematical Engine", 
      status: "Idle", 
      color: "slate",
      desc: "Calculates the signature 0-100 priority score using the 7 distinct weighted enterprise factor matrices (Severity, Deadline, SLA, Escalation, etc.).",
      payload: {
        agent_id: "AGT-110",
        scoring_weights: {
          severity: 0.30,
          deadline: 0.20,
          business_impact: 0.15,
          customer_escalation: 0.15,
          dependencies: 0.10,
          team_blocking: 0.05,
          ticket_age: 0.05
        },
        calibration_runs_today: 140
      }
    },
    { 
      id: "agt-11", 
      num: 11,
      name: "Trust & Explainability Agent", 
      role: "Evidence Timeline & Counterfactuals", 
      status: "Calibrating", 
      color: "indigo",
      desc: "The signature auditor. Generates the evidence logs, attributions, counterfactual if-else constraints, and expected business impacts for engineering audit.",
      payload: {
        agent_id: "AGT-11",
        generates_evidence_timeline: true,
        counterfactual_generation: "ACTIVE",
        explainability_coverage: "100%",
        safety_audit_logs: ["LOG-KEY-392", "LOG-POOL-102"]
      }
    },
    { 
      id: "agt-12", 
      num: 12,
      name: "Planning Agent", 
      role: "Schedule & Calendar Allocator", 
      status: "Idle", 
      color: "slate",
      desc: "Maps tasks to deep-work calendar spots, allocating work based on estimated hours, team meetings, and preferred productive intervals.",
      payload: {
        agent_id: "AGT-12",
        schedule_algorithm: "Greedy-Interval-Focus",
        calendar_integration: "Google Calendar API",
        focus_block_size_minutes: 90,
        daily_utilization_ratio: "84.5%"
      }
    },
    { 
      id: "agt-13", 
      num: 13,
      name: "Memory Agent", 
      role: "Continuous Personalization Loop", 
      status: "Calibrating", 
      color: "indigo",
      desc: "Stores developer feedback, completed tasks, and manual priority overrides to dynamically calibrate agent heuristics over time.",
      payload: {
        agent_id: "AGT-13",
        learned_preferred_hours: "09:00 - 12:00",
        active_overrides_stored: 4,
        drift_rate: "0.02%",
        model_realignment_triggered: false
      }
    },
    { 
      id: "agt-14", 
      num: 14,
      name: "Notification Agent", 
      role: "SLA SLA Warning Broker", 
      status: "Polling & Listening", 
      color: "emerald",
      desc: "Dispatches smart desktop warnings, critical pager notifications, and Slack briefings only when P1 escalations or SLA breaches occur.",
      payload: {
        agent_id: "AGT-14",
        alert_channels: ["System-Toast", "Push-Notify", "Slack-Hook"],
        suppression_mode_active: true,
        last_notified_event: "P1 Incident Auto-Triage #1"
      }
    },
    { 
      id: "agt-15", 
      num: 15,
      name: "Conversational Agent", 
      role: "Natural Language Telemetry Query", 
      status: "Polling & Listening", 
      color: "emerald",
      desc: "Powers the real-time chat. Allows developers to query why tasks are prioritized, request custom daily summaries, and compile sprint logs.",
      payload: {
        agent_id: "AGT-15",
        chat_model: "gemini-3.5-flash",
        session_messages: 5,
        cited_evidence_sources_count: 12,
        system_instructions: "Strictly adhere to developer-facing, objective telemetry"
      }
    }
  ];

  const activeAgent = agentsList.find(a => a.id === selectedAgentId) || agentsList[10];

  // Run the Agent-vs-Agent Debate
  const handleStartDebate = () => {
    if (!debateTaskA || !debateTaskB || debateTaskA === debateTaskB) return;
    
    setIsDebating(true);
    setDebateResult(null);
    setDebateDialogue([]);

    const tA = tasks.find(t => t.id === debateTaskA);
    const tB = tasks.find(t => t.id === debateTaskB);

    if (!tA || !tB) {
      setIsDebating(false);
      return;
    }

    // Step-by-step simulated debate dialogues mimicking Agent interactions from PRD
    const dialogues = [
      {
        sender: "Agent 10 (Prioritization Agent)",
        role: "Weighted scoring engine",
        avatar: "🤖",
        text: `Initializing backlog priority analysis for comparison request. [Task A]: "${tA.title}" (Score: ${tA.priorityScore}) vs. [Task B]: "${tB.title}" (Score: ${tB.priorityScore}). There is a high overlap/risk. Let's debate which deserves core slot allocation.`,
        time: "0.0s"
      },
      {
        sender: "Agent 11 (Trust & Explainability Agent)",
        role: "Attribution and Counterfactual reviewer",
        avatar: "⭐",
        text: `Inspecting [Task A] ("${tA.title}"): This task has a score of ${tA.priorityScore} originating from channel: ${tA.source}. The primary evidence is: "${tA.evidence[0] || 'Operational logs'}" and the critical consequence is: "${tA.impactIfIgnored}". If we downgrade this, the system risk index shoots up.`,
        time: "1.2s"
      },
      {
        sender: "Agent 11 (Trust & Explainability Agent)",
        role: "Attribution and Counterfactual reviewer",
        avatar: "⭐",
        text: `Conversely, inspecting [Task B] ("${tB.title}"): It has a score of ${tB.priorityScore} originating from: ${tB.source}. The impact profile cites: "${tB.impactIfIgnored}". The customer escalation matrix is heavily saturated here.`,
        time: "2.4s"
      },
      {
        sender: "Agent 12 (Planning Agent)",
        role: "Schedule & Capacity Allocator",
        avatar: "📅",
        text: `Capacity context: Engineer Sathvika Erumalla has a deep-work block scheduled. If we prioritize [Task A] first, it takes an estimated 1.5 hours, leaving adequate time to start [Task B] at 10:30 AM. However, if [Task B] has an active SLA deadline clock ticking, we risk breach.`,
        time: "3.6s"
      },
      {
        sender: "Agent 13 (Memory Agent)",
        role: "Feedback override analyzer",
        avatar: "🧠",
        text: `Historical check: Sathvika has historically prioritized security and database outage tasks in 100% of cases. My memory recommendation is to resolve this debate in favor of the higher-urgency security or active downtime item, but human intervention is requested.`,
        time: "4.8s"
      }
    ];

    // Trigger dialogue messages sequentially
    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx < dialogues.length) {
        setDebateDialogue(prev => [...prev, dialogues[currentIdx]]);
        currentIdx++;
      } else {
        clearInterval(interval);
        setIsDebating(false);
      }
    }, 1000);
  };

  const handleResolveDebate = (winnerId: string) => {
    const winnerTask = tasks.find(t => t.id === winnerId);
    if (!winnerTask) return;
    
    setDebateResult(winnerTask.title);
    
    // Log resolution to system memory
    setMemoryLogs(prev => [
      {
        id: Date.now(),
        time: "Just Now",
        type: "positive",
        msg: `Debate resolved by engineer. Selected "${winnerTask.title}" as supreme ranking priority. Calibration updated.`
      },
      ...prev
    ]);
  };

  const handleApplyCalibration = () => {
    setIsCalibrated(true);
    // Log to memory
    setMemoryLogs(prev => [
      {
        id: Date.now(),
        time: "Just Now",
        type: "positive",
        msg: `Applied model realignment! Reduced Slack noise coefficient by -15% and boosted Jira security priority weighting.`
      },
      ...prev
    ]);
    setTimeout(() => {
      setIsCalibrated(false);
    }, 2500);
  };

  return (
    <div className="space-y-6" id="trust-center-view">
      
      {/* Tab Selector Header */}
      <div className="bg-white border border-slate-100 rounded-2xl p-2 shadow-xs flex flex-wrap gap-2">
        <button
          onClick={() => setActiveSubTab("calibration")}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === "calibration"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Explainability & Timeline</span>
        </button>

        <button
          onClick={() => setActiveSubTab("agents")}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === "agents"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>Specialized Agent Network</span>
          <span className="bg-emerald-100 text-emerald-800 text-[9px] px-1.5 py-0.5 rounded-full font-bold animate-pulse">15</span>
        </button>

        <button
          onClick={() => setActiveSubTab("debate")}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === "debate"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Agent Debate Arena</span>
          <span className="bg-indigo-100 text-indigo-800 text-[9px] px-1.5 py-0.5 rounded-full font-bold">Dual</span>
        </button>

        <button
          onClick={() => setActiveSubTab("memory")}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === "memory"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <Brain className="w-4 h-4" />
          <span>Continuous Learning & Memory</span>
        </button>
      </div>

      {/* SUB-TAB 1: CALIBRATION & TIMELINE */}
      {activeSubTab === "calibration" && (
        <div className="space-y-6">
          {/* Top Gauges Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Overall Model Trust Gauge */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-indigo-600 font-extrabold uppercase tracking-widest block">System Telemetry</span>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Overall Model Trust Score</h3>
                <div className="flex items-baseline space-x-1">
                  <span className="text-4xl font-extrabold text-indigo-600">95%</span>
                  <span className="text-xs text-emerald-600 font-bold">↑2% this week</span>
                </div>
              </div>

              {/* Simple Vector Gauge */}
              <div className="py-4 flex justify-center">
                <div className="relative w-32 h-16 overflow-hidden">
                  <div className="absolute top-0 left-0 w-32 h-32 rounded-full border-[10px] border-slate-100" />
                  <div 
                    className="absolute top-0 left-0 w-32 h-32 rounded-full border-[10px] border-indigo-600 transition-transform duration-1000 origin-center"
                    style={{ clipPath: "polygon(0 0, 100% 0, 100% 50%, 0 50%)", transform: "rotate(162deg)" }}
                  />
                  <div className="absolute bottom-0 inset-x-0 text-center font-mono font-extrabold text-xs text-slate-700">
                    Calibrated
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-gray-500 font-medium text-center">
                Derived from 12 task overrides against 140 AI-driven backlog triage decisions.
              </p>
            </div>

            {/* Model Attribution Weights */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Model Attribution Weights</h3>
                <div className="space-y-3">
                  {[
                    { label: "Severity Factor (30%)", pct: 30, color: "bg-indigo-600" },
                    { label: "Deadline Proximity (20%)", pct: 20, color: "bg-purple-600" },
                    { label: "Business Impact (15%)", pct: 15, color: "bg-pink-600" },
                    { label: "Customer Escalation (15%)", pct: 15, color: "bg-emerald-600" },
                    { label: "Dependencies & Blocker (15%)", pct: 15, color: "bg-amber-500" },
                    { label: "Age & Friction (5%)", pct: 5, color: "bg-rose-500" }
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-[10px] font-extrabold">
                        <span className="text-slate-500">{item.label}</span>
                        <span className="text-slate-800">{item.pct}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
                        <div className={`h-full ${item.color}`} style={{ width: `${item.pct * 3.3}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Accuracy Drift */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">AI Accuracy Drift Tracker</h3>
                <div className="grid grid-cols-3 gap-2 text-center py-2">
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <span className="block text-[10px] font-bold text-gray-400">Week 1</span>
                    <span className="block text-sm font-extrabold text-slate-700">96%</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <span className="block text-[10px] font-bold text-gray-400">Week 2</span>
                    <span className="block text-sm font-extrabold text-slate-700">95%</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl border-amber-200 bg-amber-50/20">
                    <span className="block text-[10px] font-bold text-amber-500">Week 3</span>
                    <span className="block text-sm font-extrabold text-amber-700">91%</span>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex items-start space-x-2">
                <AlertTriangle className="w-4.5 h-4.5 text-amber-600 shrink-0" />
                <p className="text-[10px] text-amber-800 leading-normal font-bold">
                  <strong>Priority Drift warning:</strong> Manual overrides on pool exhaustion tickets registered minor drift. Continuous memory learning loop is re-aligning.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Stepper Details section */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-gray-800 flex items-center">
                  <Shield className="w-5 h-5 mr-1.5 text-indigo-600" />
                  Priority Evidence Timeline & Counterfactuals
                </h3>
                <p className="text-xs text-gray-400">
                  Select a task to review its mathematical attribution chain, citations, and risk-modeling.
                </p>
              </div>

              <select
                value={selectedTaskEvidence}
                onChange={(e) => setSelectedTaskEvidence(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none font-bold text-slate-700"
              >
                {tasks.map(t => (
                  <option key={t.id} value={t.id}>
                    [{t.externalId}] {t.title.substring(0, 40)}...
                  </option>
                ))}
              </select>
            </div>

            {activeTaskObj ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Stepper (7 cols) */}
                <div className="lg:col-span-7 space-y-4">
                  <h4 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider flex items-center">
                    <Activity className="w-4.5 h-4.5 text-indigo-600 mr-1.5" />
                    Attribution Chain Sequence
                  </h4>

                  <div className="relative border-l-2 border-indigo-100 pl-6 space-y-4 ml-2 my-2">
                    {/* Step 1: Source */}
                    <div className="relative">
                      <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-indigo-600 bg-white" />
                      <p className="text-xs font-extrabold text-slate-800">
                        Signal Ingested from {activeTaskObj.source}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                        Coded external identifier: {activeTaskObj.externalId}
                      </p>
                    </div>

                    {/* Step 2: Extraction context */}
                    <div className="relative">
                      <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-indigo-600 bg-white" />
                      <p className="text-xs font-extrabold text-slate-800">
                        Extraction Confidence Matrix
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Agent calculated a high fidelity confidence of <strong>{activeTaskObj.confidenceScore}%</strong> based on telemetry density.
                      </p>
                    </div>

                    {/* Step 3: Specific Evidence */}
                    <div className="relative">
                      <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-indigo-600 bg-white" />
                      <p className="text-xs font-extrabold text-slate-800">
                        Cited Telemetry Citations
                      </p>
                      <ul className="list-disc list-inside text-[11px] text-slate-500 space-y-1 mt-1 pl-1">
                        {activeTaskObj.evidence.map((ev, idx) => (
                          <li key={idx} className="font-medium">"{ev}"</li>
                        ))}
                      </ul>
                    </div>

                    {/* Step 4: Final priority resolution */}
                    <div className="relative">
                      <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-indigo-600 bg-white" />
                      <p className="text-xs font-extrabold text-slate-800">
                        Priority Calibrated: {activeTaskObj.priority.toUpperCase()} ({activeTaskObj.priorityScore}/100)
                      </p>
                      <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                        {activeTaskObj.reasoning}
                      </p>
                    </div>
                  </div>

                  {/* Counterfactual */}
                  <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 space-y-1 mt-4">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">
                      Counterfactual Analysis (If-Else)
                    </span>
                    <p className="text-xs text-indigo-950 font-bold leading-relaxed">
                      💡 If {activeTaskObj.source} escalation constraints were removed, or if raw keyword density dropped, this task score would fall by <strong>-35 points</strong>, ranking it as a {activeTaskObj.priorityScore - 35 > 50 ? "MEDIUM" : "LOW"} item.
                    </p>
                  </div>
                </div>

                {/* Impact comparisons (5 cols) */}
                <div className="lg:col-span-5 space-y-4">
                  <h4 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider flex items-center">
                    <Zap className="w-4.5 h-4.5 text-indigo-600 mr-1.5" />
                    Impact Risk Profile
                  </h4>

                  <div className="space-y-3">
                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 space-y-1.5">
                      <h5 className="text-xs font-extrabold text-emerald-800 flex items-center space-x-1.5">
                        <ThumbsUp className="w-4 h-4 text-emerald-600" />
                        <span>Action A: Follow AI Triage</span>
                      </h5>
                      <ul className="space-y-1 text-[11px] text-emerald-950 font-bold">
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Immediate rotation/fix completes SLA safely</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Downtime risk reduced to ~0%</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>VP alignment remains green</span>
                        </li>
                      </ul>
                    </div>

                    <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-4 space-y-1.5">
                      <h5 className="text-xs font-extrabold text-rose-800 flex items-center space-x-1.5">
                        <ThumbsDown className="w-4 h-4 text-rose-600" />
                        <span>Action B: Ignore / Suppress</span>
                      </h5>
                      <p className="text-[11px] text-rose-950 font-bold leading-relaxed">
                        ❌ Direct Consequence: {activeTaskObj.impactIfIgnored}
                      </p>
                      <p className="text-[10px] text-rose-800 font-medium">
                        Will trigger immediate SLA breach alert cascading to ServiceNow and core PagerDuty alerts.
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs font-bold">
                No active tasks to display explainability models.
              </div>
            )}
          </div>

          {/* Audit Override Form */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs">
            <div className="space-y-1 mb-4">
              <h3 className="text-sm font-extrabold text-gray-800 flex items-center">
                <Sliders className="w-5 h-5 mr-1.5 text-indigo-600" />
                Manual Override Audit Ledger
              </h3>
              <p className="text-xs text-gray-400">
                Correct the AI's priority models. Every adjustment forces immediate re-calibration and system memory adaptation.
              </p>
            </div>

            <form onSubmit={handleOverrideSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Target Task to Correct:</label>
                  <select 
                    value={overrideTaskId}
                    onChange={(e) => setOverrideTaskId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none font-bold text-slate-700"
                  >
                    {tasks.map(t => (
                      <option key={t.id} value={t.id}>[{t.externalId}] {t.title.substring(0, 35)}...</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">New Corrected Priority:</label>
                  <select 
                    value={overridePriority}
                    onChange={(e) => setOverridePriority(e.target.value as TaskPriority)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none font-bold text-slate-700"
                  >
                    <option value="critical">Critical (Slot #1 Allocation)</option>
                    <option value="high">High (Sprint Target)</option>
                    <option value="medium">Medium (Standard Backlog)</option>
                    <option value="low">Low (De-prioritized Idea)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Mandatory Calibration Audit Reason:</label>
                  <select 
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none font-bold text-slate-700"
                  >
                    <option value="">-- Choose Audit Reason --</option>
                    <option value="Done: Already solved or bypassed manually.">Done: Already solved or bypassed manually.</option>
                    <option value="Operational: Wrong priority score. External client SLA is lower.">Operational: Wrong priority score. External client SLA is lower.</option>
                    <option value="Dependency: Blocked on external provider integration window.">Dependency: Blocked on external provider integration window.</option>
                    <option value="Noise: Slack DM was general chatter, not a formal bug incident.">Noise: Slack DM was general chatter, not a formal bug incident.</option>
                    <option value="Custom: Custom developer schedule adjustment.">Custom: Custom developer schedule adjustment.</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={!overrideReason}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-extrabold text-xs py-2.5 px-5 rounded-xl cursor-pointer transition-all shadow-xs"
                >
                  Write Override & Calibrate Engine
                </button>

                {showOverrideConfirm && (
                  <span className="text-emerald-600 font-bold text-xs flex items-center animate-pulse">
                    <CheckCircle2 className="w-4 h-4 mr-1.5" /> Checked & Logged to Memory Agent!
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: SPECIALIZED AGENT DIRECTORY */}
      {activeSubTab === "agents" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Agents directory (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-gray-800 flex items-center">
                <Cpu className="w-5 h-5 mr-1.5 text-indigo-600" />
                Specialized Autonomous Agent Grid
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Explore the 15 synchronized micro-agents that continuously ingest, normalize, and score your backlog.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[550px] overflow-y-auto pr-1">
              {agentsList.map(agt => {
                const isSelected = agt.id === selectedAgentId;
                const isPolling = agt.status === "Polling & Listening";
                const isAnalyzing = agt.status === "Analyzing" || agt.status === "Calibrating";
                
                return (
                  <button
                    key={agt.id}
                    onClick={() => setSelectedAgentId(agt.id)}
                    className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between h-36 ${
                      isSelected 
                        ? "border-indigo-600 bg-indigo-50/10 shadow-xs" 
                        : "border-slate-100 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-indigo-600 font-bold uppercase">Agent #{agt.num}</span>
                        <div className="flex items-center space-x-1">
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            isPolling ? "bg-emerald-500 animate-ping" : isAnalyzing ? "bg-amber-500 animate-pulse" : "bg-slate-400"
                          }`} />
                          <span className="text-[9px] text-slate-400 font-extrabold font-mono">{agt.status}</span>
                        </div>
                      </div>
                      <h4 className="text-xs font-black text-slate-800">{agt.name}</h4>
                      <p className="text-[10px] text-slate-400 font-medium leading-tight">{agt.role}</p>
                    </div>

                    <div className="text-[10px] text-slate-500 font-medium line-clamp-2 mt-2">
                      {agt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right JSON payload visualizer (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 shadow-xs flex flex-col h-full min-h-[550px]">
            <div className="border-b border-slate-100 pb-3 mb-4">
              <span className="text-[10px] font-black uppercase text-indigo-600">Inter-Agent JSON Communication Protocol</span>
              <h4 className="text-xs font-black text-slate-800 mt-1">{activeAgent.name} Status</h4>
            </div>

            <div className="flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">JSON Message Payload Enriched</span>
                  <pre className="text-[11px] font-mono text-indigo-950 font-bold whitespace-pre-wrap overflow-x-auto leading-relaxed max-h-[300px]">
                    {JSON.stringify(activeAgent.payload, null, 2)}
                  </pre>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Pipeline Subscription Schema</span>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    This agent actively communicates using the TaskPilot AI schema protocol, outputting structured decisions directly to downstream components before reaching the **Prioritization Agent**.
                  </p>
                </div>
              </div>

              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-indigo-600 uppercase">System Integrity</span>
                  <span className="block text-xs font-extrabold text-indigo-950">Encryption Matrix Verified</span>
                </div>
                <Lock className="w-5 h-5 text-indigo-600" />
              </div>
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 3: AGENT DEBATE ARENA */}
      {activeSubTab === "debate" && (
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6">
          <div className="space-y-1 border-b border-slate-100 pb-4">
            <h3 className="text-sm font-extrabold text-gray-800 flex items-center">
              <MessageSquare className="w-5 h-5 mr-1.5 text-indigo-600" />
              Agent Debate Arena (Head-to-Head Logic)
            </h3>
            <p className="text-xs text-gray-400">
              When backlog items have close priorities or conflicting impact parameters, specialized agents initiate a structured debate to propose the safest schedule alignment.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Controls & Selection (4 cols) */}
            <div className="lg:col-span-4 bg-slate-50/50 border border-slate-100 rounded-2xl p-5 space-y-4">
              <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wider block">Initiate New Debate Duel</span>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Choose Task A:</label>
                  <select
                    value={debateTaskA}
                    onChange={(e) => setDebateTaskA(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-bold text-slate-700"
                  >
                    {tasks.map(t => (
                      <option key={t.id} value={t.id}>[{t.externalId}] {t.title.substring(0, 30)}...</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Choose Task B:</label>
                  <select
                    value={debateTaskB}
                    onChange={(e) => setDebateTaskB(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-bold text-slate-700"
                  >
                    {tasks.map(t => (
                      <option key={t.id} value={t.id}>[{t.externalId}] {t.title.substring(0, 30)}...</option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleStartDebate}
                  disabled={isDebating || debateTaskA === debateTaskB}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl cursor-pointer disabled:opacity-40 transition-all flex items-center justify-center space-x-2 shadow-xs"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{isDebating ? "Simulating AI Debate..." : "Run Agent-vs-Agent Debate"}</span>
                </button>
              </div>

              {debateDialogue.length > 0 && !isDebating && (
                <div className="bg-white border border-indigo-100 rounded-2xl p-4 space-y-3 animate-fade-in">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Engineer Arbitration Panel</span>
                  <p className="text-[11px] text-slate-600 font-medium">
                    Agents have finalized their respective defense logs. Choose the winner to force priority override calibration:
                  </p>
                  
                  <div className="space-y-2">
                    <button
                      onClick={() => handleResolveDebate(debateTaskA)}
                      className="w-full bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-100 rounded-xl p-2 text-[10px] font-bold text-left block truncate transition-all cursor-pointer"
                    >
                      🏆 Resolve in favor of Task A
                    </button>
                    <button
                      onClick={() => handleResolveDebate(debateTaskB)}
                      className="w-full bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-100 rounded-xl p-2 text-[10px] font-bold text-left block truncate transition-all cursor-pointer"
                    >
                      🏆 Resolve in favor of Task B
                    </button>
                  </div>
                </div>
              )}

              {debateResult && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-[11px] text-emerald-800 font-bold animate-pulse">
                  ✔ Debate Resolved: System has re-allocated capacity schedules to favor "{debateResult}".
                </div>
              )}
            </div>

            {/* Right Chat Terminal Container (8 cols) */}
            <div className="lg:col-span-8 flex flex-col min-h-[400px] border border-slate-200 rounded-2xl overflow-hidden bg-slate-900 text-slate-100 font-mono text-xs">
              
              {/* Terminal Titlebar */}
              <div className="bg-slate-800 px-4 py-2 flex items-center justify-between border-b border-slate-700">
                <div className="flex items-center space-x-2">
                  <Terminal className="w-4 h-4 text-indigo-400" />
                  <span className="text-[11px] font-bold text-slate-300">Agent Debate Logic Session v1.0.8</span>
                </div>
                <div className="flex space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="w-2 h-2 rounded-full bg-yellow-500" />
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                </div>
              </div>

              {/* Chat Thread */}
              <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[380px]">
                {debateDialogue.length > 0 ? (
                  debateDialogue.map((chat, idx) => (
                    <div key={idx} className="space-y-1.5 border-b border-slate-800 pb-2 animate-fade-in">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-base">{chat.avatar}</span>
                          <span className="font-bold text-indigo-400">{chat.sender}</span>
                          <span className="text-[10px] text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">
                            {chat.role}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500">{chat.time}</span>
                      </div>
                      <p className="text-slate-300 pl-6 leading-relaxed font-sans">{chat.text}</p>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-slate-500 font-sans py-16">
                    <Brain className="w-8 h-8 text-slate-700 animate-pulse" />
                    <p className="text-xs">No active debate running.</p>
                    <p className="text-[10px] text-slate-600">Select two conflicting backlog items on the left and click 'Run Debate' to trigger agent dialog.</p>
                  </div>
                )}

                {isDebating && (
                  <div className="flex items-center space-x-2 text-indigo-400 animate-pulse py-2">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Processing next adversarial argument vector...</span>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SUB-TAB 4: MEMORY & CONTINUOUS LEARNING */}
      {activeSubTab === "memory" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left calibration logic & drift alerts (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6">
            <div>
              <h3 className="text-sm font-extrabold text-gray-800 flex items-center">
                <Brain className="w-5 h-5 mr-1.5 text-indigo-600" />
                Adaptive Memory Agent System
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                The Memory Agent continuously observes developer behavior, preference profiles, and priority corrections to re-calculate weight coefficients.
              </p>
            </div>

            {/* Custom real-time Drift alert trigger from PRD */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-extrabold text-amber-800 flex items-center space-x-1.5">
                <AlertTriangle className="w-4.5 h-4.5 text-amber-600 animate-bounce" />
                <span>Urgent Calibration Alert: Drift Detected</span>
              </h4>
              <p className="text-xs text-amber-900 leading-relaxed font-bold">
                "You've overridden Slack-based priorities four times this week. I've detected a ranking quality mismatch on informal chat channels. I suggest adjusting Slack's baseline coefficient until more hard Jira evidence supports them."
              </p>
              
              <div className="flex items-center space-x-3 pt-1">
                <button
                  onClick={handleApplyCalibration}
                  disabled={isCalibrated}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs py-2 px-3.5 rounded-xl cursor-pointer transition-colors shadow-xs"
                >
                  {isCalibrated ? "Calibrated Successfully!" : "Apply Calibration Adjustment"}
                </button>
              </div>
            </div>

            {/* Dynamic visual slider demonstrating weights */}
            <div className="space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Active Developer Profile Matrices</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold block">Peak Deep-Work Interval</span>
                  <span className="text-xs font-black text-slate-800 flex items-center mt-1">
                    <Clock className="w-3.5 h-3.5 text-indigo-600 mr-1.5" />
                    09:00 AM - 12:00 PM (Learned)
                  </span>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold block">Preferred Operational Urgency</span>
                  <span className="text-xs font-black text-slate-800 flex items-center mt-1">
                    <Sliders className="w-3.5 h-3.5 text-indigo-600 mr-1.5" />
                    Database & Security SLA (Heavy weight)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right memory logs feed (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 shadow-xs flex flex-col h-full min-h-[450px]">
            <div className="border-b border-slate-100 pb-3 mb-4">
              <span className="text-[10px] font-black uppercase text-indigo-600">Reliability Ledger & Memory Logs</span>
              <h4 className="text-xs font-black text-slate-800 mt-1">System Audit Timeline</h4>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {memoryLogs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-50/70 border border-slate-100 rounded-xl space-y-1 text-[11px] animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                      log.type === "override" ? "bg-amber-100 text-amber-800" :
                      log.type === "preference" ? "bg-indigo-100 text-indigo-800" :
                      "bg-emerald-100 text-emerald-800"
                    }`}>
                      {log.type}
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">{log.time}</span>
                  </div>
                  <p className="text-slate-600 font-bold leading-normal">{log.msg}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
