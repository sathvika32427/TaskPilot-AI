import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'src', 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Helper random functions
const plantsList = ["Plant A", "Plant B", "Plant C"];
const plantLocations = {
  "Plant A": ["Assembly Line 1", "Stamping Bay 3", "Paint Shop A", "Robot Cell 4", "Machining Zone 2"],
  "Plant B": ["CNC Milling Line B", "Hydraulics Station 2", "Boiler Room B", "Compressor House", "Conveyor Belt Line 3"],
  "Plant C": ["Foundry & Casting C", "Robotic Welding Bay", "Packaging Line 1", "HVAC Substation", "Power Gen Facility"]
};

const categories = [
  "Motors & Conveyors", "Hydraulics & Pumps", "CNC & Machining", "Robotics & Automation",
  "Boilers & Pressure", "Compressors", "Material Handling", "HVAC & Cooling", "Generators & Power"
];

const engineersData = [
  { engineerId: "ENG-01", name: "Marcus Vance", plant: "Plant A", specialization: "Robotics & Servo Calibration", assignedTasksCount: 4, status: "Active", productivityScore: 94 },
  { engineerId: "ENG-02", name: "Elena Rostova", plant: "Plant A", specialization: "Vibration & Spindle Analysis", assignedTasksCount: 5, status: "On Shift", productivityScore: 98 },
  { engineerId: "ENG-03", name: "Devon Miller", plant: "Plant B", specialization: "Hydraulics & Fluid Power", assignedTasksCount: 3, status: "Active", productivityScore: 91 },
  { engineerId: "ENG-04", name: "Sarah Jenkins", plant: "Plant B", specialization: "High Pressure Boilers & Safety", assignedTasksCount: 4, status: "On Shift", productivityScore: 95 },
  { engineerId: "ENG-05", name: "Vikram Patel", plant: "Plant C", specialization: "CNC Motion Control & Drives", assignedTasksCount: 3, status: "Active", productivityScore: 92 },
  { engineerId: "ENG-06", name: "Hans Weber", plant: "Plant C", specialization: "Thermal Dynamics & Cooling", assignedTasksCount: 4, status: "On Shift", productivityScore: 89 },
  { engineerId: "ENG-07", name: "Chen Wei", plant: "Plant A", specialization: "PLC Logic & Sensor Arrays", assignedTasksCount: 2, status: "On Break", productivityScore: 96 },
  { engineerId: "ENG-08", name: "Carlos Mendez", plant: "Plant B", specialization: "Heavy Electrical & Generators", assignedTasksCount: 3, status: "Active", productivityScore: 90 },
  { engineerId: "ENG-09", name: "Aisha Khan", plant: "Plant C", specialization: "Pneumatics & Compressors", assignedTasksCount: 4, status: "On Shift", productivityScore: 93 },
  { engineerId: "ENG-10", name: "Liam O'Connor", plant: "Plant A", specialization: "Conveyor Belts & Mechanical", assignedTasksCount: 3, status: "Active", productivityScore: 87 },
  { engineerId: "ENG-11", name: "Kavita Rao", plant: "Plant B", specialization: "HVAC & Environmental", assignedTasksCount: 2, status: "On Shift", productivityScore: 94 },
  { engineerId: "ENG-12", name: "Tariq Al-Mansoor", plant: "Plant C", specialization: "Forklifts & Fleet Maintenance", assignedTasksCount: 3, status: "Active", productivityScore: 88 },
  { engineerId: "ENG-13", name: "Rachel Adams", plant: "Plant A", specialization: "Predictive Telemetry & AI", assignedTasksCount: 4, status: "On Shift", productivityScore: 99 },
  { engineerId: "ENG-14", name: "Dmitri Volkov", plant: "Plant B", specialization: "Structural Alignment & Gearboxes", assignedTasksCount: 3, status: "Active", productivityScore: 90 },
  { engineerId: "ENG-15", name: "Sophie Martin", plant: "Plant C", specialization: "Quality Metrology & Calibrations", assignedTasksCount: 3, status: "Active", productivityScore: 92 }
];

