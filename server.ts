import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Task, 
  ChatMessage, 
  TrustAnalytics, 
  TaskPriority, 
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
} from "./src/types";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with check
let ai: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY;

if (API_KEY && API_KEY !== "MY_GEMINI_API_KEY" && API_KEY.trim() !== "") {
  try {
    ai = new GoogleGenAI({
      apiKey: API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini AI Engine successfully initialized.");
  } catch (err) {
    console.error("Failed to initialize Gemini AI Engine:", err);
  }
} else {
  console.warn("⚠️ GEMINI_API_KEY environment variable is not configured. Falling back to local deterministic rule-based explainability.");
}

// Helper to load JSON datasets
function loadDataset<T>(filename: string, defaultValue: T): T {
  try {
    const filePath = path.join(process.cwd(), "src", "data", filename);
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error(`Error loading dataset ${filename}:`, err);
  }
  return defaultValue;
}

// Initial seed industrial datasets
const initialPlants: Plant[] = loadDataset("plants.json", []);
const initialEngineers: Engineer[] = loadDataset("engineers.json", []);
const initialEquipment: Equipment[] = loadDataset("equipment.json", []);
const initialTasks: Task[] = loadDataset("maintenance_tasks.json", []);
const initialAlerts: MachineAlert[] = loadDataset("machine_alerts.json", []);
const initialReports: InspectionReport[] = loadDataset("inspection_reports.json", []);
const initialNotes: OperatorNote[] = loadDataset("operator_notes.json", []);
const initialLogs: MaintenanceLog[] = loadDataset("maintenance_logs.json", []);
const initialEmails: MaintenanceEmail[] = loadDataset("emails.json", []);
const initialHandovers: ShiftHandover[] = loadDataset("shift_handover.json", []);

// Live state in memory
let tasks: Task[] = [...initialTasks];
let plants: Plant[] = [...initialPlants];
let engineers: Engineer[] = [...initialEngineers];
let equipment: Equipment[] = [...initialEquipment];
let machineAlerts: MachineAlert[] = [...initialAlerts];
let inspectionReports: InspectionReport[] = [...initialReports];
let operatorNotes: OperatorNote[] = [...initialNotes];
let maintenanceLogs: MaintenanceLog[] = [...initialLogs];
let emails: MaintenanceEmail[] = [...initialEmails];
let shiftHandovers: ShiftHandover[] = [...initialHandovers];

let chatHistory: ChatMessage[] = [
  {
    id: "welcome",
    sender: "assistant",
    text: "Hello! I am TaskPilot AI, your industrial Edge AI + Agentic Chief of Staff. I am active across Plant A, Plant B, and Plant C monitoring 100 equipment assets, 40 real-time machine alerts, field inspection logs, operator notes, and 50 active maintenance tasks. How can I assist you with task prioritization, engineer workload, or equipment health today?",
    timestamp: new Date().toISOString()
  }
];

// Helper to determine priority bucket from score
function getPriorityFromScore(score: number): TaskPriority {
  if (score >= 90) return 'critical';
  if (score >= 75) return 'high';
  if (score >= 50) return 'medium';
  return 'low';
}

// REST Endpoints
app.get("/api/tasks", (req, res) => res.json(tasks));
app.get("/api/plants", (req, res) => res.json(plants));
app.get("/api/engineers", (req, res) => res.json(engineers));
app.get("/api/equipment", (req, res) => res.json(equipment));
app.get("/api/alerts", (req, res) => res.json(machineAlerts));
app.get("/api/reports", (req, res) => res.json(inspectionReports));
app.get("/api/notes", (req, res) => res.json(operatorNotes));
app.get("/api/logs", (req, res) => res.json(maintenanceLogs));
app.get("/api/emails", (req, res) => res.json(emails));
app.get("/api/handovers", (req, res) => res.json(shiftHandovers));

// Single payload endpoint for fast load
app.get("/api/datasets", (req, res) => {
  res.json({
    tasks,
    plants,
    engineers,
    equipment,
    machineAlerts,
    inspectionReports,
    operatorNotes,
    maintenanceLogs,
    emails,
    shiftHandovers
  });
});

// Reset tasks
app.post("/api/tasks/reset", (req, res) => {
  tasks = loadDataset("maintenance_tasks.json", []);
  res.json({ message: "System tasks successfully reset to initial industrial seed dataset.", tasks });
});

// Manual task creation / Conversion from AI Inbox
app.post("/api/tasks", (req, res) => {
  const newTask: Task = {
    id: req.body.id || `task-${Date.now()}`,
    taskId: req.body.taskId || `TASK-${Date.now().toString().slice(-4)}`,
    title: req.body.title || "Untitled Industrial Task",
    description: req.body.description || "",
    status: req.body.status || "pending",
    priority: req.body.priority || "medium",
    priorityScore: req.body.priorityScore || 65,
    source: req.body.source || "Operator Note",
    externalId: req.body.externalId || req.body.taskId || `TASK-${Math.floor(Math.random() * 9000) + 1000}`,
    createdAt: new Date().toISOString(),
    deadline: req.body.deadline || new Date(Date.now() + 24 * 3600000).toISOString(),
    assignee: req.body.assignedEngineer || req.body.assignee || "Elena Rostova",
    assignedEngineer: req.body.assignedEngineer || "Elena Rostova",
    equipmentId: req.body.equipmentId || "EQ-001",
    equipmentName: req.body.equipmentName || "Industrial Asset",
    plant: req.body.plant || "Plant A",
    location: req.body.location || "Main Bay",
    severity: req.body.severity || req.body.priority || "medium",
    estimatedDuration: req.body.estimatedDuration || "2.0h",
    equipmentCriticality: req.body.equipmentCriticality || "High",
    productionImpact: req.body.productionImpact || "Medium",
    trustScore: req.body.trustScore || 92,
    confidenceScore: req.body.confidenceScore || 90,
    reasoning: req.body.reasoning || req.body.reason || "Converted from industrial operational alert.",
    evidence: req.body.evidence || ["Sensor reading anomaly"],
    impactIfIgnored: req.body.impactIfIgnored || "Potential line slowdown or unscheduled stop.",
    dependencies: req.body.dependencies || [],
    blockers: [],
    isDuplicate: false,
    duplicateOf: null,
    correlations: [],
    feedbackOverride: null
  };
  tasks.unshift(newTask);
  res.json(newTask);
});

// Update task status
app.patch("/api/tasks/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const task = tasks.find(t => t.id === id || t.taskId === id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }
  task.status = status;
  res.json(task);
});

// Priority override (continuous training feedback loop)
app.post("/api/tasks/:id/override", (req, res) => {
  const { id } = req.params;
  const { priority, overrideReason } = req.body;
  const task = tasks.find(t => t.id === id || t.taskId === id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  const scores: Record<TaskPriority, number> = {
    critical: 95,
    high: 80,
    medium: 60,
    low: 30
  };

  const originalPriority = task.priority;
  const originalScore = task.priorityScore;

  task.feedbackOverride = {
    originalPriority,
    originalScore,
    overriddenPriority: priority,
    overrideReason,
    updatedAt: new Date().toISOString()
  };

  task.priority = priority;
  task.priorityScore = scores[priority as TaskPriority];
  task.reasoning = `Priority adjusted by engineer: "${overrideReason}". Edge AI continuous learning override applied.`;

  res.json(task);
});

// Link duplicates
app.post("/api/tasks/merge", (req, res) => {
  const { primaryId, duplicateId, relationType } = req.body;
  const primaryTask = tasks.find(t => t.id === primaryId || t.taskId === primaryId);
  const duplicateTask = tasks.find(t => t.id === duplicateId || t.taskId === duplicateId);

  if (!primaryTask || !duplicateTask) {
    return res.status(404).json({ error: "One or both tasks not found" });
  }

  duplicateTask.isDuplicate = true;
  duplicateTask.duplicateOf = primaryId;
  
  if (!primaryTask.correlations.some(c => c.externalId === duplicateTask.externalId)) {
    primaryTask.correlations.push({
      source: duplicateTask.source,
      externalId: duplicateTask.externalId,
      relationship: relationType || "Duplicate Task"
    });
  }

  res.json({ primaryTask, duplicateTask });
});

// Retry helper function for resilient Gemini API calls
async function callGeminiWithRetry<T>(
  fn: () => Promise<T>,
  retries = 3,
  delayMs = 300
): Promise<T> {
  let lastError: any;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const errMsg = err.message || "";
      const isTransient = 
        errMsg.includes("503") || 
        errMsg.includes("UNAVAILABLE") || 
        errMsg.includes("429") || 
        errMsg.includes("demand") ||
        err.status === 503 ||
        err.status === 429 ||
        err.code === 503 ||
        err.code === 429;
        
      if (isTransient && attempt < retries) {
        const backoff = delayMs * Math.pow(2, attempt - 1);
        console.warn(`⚠️ Gemini API transient error (attempt ${attempt}/${retries}): ${errMsg}. Retrying in ${backoff}ms...`);
        await new Promise((resolve) => setTimeout(resolve, backoff));
      } else {
        throw err;
      }
    }
  }
  throw lastError;
}

