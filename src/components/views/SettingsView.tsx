import React, { useState } from "react";
import { Sliders, Shield, RefreshCw, Cpu, Database } from "lucide-react";

export const SettingsView: React.FC = () => {
  const [modelType, setModelType] = useState("gemini-2.5-flash");
  const [autoDeduplicate, setAutoDeduplicate] = useState(true);
  const [confidenceThreshold, setConfidenceThreshold] = useState(85);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs max-w-2xl mx-auto space-y-6" id="settings-view">
      <div className="border-b border-gray-100 pb-4">
        <h2 className="text-base font-extrabold text-gray-800 flex items-center">
          <Sliders className="w-5 h-5 mr-2 text-indigo-600" />
          TaskPilot Decision Engine Settings
        </h2>
        <p className="text-xs text-gray-400">
          Configure model parameters, trust calibration tolerances, and channel triggers.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Model select */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 block">Active Language Model (LLM):</label>
          <div className="relative">
            <select
              value={modelType}
              onChange={(e) => setModelType(e.target.value)}
              className="w-full bg-slate-50 border border-gray-200 rounded-xl p-3 text-xs focus:outline-none font-bold"
            >
              <option value="gemini-2.5-flash">Gemini 2.5 Flash (Default - Rapid & Low latency)</option>
              <option value="gemini-2.5-pro">Gemini 2.5 Pro (High Reasoning & Multi-step decisioning)</option>
              <option value="custom">Developer Sandbox Instance (Custom weights)</option>
            </select>
          </div>
        </div>

        {/* Sliders for Confidence threshold */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold text-gray-500">Minimum Decision Confidence Threshold:</label>
            <span className="font-mono font-bold text-indigo-600">{confidenceThreshold}%</span>
          </div>
          <input
            type="range"
            min="60"
            max="100"
            value={confidenceThreshold}
            onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
          />
          <span className="block text-[10px] text-gray-400 leading-normal font-medium">
            Triage recommendations scoring below this confidence value will require manual override confirmation before modifying the developer backlog queue.
          </span>
        </div>

        {/* Toggles */}
        <div className="space-y-4 pt-2">
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="auto-dedup"
              checked={autoDeduplicate}
              onChange={(e) => setAutoDeduplicate(e.target.checked)}
              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 mt-0.5"
            />
            <div className="space-y-0.5">
              <label htmlFor="auto-dedup" className="text-xs font-bold text-gray-800 select-none cursor-pointer">
                Automatic Correlation & Deduplication
              </label>
              <p className="text-[10px] text-gray-400 font-medium">
                When raw communications map to an existing Jira ticket, link them on the Relationship Knowledge Graph automatically instead of spawning redundant items.
              </p>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-5 rounded-xl cursor-pointer transition-colors shadow-2xs"
          >
            Save Configuration
          </button>

          {isSaved && (
            <span className="text-xs text-emerald-600 font-bold flex items-center">
              ✔ Settings stored. Reloading local environment...
            </span>
          )}
        </div>
      </form>
    </div>
  );
};