// 1. Generate Plants (3 plants)
const plants = [
  { plantId: "PLANT-A", name: "Plant A", location: "Detroit Industrial Campus", activeMachines: 35, healthScore: 88, criticalAlertsCount: 3 },
  { plantId: "PLANT-B", name: "Plant B", location: "Stuttgart Heavy Plant", activeMachines: 35, healthScore: 82, criticalAlertsCount: 4 },
  { plantId: "PLANT-C", name: "Plant C", location: "Yokohama High-Tech Manufacturing", activeMachines: 30, healthScore: 91, criticalAlertsCount: 2 }
];

// 2. Generate Equipment (100 assets)
const equipment = [];
const machineNamesPool = [
  "Conveyor Belt Motor", "Hydraulic Pump Unit", "Bearing Assembly", "6-Axis Robot Arm",
  "5-Axis CNC Spindle", "High Pressure Boiler", "Rotary Screw Compressor", "Electric Forklift",
  "HVAC Chilled Water Filter", "Diesel Backup Generator", "Injection Molding Press", "Stamping Press Feed",
  "Welding Cell Power Unit", "Thermal Treatment Oven", "Pneumatic Cylinder Station"
];

for (let i = 1; i <= 100; i++) {
  const eqId = `EQ-${String(i).padStart(3, '0')}`;
  const plantName = plantsList[(i - 1) % 3];
  const locs = plantLocations[plantName];
  const loc = locs[(i - 1) % locs.length];
  const category = categories[(i - 1) % categories.length];
  const nameBase = machineNamesPool[(i - 1) % machineNamesPool.length];
  const name = `${nameBase} #${Math.ceil(i / 3)}`;
  
  let status = "Operational";
  let healthScore = Math.floor(Math.random() * 20) + 80;
  if (i % 7 === 0) {
    status = "Critical";
    healthScore = Math.floor(Math.random() * 25) + 40;
  } else if (i % 4 === 0) {
    status = "Warning";
    healthScore = Math.floor(Math.random() * 20) + 65;
  } else if (i % 9 === 0) {
    status = "Maintenance";
    healthScore = Math.floor(Math.random() * 15) + 75;
  }

  equipment.push({
    equipmentId: eqId,
    name,
    category,
    plant: plantName,
    location: loc,
    status,
    healthScore,
    lastMaintenanceDate: new Date(Date.now() - (i * 3 + 2) * 86400000).toISOString().split('T')[0]
  });
}

// 3. Generate Maintenance Tasks (50 tasks)
const taskTemplates = [
  { title: "Conveyor Belt Motor Failure", category: "Motors & Conveyors", severity: "critical", priority: "critical", duration: "3.5h", reason: "Motor stator coil temperature exceeded 115°C; risk of belt stoppage halting Assembly Line 1." },
  { title: "Hydraulic Pump Leakage", category: "Hydraulics & Pumps", severity: "high", priority: "critical", duration: "2.5h", reason: "Fluid pressure dropped below 140 bar; seal failure identified on secondary manifold." },
  { title: "Bearing Temperature High", category: "Motors & Conveyors", severity: "critical", priority: "critical", duration: "1.5h", reason: "Vibration telemetry spiked to 8.4 mm/s RMS; imminent friction seizure predicted." },
  { title: "Robot Arm Calibration", category: "Robotics & Automation", severity: "medium", priority: "high", duration: "4.0h", reason: "Joint 4 position drift of 1.2mm causing weld offset errors on chassis panel." },
  { title: "CNC Spindle Vibration", category: "CNC & Machining", severity: "high", priority: "high", duration: "3.0h", reason: "High-frequency harmonic oscillation in spindle bearings at 12,000 RPM." },
  { title: "Boiler Pressure Inspection", category: "Boilers & Pressure", severity: "critical", priority: "critical", duration: "2.0h", reason: "Safety relief valve pressure differential reading 5% outside statutory tolerance." },
  { title: "Compressor Oil Change", category: "Compressors", severity: "low", priority: "medium", duration: "1.0h", reason: "Scheduled 500-hour oil degradation check and filter replacement." },
  { title: "Forklift Battery Replacement", category: "Material Handling", severity: "medium", priority: "medium", duration: "1.5h", reason: "Cell voltage imbalance resulting in premature charge depletion during shift." },
  { title: "HVAC Filter Cleaning", category: "HVAC & Cooling", severity: "low", priority: "low", duration: "1.0h", reason: "Airflow differential pressure across cleanroom filter increased by 15%." },
  { title: "Generator Cooling Issue", category: "Generators & Power", severity: "high", priority: "high", duration: "2.5h", reason: "Coolant circulation pump flow rate reduced by 22% during monthly auto-test." }
];

