import React, { useState, useMemo } from "react";
import { Task, Equipment, MachineAlert, InspectionReport, Engineer, Plant } from "../types";
import { Network, Link2, HelpCircle, Shield, AlertCircle, Wrench, Activity, ClipboardList, Users, Building2 } from "lucide-react";
import { motion } from "motion/react";

interface TaskKnowledgeGraphProps {
  tasks?: Task[];
  equipment?: Equipment[];
  machineAlerts?: MachineAlert[];
  inspectionReports?: InspectionReport[];
  engineers?: Engineer[];
  plants?: Plant[];
  onSelectTask: (taskId: string) => void;
  selectedTaskId: string | null;
}

interface HierarchyNode {
  id: string;
  name: string;
  type: "Plant" | "Equipment" | "Task" | "Alert" | "Report" | "Engineer";
  subtext: string;
  x: number;
  y: number;
  raw: any;
}

interface HierarchyLink {
  source: string;
  target: string;
  label: string;
}

export const TaskKnowledgeGraph: React.FC<TaskKnowledgeGraphProps> = ({
  tasks = [],
  equipment = [],
  machineAlerts = [],
  inspectionReports = [],
  engineers = [],
  plants = [],
  onSelectTask,
  selectedTaskId
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedNode, setSelectedNode] = useState<HierarchyNode | null>(null);

  // STEP 8 Hierarchy: Equipment -> Maintenance Tasks -> Alerts -> Inspection Reports -> Engineers -> Plants
  const { nodes, links } = useMemo(() => {
    const nodesList: HierarchyNode[] = [];
    const linksList: HierarchyLink[] = [];

    // Plants (Top level)
    const plantNodes = plants.slice(0, 3).map((p, i) => {
      const node: HierarchyNode = {
        id: p.plantId || `plant-${i}`,
        name: p.name,
        type: "Plant",
        subtext: p.location,
        x: 15 + i * 35,
        y: 12,
        raw: p
      };
      return node;
    });

    // Engineers (Level 2)
    const engineerNodes = engineers.slice(0, 5).map((e, i) => {
      const node: HierarchyNode = {
        id: e.engineerId || `eng-${i}`,
        name: e.name,
        type: "Engineer",
        subtext: e.specialization,
        x: 10 + i * 20,
        y: 28,
        raw: e
      };
      // Link to Plant
      const pMatch = plantNodes.find(p => p.name === e.plant) || plantNodes[0];
      if (pMatch) {
        linksList.push({ source: pMatch.id, target: node.id, label: "Employs" });
      }
      return node;
    });

    // Equipment (Level 3)
    const equipmentNodes = equipment.slice(0, 8).map((eq, i) => {
      const node: HierarchyNode = {
        id: eq.equipmentId || `eq-${i}`,
        name: eq.name,
        type: "Equipment",
        subtext: `${eq.plant} - ${eq.status}`,
        x: 8 + i * 12,
        y: 45,
        raw: eq
      };
      // Link to Plant
      const pMatch = plantNodes.find(p => p.name === eq.plant) || plantNodes[i % plantNodes.length];
      if (pMatch) {
        linksList.push({ source: pMatch.id, target: node.id, label: "Contains Asset" });
      }
      return node;
    });

    // Tasks (Level 4)
    const taskNodes = tasks.slice(0, 8).map((t, i) => {
      const node: HierarchyNode = {
        id: t.id || t.taskId || `task-${i}`,
        name: t.title,
        type: "Task",
        subtext: `Priority ${t.priorityScore}%`,
        x: 8 + i * 12,
        y: 62,
        raw: t
      };
      // Link to Equipment
      const eqMatch = equipmentNodes.find(e => e.id === t.equipmentId || e.name === t.equipmentName) || equipmentNodes[i % equipmentNodes.length];
      if (eqMatch) {
        linksList.push({ source: eqMatch.id, target: node.id, label: "Maintenance Work" });
      }
      // Link to Engineer
      const engMatch = engineerNodes.find(e => e.name === t.assignedEngineer) || engineerNodes[i % engineerNodes.length];
      if (engMatch) {
        linksList.push({ source: engMatch.id, target: node.id, label: "Assigned To" });
      }
      return node;
    });

    // Alerts (Level 5)
    const alertNodes = machineAlerts.slice(0, 6).map((alt, i) => {
      const node: HierarchyNode = {
        id: alt.alertId || `alt-${i}`,
        name: `${alt.parameter} alert (${alt.value}${alt.unit})`,
        type: "Alert",
        subtext: `${alt.severity.toUpperCase()} on ${alt.equipmentName}`,
        x: 10 + i * 16,
        y: 78,
        raw: alt
      };
      // Link to Equipment
      const eqMatch = equipmentNodes.find(e => e.id === alt.equipmentId || e.name === alt.equipmentName) || equipmentNodes[i % equipmentNodes.length];
      if (eqMatch) {
        linksList.push({ source: eqMatch.id, target: node.id, label: "Triggers Alert" });
      }
      return node;
    });

    // Reports (Level 6)
    const reportNodes = inspectionReports.slice(0, 5).map((rep, i) => {
      const node: HierarchyNode = {
        id: rep.inspectionId || `rep-${i}`,
        name: `Inspection: ${rep.finding.substring(0, 30)}...`,
        type: "Report",
        subtext: `Inspector: ${rep.inspector}`,
        x: 12 + i * 20,
        y: 92,
        raw: rep
      };
      // Link to Equipment
      const eqMatch = equipmentNodes.find(e => e.name === rep.machine || e.id === rep.equipmentId) || equipmentNodes[i % equipmentNodes.length];
      if (eqMatch) {
        linksList.push({ source: eqMatch.id, target: node.id, label: "EHS Audit" });
      }
      return node;
    });

    nodesList.push(...plantNodes, ...engineerNodes, ...equipmentNodes, ...taskNodes, ...alertNodes, ...reportNodes);

    return { nodes: nodesList, links: linksList };
  }, [tasks, equipment, machineAlerts, inspectionReports, engineers, plants]);

  const filteredNodes = useMemo(() => {
    if (selectedCategory === "All") return nodes;
    return nodes.filter(n => n.type === selectedCategory);
  }, [nodes, selectedCategory]);

  const getNodeColor = (type: string) => {
    switch (type) {
      case "Plant": return "#3b82f6";
      case "Engineer": return "#a855f7";
      case "Equipment": return "#10b981";
      case "Task": return "#06b6d4";
      case "Alert": return "#f43f5e";
      case "Report": return "#eab308";
      default: return "#64748b";
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6"
    >
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-cyan-500/20 text-cyan-300 text-xs font-bold px-3 py-1 rounded-full border border-cyan-500/30">
              🕸️ Equipment ↓ Tasks ↓ Alerts ↓ Reports ↓ Engineers ↓ Plants
            </span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1 font-display">Industrial Knowledge Graph</h2>
        </div>

        {/* Filter Category Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-slate-800/80 p-1.5 rounded-2xl border border-slate-700">
          {["All", "Plant", "Equipment", "Task", "Alert", "Report", "Engineer"].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-cyan-500 text-white shadow-md"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[550px]">
        {/* SVG Graph Canvas (8 cols) */}
        <div className="lg:col-span-8 relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex items-center justify-center">
          {/* Overlay Legend */}
          <div className="absolute top-4 left-4 bg-slate-900/90 border border-slate-800 p-3 rounded-xl shadow-lg text-[10px] space-y-1.5 z-10 backdrop-blur-md">
            <p className="font-bold text-white uppercase tracking-wider">Node Legend:</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              <span className="flex items-center gap-1.5 text-slate-300"><span className="w-2 h-2 rounded-full bg-blue-500" /> Plant</span>
              <span className="flex items-center gap-1.5 text-slate-300"><span className="w-2 h-2 rounded-full bg-purple-500" /> Engineer</span>
              <span className="flex items-center gap-1.5 text-slate-300"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Equipment</span>
              <span className="flex items-center gap-1.5 text-slate-300"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Task</span>
              <span className="flex items-center gap-1.5 text-slate-300"><span className="w-2 h-2 rounded-full bg-rose-500" /> Alert</span>
              <span className="flex items-center gap-1.5 text-slate-300"><span className="w-2 h-2 rounded-full bg-amber-500" /> Inspection</span>
            </div>
          </div>

          <svg viewBox="0 0 100 100" className="w-full h-full select-none">
            {/* Draw Links */}
            {links.map((link, idx) => {
              const srcNode = nodes.find(n => n.id === link.source);
              const tgtNode = nodes.find(n => n.id === link.target);
              if (!srcNode || !tgtNode) return null;

              const isHighlighted = selectedNode && (selectedNode.id === srcNode.id || selectedNode.id === tgtNode.id);

              return (
                <line
                  key={idx}
                  x1={srcNode.x}
                  y1={srcNode.y}
                  x2={tgtNode.x}
                  y2={tgtNode.y}
                  stroke={isHighlighted ? "#06b6d4" : "#334155"}
                  strokeWidth={isHighlighted ? 0.8 : 0.4}
                  strokeOpacity={isHighlighted ? 0.9 : 0.4}
                />
              );
            })}

            {/* Draw Nodes */}
            {filteredNodes.map(node => {
              const color = getNodeColor(node.type);
              const isSelected = selectedNode?.id === node.id;

              return (
                <g
                  key={node.id}
                  onClick={() => {
                    setSelectedNode(node);
                    if (node.type === "Task") onSelectTask(node.id);
                  }}
                  className="cursor-pointer group"
                >
                  {isSelected && (
                    <circle cx={node.x} cy={node.y} r="3" fill="none" stroke="#06b6d4" strokeWidth="0.5" className="animate-ping" />
                  )}

                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? 2.5 : 1.8}
                    fill={color}
                    stroke="#0f172a"
                    strokeWidth="0.4"
                    className="transition-all duration-200 group-hover:scale-125"
                  />

                  <text
                    x={node.x}
                    y={node.y + 3.2}
                    textAnchor="middle"
                    fill={isSelected ? "#38bdf8" : "#94a3b8"}
                    fontSize="1.6"
                    fontWeight={isSelected ? "bold" : "normal"}
                  >
                    {node.name.length > 18 ? node.name.substring(0, 16) + "..." : node.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Node Details Panel (4 cols) */}
        <div className="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-2xl p-5 overflow-y-auto flex flex-col justify-between backdrop-blur-md">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: getNodeColor(selectedNode.type) }} />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{selectedNode.type} Node</span>
                  <h4 className="font-extrabold text-white text-base leading-tight mt-0.5">{selectedNode.name}</h4>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs">
                <p className="text-slate-300 font-medium">{selectedNode.subtext}</p>
                <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 space-y-1">
                  <p>Node ID: <code className="text-cyan-300">{selectedNode.id}</code></p>
                  {selectedNode.raw?.plant && <p>Plant: <strong className="text-white">{selectedNode.raw.plant}</strong></p>}
                  {selectedNode.raw?.equipmentName && <p>Asset: <strong className="text-white">{selectedNode.raw.equipmentName}</strong></p>}
                  {selectedNode.raw?.finding && <p>Finding: <strong className="text-white">{selectedNode.raw.finding}</strong></p>}
                  {selectedNode.raw?.value && <p>Telemetry Reading: <strong className="text-cyan-300">{selectedNode.raw.value} {selectedNode.raw.unit}</strong></p>}
                </div>
              </div>

              {selectedNode.type === "Task" && (
                <button
                  onClick={() => onSelectTask(selectedNode.id)}
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl shadow-lg transition-all cursor-pointer"
                >
                  Open Work Order Details
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-20 text-slate-500 space-y-2">
              <HelpCircle className="w-10 h-10 text-slate-600" />
              <p className="text-xs max-w-xs">Click any node in the SVG workspace to inspect its cross-functional industrial relationships.</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
