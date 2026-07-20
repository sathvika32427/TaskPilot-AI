/**
 * TaskPilot AI Type Definitions - Industrial Enterprise Edition
 */

export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskPriority = 'critical' | 'high' | 'medium' | 'low';
export type TaskSource = 'Jira' | 'GitHub' | 'Slack' | 'Outlook' | 'ServiceNow' | 'Meeting Notes' | 'Sensor' | 'Inspection' | 'Operator Note' | 'Email' | 'System';

export interface Task {
  id: string;
  taskId?: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  priorityScore: number; // 0 - 100
  source: TaskSource | string;
  externalId: string; // e.g. "TASK-1001", "JIRA-104"
  externalUrl?: string;
  createdAt: string;
  deadline: string | null;
  assignee: string;

  // Industrial Domain Properties
  equipmentId?: string;
  equipmentName?: string;
  plant?: string;
  location?: string;
  severity?: TaskPriority;
  assignedEngineer?: string;
  estimatedDuration?: string;
  equipmentCriticality?: 'Critical' | 'High' | 'Medium' | 'Low';
  productionImpact?: 'High' | 'Medium' | 'Low';
  trustScore?: number;
  reason?: string;
  
  // Explainability & Trust Properties
  confidenceScore: number; // 0 - 100
  reasoning: string; // Brief plain-english explanation of priority score
  evidence: string[]; // Context snippets or evidence contributing to task
  impactIfIgnored: string; // Direct consequences of skipping
  
  // Relationship Graph Properties
  dependencies: string[]; // List of task IDs this task depends on
  blockers: string[]; // List of task IDs blocking this task
  
  // Deduplication Properties
  isDuplicate: boolean;
  duplicateOf: string | null; // ID of the master task
  correlations: {
    source: TaskSource | string;
    externalId: string;
    relationship: string; // e.g., "Slack Discussion", "Customer Support Ticket"
  }[];

  // Continuous Learning & Override Log
  feedbackOverride: {
    originalPriority: TaskPriority;
    originalScore: number;
    overriddenPriority: TaskPriority;
    overrideReason: string;
    updatedAt: string;
  } | null;
}

export interface Plant {
  plantId: string;
  name: 'Plant A' | 'Plant B' | 'Plant C' | string;
  location: string;
  activeMachines: number;
  healthScore: number;
  criticalAlertsCount: number;
}

export interface Engineer {
  engineerId: string;
  name: string;
  plant: string;
  specialization: string;
  assignedTasksCount: number;
  status: 'Active' | 'On Shift' | 'On Break' | string;
  productivityScore: number;
}

export interface Equipment {
  equipmentId: string;
  name: string;
  category: string;
  plant: string;
  location: string;
  status: 'Operational' | 'Warning' | 'Critical' | 'Maintenance';
  healthScore: number;
  lastMaintenanceDate: string;
}

export interface MachineAlert {
  alertId: string;
  equipmentId: string;
  equipmentName: string;
  plant: string;
  parameter: 'temperature' | 'vibration' | 'pressure' | 'rpm' | 'energy consumption' | string;
  value: number;
  unit: string;
  severity: TaskPriority;
  timestamp: string;
}

export interface InspectionReport {
  inspectionId: string;
  machine: string;
  equipmentId: string;
  finding: string;
  recommendedAction: string;
  risk: 'Critical' | 'High' | 'Medium' | 'Low' | string;
  inspector: string;
  timestamp: string;
}

export interface OperatorNote {
  noteId: string;
  machine: string;
  equipmentId: string;
  operator: string;
  note: string;
  timestamp: string;
  shift: 'Morning' | 'Evening' | 'Night' | string;
}

export interface MaintenanceLog {
  logId: string;
  equipmentId: string;
  equipmentName: string;
  completedWork: string;
  date: string;
  engineer: string;
  partsReplaced: string[];
  durationHours: number;
}

export interface MaintenanceEmail {
  emailId: string;
  sender: string;
  subject: string;
  body: string;
  timestamp: string;
  urgency: 'Critical' | 'High' | 'Medium' | 'Low' | string;
  equipmentId?: string;
  equipmentName?: string;
}

export interface ShiftHandover {
  handoverId: string;
  plant: string;
  shift: string;
  outgoingEngineer: string;
  incomingEngineer: string;
  summary: string;
  openIssuesCount: number;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedTasks?: Partial<Task>[];
  taskSummaryReport?: string;
}

export interface TrustAnalytics {
  totalTasks: number;
  duplicateCount: number;
  overrideCount: number;
  overrideRate: number; // percentage
  averageConfidence: number; // percentage
  sourceCounts: Record<string, number>;
  priorityDistribution: Record<TaskPriority, number>;
  monthlyTrustIndex: { month: string; value: number }[];
}