const maintenanceTasks = [];
for (let i = 1; i <= 50; i++) {
  const template = taskTemplates[(i - 1) % taskTemplates.length];
  const eq = equipment[(i * 2 - 1) % equipment.length];
  const engineer = engineersData[(i - 1) % engineersData.length];
  const taskId = `TASK-${1000 + i}`;
  const priorityScore = template.priority === 'critical' ? Math.floor(Math.random() * 8) + 92 :
                        template.priority === 'high' ? Math.floor(Math.random() * 12) + 78 :
                        template.priority === 'medium' ? Math.floor(Math.random() * 15) + 55 :
                        Math.floor(Math.random() * 20) + 30;
  
  let status = "pending";
  if (i % 3 === 0) status = "in_progress";
  if (i % 5 === 0) status = "completed";

  const hoursAgo = Math.floor(Math.random() * 48) + 1;
  const deadlineHours = Math.floor(Math.random() * 36) + 4;

  maintenanceTasks.push({
    taskId,
    id: taskId,
    title: `${template.title} - ${eq.name}`,
    description: `Target machine ${eq.name} (${eq.equipmentId}) at ${eq.plant} [${eq.location}]. ${template.reason}`,
    equipmentId: eq.equipmentId,
    equipmentName: eq.name,
    plant: eq.plant,
    location: eq.location,
    priority: template.priority,
    priorityScore,
    severity: template.severity,
    status,
    deadline: new Date(Date.now() + deadlineHours * 3600000).toISOString(),
    assignedEngineer: engineer.name,
    assignee: engineer.name,
    estimatedDuration: template.duration,
    equipmentCriticality: eq.status === 'Critical' ? 'Critical' : (i % 2 === 0 ? 'High' : 'Medium'),
    productionImpact: template.priority === 'critical' ? 'High' : (template.priority === 'high' ? 'Medium' : 'Low'),
    createdAt: new Date(Date.now() - hoursAgo * 3600000).toISOString(),
    source: i % 4 === 0 ? 'Sensor' : (i % 3 === 0 ? 'Inspection' : (i % 2 === 0 ? 'Operator Note' : 'Email')),
    trustScore: Math.floor(Math.random() * 10) + 90,
    confidenceScore: Math.floor(Math.random() * 10) + 88,
    reason: template.reason,
    reasoning: `Prioritized via Edge AI telemetry rules: ${template.reason}`,
    evidence: [
      `Telemetry anomaly detected on ${eq.equipmentId}`,
      `Criticality score assessed based on ${eq.plant} production line throughput`
    ],
    impactIfIgnored: template.priority === 'critical' ? 'Catastrophic equipment trip leading to line stoppage and high financial penalty.' : 'Accelerated mechanical wear and potential unannounced shift downtime.',
    dependencies: i > 3 && i % 4 === 0 ? [`TASK-${1000 + i - 1}`] : [],
    blockers: [],
    isDuplicate: false,
    duplicateOf: null,
    correlations: [],
    feedbackOverride: null
  });
}

