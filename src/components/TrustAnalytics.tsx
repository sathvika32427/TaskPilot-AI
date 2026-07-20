import React from "react";
import { TrustAnalytics as TrustAnalyticsType, TaskPriority, TaskSource } from "../types";
import { Shield, AlertTriangle, RefreshCw, BarChart2, TrendingUp } from "lucide-react";

interface TrustAnalyticsProps {
  analytics: TrustAnalyticsType;
}

export const TrustAnalytics: React.FC<TrustAnalyticsProps> = ({ analytics }) => {
  const priorities: { label: string; key: TaskPriority; color: string }[] = [
    { label: "Critical", key: "critical", color: "bg-red-500" },
    { label: "High", key: "high", color: "bg-orange-500" },
    { label: "Medium", key: "medium", color: "bg-yellow-500" },
    { label: "Low", key: "low", color: "bg-blue-500" }
  ];

  // Colors for sources
  const sourceColors: Record<string, string> = {
    Jira: "bg-blue-600",
    GitHub: "bg-neutral-800",
    Slack: "bg-purple-600",
    Outlook: "bg-sky-500",
    ServiceNow: "bg-green-600",
    "Meeting Notes": "bg-indigo-600",
    Sensor: "bg-cyan-600",
    Inspection: "bg-emerald-600",
    "Operator Note": "bg-amber-600",
    Email: "bg-purple-600",
    System: "bg-slate-600"
  };

  // Find maximum source count for scaling chart
  const counts = Object.values(analytics.sourceCounts) as number[];
  const maxSourceCount = Math.max(...counts, 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="trust-analytics-panel">
      {/* Metrics Row */}
      <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Tasks */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Total Triage</p>
            <h4 className="text-2xl font-bold text-gray-800">{analytics.totalTasks} Tasks</h4>
          </div>
        </div>

        {/* Duplicate Tasks */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Duplicates Cleaned</p>
            <h4 className="text-2xl font-bold text-gray-800">{analytics.duplicateCount} Items</h4>
          </div>
        </div>

        {/* Override Rate */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
            <RefreshCw className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Override Rate</p>
            <div className="flex items-baseline space-x-1">
              <h4 className="text-2xl font-bold text-gray-800">{analytics.overrideRate}%</h4>
              <span className="text-xs text-gray-500">({analytics.overrideCount})</span>
            </div>
          </div>
        </div>

        {/* Average Confidence */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-lg">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Model Trust Score</p>
            <h4 className="text-2xl font-bold text-gray-800">{analytics.averageConfidence}%</h4>
          </div>
        </div>
      </div>

      {/* Sources Bar Chart */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Task Source Distribution</h3>
          <span className="text-xs text-gray-400">Ingestion Inflow</span>
        </div>
        <div className="space-y-3">
          {(Object.keys(analytics.sourceCounts) as TaskSource[]).map(src => {
            const count = analytics.sourceCounts[src] || 0;
            const percentage = (count / maxSourceCount) * 100;
            return (
              <div key={src} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-600">{src}</span>
                  <span className="text-gray-900 font-bold">{count}</span>
                </div>
                <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${sourceColors[src]} rounded-full transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Priorities Radial-like Visual & Overrides */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Triage Priority Load</h3>
            <span className="text-xs text-gray-400">Active Workload</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {priorities.map(p => {
              const count = analytics.priorityDistribution[p.key] || 0;
              return (
                <div key={p.key} className="bg-gray-50/50 rounded-xl p-3 border border-gray-100 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${p.color}`} />
                    <span className="text-xs font-medium text-gray-600 capitalize">{p.label}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-800">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Trust Note */}
        <div className="mt-4 pt-4 border-t border-gray-100/80 text-xs text-gray-500 leading-relaxed flex items-start space-x-2">
          <Shield className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Explainability Guarantee</strong>: The system maintains full transparency. Override operations directly refine prioritization algorithms.
          </span>
        </div>
      </div>

      {/* Trust Alignment Over Time (SVG Trendline) */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">User-AI Alignment Trend</h3>
            <span className="flex items-center text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
              <TrendingUp className="w-3 h-3 mr-1" /> +9.1%
            </span>
          </div>
          <p className="text-xs text-gray-400 mb-4">Alignment Index (AI accuracy adjusted by engineer feedback)</p>

          {/* Pure SVG Line Chart */}
          <div className="relative h-28 w-full">
            <svg viewBox="0 0 100 35" className="w-full h-full overflow-visible" preserveAspectRatio="none">
              {/* Grids */}
              <line x1="0" y1="5" x2="100" y2="5" stroke="#f3f4f6" strokeWidth="0.5" />
              <line x1="0" y1="20" x2="100" y2="20" stroke="#f3f4f6" strokeWidth="0.5" />
              <line x1="0" y1="35" x2="100" y2="35" stroke="#e5e7eb" strokeWidth="0.5" />

              {/* Trend Path */}
              <path
                d="M 5,28 L 24,25 L 43,22 L 62,18 L 81,14 L 100,5"
                fill="none"
                stroke="url(#gradient-trust)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Dots on points */}
              <circle cx="5" cy="28" r="1.5" fill="#10b981" />
              <circle cx="24" cy="25" r="1.5" fill="#10b981" />
              <circle cx="43" cy="22" r="1.5" fill="#10b981" />
              <circle cx="62" cy="18" r="1.5" fill="#10b981" />
              <circle cx="81" cy="14" r="1.5" fill="#10b981" />
              <circle cx="100" cy="5" r="1.5" fill="#10b981" />

              {/* Definitions */}
              <defs>
                <linearGradient id="gradient-trust" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* X Axis labels */}
          <div className="flex justify-between text-[10px] text-gray-400 mt-2 px-1">
            {analytics.monthlyTrustIndex.map(idx => (
              <span key={idx.month}>{idx.month} ({idx.value}%)</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