// Local rule-based heuristic fallback model for task extraction
function localExtractTask(text: string, source: TaskSource): Task {
  const textLower = text.toLowerCase();
  let title = "";
  let description = "";
  let priorityScore = 65;
  let reasoning = "";
  let evidence: string[] = [];
  let impactIfIgnored = "";
  let priority: TaskPriority = "medium";

  if (textLower.includes("temperature") || textLower.includes("bearing") || textLower.includes("vibration") || textLower.includes("motor") || textLower.includes("stoppage")) {
    title = "Thermal / Vibration Anomaly Maintenance Request";
    description = `Ingested telemetry/operator report: "${text.substring(0, 150)}..."`;
    priorityScore = 94;
    priority = "critical";
    reasoning = "High severity physical telemetry alert. Motor/bearing temperature exceeding safe limits risks immediate friction weld and unannounced production line stoppage.";
    evidence = [
      `Keyword matches: ${[...new Set(["temperature", "bearing", "vibration", "motor"].filter(k => textLower.includes(k)))].join(", ")}`,
      `Communication excerpt: "${text.substring(0, 80).trim()}..."`
    ];
    impactIfIgnored = "Catastrophic mechanical failure leading to unplanned downtime and high component replacement costs.";
  } else if (textLower.includes("hydraulic") || textLower.includes("leak") || textLower.includes("pressure") || textLower.includes("pump")) {
    title = "Hydraulic Pressure Loss & Seepage Inspection";
    description = `Addressing hydraulic line pressure drop: "${text.substring(0, 150)}..."`;
    priorityScore = 88;
    priority = "high";
    reasoning = "Hydraulic pressure drop compromises press force and tool clamping integrity, risking off-spec parts.";
    evidence = [`Communication excerpt: "${text.substring(0, 80).trim()}..."`];
    impactIfIgnored = "Tool damage and pressure loss halting stamping/press operations.";
  } else {
    const firstLine = text.split("\n")[0] || "Operational Notice";
    title = firstLine.length > 50 ? firstLine.substring(0, 47) + "..." : firstLine;
    description = text.length > 200 ? text.substring(0, 197) + "..." : text;
    priorityScore = 60;
    priority = "medium";
    reasoning = "General operational maintenance log extracted from communication inbox.";
    evidence = [`Log excerpt: "${text.substring(0, 60).trim()}..."`];
    impactIfIgnored = "Gradual efficiency drop over shift cycle.";
  }

  return {
    id: `task-local-${Date.now()}`,
    taskId: `TASK-${Math.floor(Math.random() * 9000) + 1000}`,
    title,
    description,
    status: "pending",
    priority,
    priorityScore,
    source: source,
    externalId: `TASK-${Math.floor(Math.random() * 9000) + 1000}`,
    createdAt: new Date().toISOString(),
    deadline: new Date(Date.now() + 24 * 3600000).toISOString(),
    assignee: "Marcus Vance",
    assignedEngineer: "Marcus Vance",
    equipmentId: "EQ-001",
    equipmentName: "Industrial Asset",
    plant: "Plant A",
    location: "Main Bay",
    severity: priority,
    estimatedDuration: "2.0h",
    equipmentCriticality: "High",
    productionImpact: "Medium",
    trustScore: 92,
    confidenceScore: 88,
    reasoning: `⚠️ [LOCAL AI PARSER] ${reasoning}`,
    evidence,
    impactIfIgnored,
    dependencies: [],
    blockers: [],
    isDuplicate: false,
    duplicateOf: null,
    correlations: [],
    feedbackOverride: null
  };
}