// 4. Generate Machine Alerts (40 alerts)
const machineAlerts = [];
const params = [
  { parameter: "temperature", unit: "°C", norm: 65, crit: 95 },
  { parameter: "vibration", unit: "mm/s", norm: 2.1, crit: 8.5 },
  { parameter: "pressure", unit: "bar", norm: 160, crit: 110 },
  { parameter: "rpm", unit: "RPM", norm: 3000, crit: 4500 },
  { parameter: "energy consumption", unit: "kW", norm: 45, crit: 85 }
];

for (let i = 1; i <= 40; i++) {
  const p = params[(i - 1) % params.length];
  const eq = equipment[(i * 2) % equipment.length];
  const isCrit = i % 3 === 0;
  const value = isCrit ? Number((p.crit + Math.random() * 10).toFixed(1)) : Number((p.norm + Math.random() * 15).toFixed(1));

  machineAlerts.push({
    alertId: `ALT-${2000 + i}`,
    equipmentId: eq.equipmentId,
    equipmentName: eq.name,
    plant: eq.plant,
    parameter: p.parameter,
    value,
    unit: p.unit,
    severity: isCrit ? "critical" : (i % 2 === 0 ? "high" : "medium"),
    timestamp: new Date(Date.now() - i * 1800000).toISOString()
  });
}

// 5. Generate Inspection Reports (40 reports)
const inspectionReports = [];
const inspectors = ["Robert Hayes (Quality Inspector)", "Maria Santos (Safety Auditor)", "Alex Chen (Reliability Eng)", "David Miller (Compliance Officer)"];
const findingsPool = [
  "Noted high axial play in drive coupling.",
  "Minor hydraulic fluid seepage near solenoid manifold valve B.",
  "Air filter particulate accumulation exceeds 80% threshold.",
  "Thermal imaging revealed hot spot at 92°C on main circuit breaker.",
  "Coolant fluid pH dropped below 6.5 indicating breakdown.",
  "Excessive gear backlash recorded during manual rotation test."
];

for (let i = 1; i <= 40; i++) {
  const eq = equipment[(i * 3) % equipment.length];
  inspectionReports.push({
    inspectionId: `INSP-${3000 + i}`,
    machine: eq.name,
    equipmentId: eq.equipmentId,
    finding: findingsPool[(i - 1) % findingsPool.length],
    recommendedAction: `Schedule maintenance service for ${eq.name} within 48 hours.`,
    risk: i % 4 === 0 ? "Critical" : (i % 2 === 0 ? "High" : "Medium"),
    inspector: inspectors[(i - 1) % inspectors.length],
    timestamp: new Date(Date.now() - i * 3600000 * 2).toISOString()
  });
}

// 6. Generate Operator Notes (40 notes)
const operatorNotes = [];
const operators = ["Tom Bradley", "Janice Wu", "Markus Schmidt", "Sanjay Kumar", "Anna Kovalenko"];
const sampleNotes = [
  "Observed unusual vibration from Conveyor C3 during evening shift.",
  "Hydraulic pressure dropped suddenly when press engaged cycle 4.",
  "Hearing high pitched whine from spindle bearing during heavy cutting pass.",
  "Coolant temperature warning light flickered twice around 14:00.",
  "Robot arm Joint 3 jerked during rapid move sequence.",
  "Forklift #2 brake pedal feels soft, reported to shift lead."
];

for (let i = 1; i <= 40; i++) {
  const eq = equipment[(i * 2 + 1) % equipment.length];
  operatorNotes.push({
    noteId: `NOTE-${4000 + i}`,
    machine: eq.name,
    equipmentId: eq.equipmentId,
    operator: operators[(i - 1) % operators.length],
    note: sampleNotes[(i - 1) % sampleNotes.length],
    timestamp: new Date(Date.now() - i * 2700000).toISOString(),
    shift: i % 3 === 0 ? "Night" : (i % 2 === 0 ? "Evening" : "Morning")
  });
}

