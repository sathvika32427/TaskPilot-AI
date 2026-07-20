import React, { useState, useEffect, useRef } from "react";
import { ChatMessage } from "../types";
import { Send, RefreshCw, Sparkles, MessageSquare, Terminal, User } from "lucide-react";

interface ChatAssistantProps {
  onSendMessage: (msg: string) => Promise<void>;
  chatHistory: ChatMessage[];
  isLoading: boolean;
  onClearHistory: () => Promise<void>;
}

export const ChatAssistant: React.FC<ChatAssistantProps> = ({
  onSendMessage,
  chatHistory,
  isLoading,
  onClearHistory
}) => {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chats
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  const suggestions = [
    { label: "What is the highest priority maintenance task? 🚨", text: "What is the highest priority maintenance task?" },
    { label: "Show Plant A tasks 🏭", text: "Show Plant A tasks." },
    { label: "Which engineer has most workload? 👷", text: "Which engineer has most workload?" },
    { label: "Show active machine telemetry alerts 📡", text: "Show active machine telemetry alerts." }
  ];

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs flex flex-col h-[650px]" id="ai-chat-assistant">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4 shrink-0">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-sm">Proactive AI Chief of Staff</h3>
            <p className="text-[10px] text-gray-400 font-medium">TaskPilot Reasoning Assistant</p>
          </div>
        </div>

        <button
          onClick={onClearHistory}
          className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
          title="Clear Chat History"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Message History */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0 mb-4 text-xs">
        {chatHistory.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start space-x-2.5 ${
              msg.sender === "user" ? "flex-row-reverse space-x-reverse" : ""
            }`}
          >
            {/* Avatar */}
            <div
              className={`p-2 rounded-lg shrink-0 ${
                msg.sender === "user" ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600"
              }`}
            >
              {msg.sender === "user" ? <User className="w-4 h-4" /> : <Terminal className="w-4 h-4" />}
            </div>

            {/* Bubble */}
            <div
              className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed shadow-xs border ${
                msg.sender === "user"
                  ? "bg-indigo-600 text-white border-indigo-700 rounded-tr-none"
                  : "bg-gray-50/70 text-gray-800 border-gray-100 rounded-tl-none"
              }`}
            >
              {/* Message text with basic paragraph splitting */}
              <div className="space-y-2 whitespace-pre-wrap">
                {msg.text}
              </div>
              <span
                className={`text-[9px] block mt-1.5 ${
                  msg.sender === "user" ? "text-indigo-200 text-right" : "text-gray-400"
                }`}
              >
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start space-x-2.5">
            <div className="p-2 rounded-lg bg-gray-100 text-gray-600">
              <Terminal className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-gray-50/70 text-gray-500 border border-gray-100 rounded-2xl rounded-tl-none p-3.5 flex items-center space-x-2">
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              <span className="text-[10px] pl-1">Thinking... compiling task context</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestions */}
      {chatHistory.length <= 1 && !isLoading && (
        <div className="mb-4 shrink-0">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center">
            <MessageSquare className="w-3 h-3 mr-1" /> Quick Queries
          </p>
          <div className="grid grid-cols-1 gap-1.5">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => onSendMessage(s.text)}
                className="text-left bg-gray-50 hover:bg-indigo-50/40 hover:border-indigo-100 border border-gray-200/60 rounded-xl p-2.5 text-xs text-gray-600 hover:text-indigo-700 transition-colors cursor-pointer font-medium"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="relative shrink-0 flex items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Chief of Staff to synthesize queue, explain why, or draft standing notes..."
          disabled={isLoading}
          className="w-full bg-gray-50/50 hover:bg-gray-50 border border-gray-200 focus:border-indigo-500 rounded-xl py-3 pl-4 pr-12 text-xs text-gray-800 placeholder-gray-400 focus:outline-none transition-all disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="absolute right-2 bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