// AI Ingestion & Task Extraction Endpoint
app.post("/api/tasks/extract", async (req, res) => {
  const { text, source } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Text is required for task extraction" });
  }

  const currentSource: TaskSource = source || "Operator Note";

  if (!ai) {
    const extractedTask = localExtractTask(text, currentSource);
    tasks.unshift(extractedTask);
    return res.json({
      success: true,
      fallbackMode: true,
      task: extractedTask,
      message: "Extracted task successfully using local Edge AI rules engine."
    });
  }

  try {
    const prompt = `You are TaskPilot AI, an Edge AI Industrial Maintenance Chief of Staff. Analyze this maintenance email, operator note, or inspection report and extract ONE actionable maintenance task:
    ---
    ${text}
    ---
    Source: ${currentSource}

    Return JSON:
    {
      "title": "string",
      "description": "string",
      "priorityScore": number (0-100),
      "reasoning": "string",
      "evidence": ["string"],
      "impactIfIgnored": "string",
      "equipmentName": "string",
      "plant": "Plant A" | "Plant B" | "Plant C",
      "estimatedDuration": "string (e.g. 2.5h)"
    }`;

    const response = await callGeminiWithRetry(async () => {
      return await ai!.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["title", "description", "priorityScore", "reasoning", "evidence", "impactIfIgnored"],
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              priorityScore: { type: Type.INTEGER },
              reasoning: { type: Type.STRING },
              evidence: { type: Type.ARRAY, items: { type: Type.STRING } },
              impactIfIgnored: { type: Type.STRING },
              equipmentName: { type: Type.STRING },
              plant: { type: Type.STRING },
              estimatedDuration: { type: Type.STRING }
            }
          }
        }
      });
    }, 3, 300);

    const parsed = JSON.parse(response.text?.trim() || "{}");
    const extractedScore = parsed.priorityScore || 65;
    const extractedPriority = getPriorityFromScore(extractedScore);

    const newTask: Task = {
      id: `task-ai-${Date.now()}`,
      taskId: `TASK-${Math.floor(Math.random() * 9000) + 1000}`,
      title: parsed.title || "Actionable Maintenance Item",
      description: parsed.description || "",
      status: "pending",
      priority: extractedPriority,
      priorityScore: extractedScore,
      source: currentSource,
      externalId: `TASK-${Math.floor(Math.random() * 9000) + 1000}`,
      createdAt: new Date().toISOString(),
      deadline: new Date(Date.now() + 24 * 3600000).toISOString(),
      assignee: "Elena Rostova",
      assignedEngineer: "Elena Rostova",
      equipmentId: "EQ-005",
      equipmentName: parsed.equipmentName || "Industrial Asset",
      plant: (parsed.plant as any) || "Plant A",
      location: "Assembly Line 1",
      severity: extractedPriority,
      estimatedDuration: parsed.estimatedDuration || "2.0h",
      equipmentCriticality: "High",
      productionImpact: "High",
      trustScore: 95,
      confidenceScore: 92,
      reasoning: parsed.reasoning || "Extracted via Gemini Industrial AI Engine.",
      evidence: parsed.evidence || ["Text Ingestion"],
      impactIfIgnored: parsed.impactIfIgnored || "Potential line disruption.",
      dependencies: [],
      blockers: [],
      isDuplicate: false,
      duplicateOf: null,
      correlations: [],
      feedbackOverride: null
    };

    tasks.unshift(newTask);
    res.json({ success: true, task: newTask });

  } catch (err: any) {
    console.warn("⚠️ Gemini extraction fallback triggered.", err.message);
    const fallbackTask = localExtractTask(text, currentSource);
    tasks.unshift(fallbackTask);
    res.json({
      success: true,
      fallbackMode: true,
      task: fallbackTask,
      message: "Handled seamlessly via local heuristic parser."
    });
  }
});