// 7. Generate Maintenance Logs (50 logs)
const maintenanceLogs = [];
const partsPool = ["V-Belt Set", "Sealing O-Rings", "SKF Roller Bearing", "Servo Motor Encoder", "Hydraulic Filter Cartridge", "Pressure Sensor Valve", "Coolant Hose Assembly"];

for (let i = 1; i <= 50; i++) {
  const eq = equipment[(i * 2) % equipment.length];
  const eng = engineersData[(i - 1) % engineersData.length];
  maintenanceLogs.push({
    logId: `LOG-${5000 + i}`,
    equipmentId: eq.equipmentId,
    equipmentName: eq.name,
    completedWork: `Completed 250-hr inspection, lubrication, and replacement of ${partsPool[(i - 1) % partsPool.length]}. Tested under full load condition.`,
    date: new Date(Date.now() - i * 86400000).toISOString().split('T')[0],
    engineer: eng.name,
    partsReplaced: [partsPool[(i - 1) % partsPool.length], partsPool[(i + 1) % partsPool.length]],
    durationHours: Number((1.5 + (i % 4) * 0.5).toFixed(1))
  });
}

// 8. Generate Emails (30 emails)
const emails = [];
const senders = [
  { name: "Plant Manager Detroit", email: "pmanager.a@taskpilot-industrial.com" },
  { name: "Reliability Lead Stuttgart", email: "reliability.b@taskpilot-industrial.com" },
  { name: "EHS Safety Director", email: "ehs@taskpilot-industrial.com" },
  { name: "Maintenance Supervisor", email: "super.c@taskpilot-industrial.com" }
];

for (let i = 1; i <= 30; i++) {
  const eq = equipment[(i * 3) % equipment.length];
  const sender = senders[(i - 1) % senders.length];
  emails.push({
    emailId: `EML-${6000 + i}`,
    sender: `${sender.name} <${sender.email}>`,
    subject: `[ALERT] Urgent telemetry notification regarding ${eq.name}`,
    body: `Team, thermal sensors on ${eq.name} (${eq.equipmentId}) at ${eq.plant} registered consecutive spikes during production cycle. Requesting instant inspection and work order assignment.`,
    timestamp: new Date(Date.now() - i * 4000000).toISOString(),
    urgency: i % 4 === 0 ? "Critical" : (i % 2 === 0 ? "High" : "Medium"),
    equipmentId: eq.equipmentId,
    equipmentName: eq.name
  });
}

// 9. Generate Shift Handover (30 records)
const shiftHandover = [];
const shifts = ["Morning to Evening", "Evening to Night", "Night to Morning"];

for (let i = 1; i <= 30; i++) {
  const plant = plantsList[(i - 1) % 3];
  const outEng = engineersData[(i - 1) % engineersData.length];
  const inEng = engineersData[i % engineersData.length];

  shiftHandover.push({
    handoverId: `HO-${7000 + i}`,
    plant,
    shift: shifts[(i - 1) % shifts.length],
    outgoingEngineer: outEng.name,
    incomingEngineer: inEng.name,
    summary: `Shift completed with 4 work orders closed in ${plant}. Monitored elevated bearing vibration on ${equipment[i % equipment.length].name}.`,
    openIssuesCount: Math.floor(Math.random() * 4) + 1,
    timestamp: new Date(Date.now() - i * 14400000).toISOString()
  });
}

// Write all datasets to JSON
const writeJson = (filename, data) => {
  const filePath = path.join(dataDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`✅ Generated ${filename} (${data.length} records)`);
};

writeJson('plants.json', plants);
writeJson('engineers.json', engineersData);
writeJson('equipment.json', equipment);
writeJson('maintenance_tasks.json', maintenanceTasks);
writeJson('machine_alerts.json', machineAlerts);
writeJson('inspection_reports.json', inspectionReports);
writeJson('operator_notes.json', operatorNotes);
writeJson('maintenance_logs.json', maintenanceLogs);
writeJson('emails.json', emails);
writeJson('shift_handover.json', shiftHandover);

console.log('🎉 All 10 industrial datasets successfully generated in /src/data/');