// Grounded Local Chatbot Answer Generator
function getLocalGroundedChatReply(userMsg: string): string {
  const lower = userMsg.toLowerCase();
  
  if (lower.includes("highest priority") || lower.includes("top task") || lower.includes("most urgent") || lower.includes("critical task")) {
    const sorted = [...tasks].sort((a, b) => b.priorityScore - a.priorityScore);
    const top = sorted[0];
    const top3 = sorted.slice(0, 3);

    let reply = `**Top Priority Maintenance Tasks (Grounded in Local Telemetry):**\n\n`;
    reply += `🥇 **Highest Priority**: \`${top.title}\` (ID: ${top.externalId || top.taskId})\n`;
    reply += `- **Equipment**: ${top.equipmentName} (${top.equipmentId}) at **${top.plant}** [${top.location}]\n`;
    reply += `- **Priority Score**: **${top.priorityScore}/100** | **Severity**: ${top.severity?.toUpperCase()}\n`;
    reply += `- **Assigned Engineer**: ${top.assignedEngineer || top.assignee}\n`;
    reply += `- **Reason**: ${top.reason || top.reasoning}\n`;
    reply += `- **Consequence if Ignored**: ${top.impactIfIgnored}\n\n`;
    
    reply += `**Other Critical Items:**\n`;
    top3.slice(1).forEach((t, i) => {
      reply += `${i + 2}. **${t.title}** (${t.plant}) - Score ${t.priorityScore} (Assigned to ${t.assignedEngineer || t.assignee})\n`;
    });
    return reply;
  }

  if (lower.includes("plant a")) {
    const plantATasks = tasks.filter(t => t.plant === "Plant A");
    const criticals = plantATasks.filter(t => t.priority === "critical").length;
    let reply = `**Plant A Maintenance Status Summary:**\n`;
    reply += `- **Total Active Tasks**: ${plantATasks.length}\n`;
    reply += `- **Critical Outages/Alerts**: ${criticals}\n`;
    reply += `- **Location**: Detroit Industrial Campus\n\n`;
    reply += `**Key Plant A Tasks:**\n`;
    plantATasks.slice(0, 5).forEach((t, i) => {
      reply += `${i + 1}. **[${t.priority.toUpperCase()}]** ${t.title} - ${t.equipmentName} (${t.status}) - Engineer: ${t.assignedEngineer || t.assignee}\n`;
    });
    return reply;
  }

  if (lower.includes("plant b")) {
    const plantBTasks = tasks.filter(t => t.plant === "Plant B");
    let reply = `**Plant B (Stuttgart Heavy Plant) Maintenance Status:**\n`;
    reply += `- **Active Tasks**: ${plantBTasks.length}\n\n`;
    plantBTasks.slice(0, 5).forEach((t, i) => {
      reply += `${i + 1}. **[${t.priority.toUpperCase()}]** ${t.title} - ${t.equipmentName} (${t.status})\n`;
    });
    return reply;
  }

  if (lower.includes("plant c")) {
    const plantCTasks = tasks.filter(t => t.plant === "Plant C");
    let reply = `**Plant C (Yokohama Manufacturing) Maintenance Status:**\n`;
    reply += `- **Active Tasks**: ${plantCTasks.length}\n\n`;
    plantCTasks.slice(0, 5).forEach((t, i) => {
      reply += `${i + 1}. **[${t.priority.toUpperCase()}]** ${t.title} - ${t.equipmentName} (${t.status})\n`;
    });
    return reply;
  }

  if (lower.includes("workload") || lower.includes("engineer") || lower.includes("busy") || lower.includes("assignee")) {
    const sortedEng = [...engineers].sort((a, b) => b.assignedTasksCount - a.assignedTasksCount);
    const busiest = sortedEng[0];
    let reply = `**Engineer Workload Analysis (Grounded in Local Datasets):**\n\n`;
    reply += `🔥 **Highest Workload**: **${busiest.name}** (${busiest.specialization})\n`;
    reply += `- **Plant**: ${busiest.plant}\n`;
    reply += `- **Assigned Active Tasks**: **${busiest.assignedTasksCount} tasks**\n`;
    reply += `- **Productivity Index**: ${busiest.productivityScore}%\n`;
    reply += `- **Current Status**: ${busiest.status}\n\n`;
    
    reply += `**Workload Breakdown Across Team:**\n`;
    sortedEng.slice(1, 5).forEach((e, i) => {
      reply += `${i + 2}. **${e.name}** (${e.plant}) - ${e.assignedTasksCount} active tasks [${e.specialization}]\n`;
    });
    return reply;
  }

  if (lower.includes("alert") || lower.includes("sensor") || lower.includes("vibration") || lower.includes("temperature")) {
    const critAlerts = machineAlerts.filter(a => a.severity === "critical");
    let reply = `**Active Machine Telemetry Alerts:**\n`;
    reply += `Detected **${machineAlerts.length} total telemetry events** across 100 equipment assets.\n\n`;
    critAlerts.slice(0, 4).forEach((a, i) => {
      reply += `${i + 1}. 🚨 **[CRITICAL] ${a.equipmentName}** (${a.plant}): ${a.parameter} at **${a.value} ${a.unit}**\n`;
    });
    return reply;
  }

  const criticalCount = tasks.filter(t => t.priority === "critical").length;
  const highCount = tasks.filter(t => t.priority === "high").length;
  return `I have analyzed the industrial dataset across Plant A, B, and C. You currently have **${criticalCount} Critical Tasks** and **${highCount} High Priority Tasks** pending across 100 monitored equipment assets.\n\n` +
         `You can ask me questions like:\n` +
         `- *"What is the highest priority maintenance task?"*\n` +
         `- *"Show Plant A tasks."*\n` +
         `- *"Which engineer has most workload?"*\n` +
         `- *"Show critical telemetry alerts."*`;
}

// AI Chatbot Endpoint
app.post("/api/chat", async (req, res) => {
  const { message } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message is required" });
  }

  const tasksContext = tasks.slice(0, 15).map(t => {
    return `- [${t.externalId || t.taskId}] Title: "${t.title}" | Equipment: ${t.equipmentName} (${t.plant}) | Priority: ${t.priority} (Score: ${t.priorityScore}) | Assigned: ${t.assignedEngineer || t.assignee} | Status: ${t.status}`;
  }).join("\n");

  const engContext = engineers.map(e => `${e.name} (${e.plant}): ${e.assignedTasksCount} tasks`).join(", ");

  const systemInstruction = `You are TaskPilot AI, an Edge AI + Agentic AI Industrial Maintenance Chief of Staff.
  You have complete real-time context over 50 industrial maintenance tasks, 100 equipment assets, 40 machine telemetry alerts, and 15 engineers across Plant A, Plant B, and Plant C.

  Active Tasks Context:
  ${tasksContext}

  Engineer Workload Context:
  ${engContext}

  Respond accurately, concisely, and ground your answers in this dataset.`;

  if (!ai) {
    const reply = getLocalGroundedChatReply(message);
    const aiMessage: ChatMessage = {
      id: `chat-${Date.now()}`,
      sender: "assistant",
      text: reply,
      timestamp: new Date().toISOString()
    };
    chatHistory.push({ id: `user-${Date.now()}`, sender: "user", text: message, timestamp: new Date().toISOString() });
    chatHistory.push(aiMessage);
    return res.json({ message: aiMessage });
  }

  try {
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: { systemInstruction }
    });

    const response = await callGeminiWithRetry(async () => {
      return await chat.sendMessage({ message });
    }, 3, 300);

    const replyText = response.text || getLocalGroundedChatReply(message);

    const aiMessage: ChatMessage = {
      id: `chat-ai-${Date.now()}`,
      sender: "assistant",
      text: replyText,
      timestamp: new Date().toISOString()
    };

    chatHistory.push({ id: `user-${Date.now()}`, sender: "user", text: message, timestamp: new Date().toISOString() });
    chatHistory.push(aiMessage);
    res.json({ message: aiMessage });

  } catch (err: any) {
    console.warn("⚠️ Gemini Chat fallback triggered.", err.message);
    const localReply = getLocalGroundedChatReply(message);
    const aiMessage: ChatMessage = {
      id: `chat-local-${Date.now()}`,
      sender: "assistant",
      text: localReply,
      timestamp: new Date().toISOString()
    };
    chatHistory.push({ id: `user-${Date.now()}`, sender: "user", text: message, timestamp: new Date().toISOString() });
    chatHistory.push(aiMessage);
    res.json({ message: aiMessage });
  }
});

// Fetch active chat history
app.get("/api/chat/history", (req, res) => res.json(chatHistory));

// Clear chat history
app.post("/api/chat/clear", (req, res) => {
  chatHistory = [
    {
      id: "welcome",
      sender: "assistant",
      text: "Chat history cleared. I am TaskPilot AI, grounded in your industrial datasets across Plant A, B, and C.",
      timestamp: new Date().toISOString()
    }
  ];
  res.json({ message: "Chat history cleared successfully.", history: chatHistory });
});

// Analytics Endpoint
app.get("/api/analytics", (req, res) => {
  const totalTasks = tasks.length;
  const duplicateCount = tasks.filter(t => t.isDuplicate).length;
  const overrideCount = tasks.filter(t => t.feedbackOverride !== null).length;
  const overrideRate = totalTasks > 0 ? Math.round((overrideCount / totalTasks) * 100) : 0;
  
  let totalConf = 0;
  tasks.forEach(t => totalConf += (t.trustScore || t.confidenceScore || 90));
  const averageConfidence = totalTasks > 0 ? Math.round(totalConf / totalTasks) : 92;

  const sourceCounts: Record<string, number> = {};
  const priorityDistribution: Record<TaskPriority, number> = {
    critical: 0, high: 0, medium: 0, low: 0
  };

  tasks.forEach(t => {
    sourceCounts[t.source] = (sourceCounts[t.source] || 0) + 1;
    if (t.priority in priorityDistribution) {
      priorityDistribution[t.priority] = (priorityDistribution[t.priority] || 0) + 1;
    }
  });

  const analytics: TrustAnalytics = {
    totalTasks,
    duplicateCount,
    overrideCount,
    overrideRate,
    averageConfidence,
    sourceCounts,
    priorityDistribution,
    monthlyTrustIndex: [
      { month: "Feb", value: 89 },
      { month: "Mar", value: 91 },
      { month: "Apr", value: 92 },
      { month: "May", value: 94 },
      { month: "Jun", value: 95 },
      { month: "Jul", value: 97 }
    ]
  };

  res.json(analytics);
});

// Integration with Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
