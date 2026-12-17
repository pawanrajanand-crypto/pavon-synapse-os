"use client";

import React, { useState } from "react";
import { Sparkles, Send } from "lucide-react";

interface SkiperAiInputProps {
  onSearch: (query: string) => void;
  suggestedPrompts: string[];
  placeholder?: string;
}

export function SkiperAiInput({
  onSearch,
  suggestedPrompts,
  placeholder = "Ask anything about claim denials, CARC codes, or appeal strategies...",
}: SkiperAiInputProps) {
  const [value, setValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onSearch(value);
  };

  const handleSelectPrompt = (prompt: string) => {
    setValue(prompt);
    onSearch(prompt);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Search Input Box */}
      <form
        onSubmit={handleSubmit}
        className="relative flex items-center rounded-2xl bg-[#060A13] border-2 border-[#223356] focus-within:border-[#2DE1C2] shadow-2xl transition-all duration-300 overflow-hidden p-2 group"
      >
        <div className="pl-3 pr-2 text-[#2DE1C2]">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>

        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent px-2 py-3 text-sm text-white placeholder-slate-500 focus:outline-none"
        />

        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-[#2DE1C2] hover:bg-[#25CBAE] text-[#04120F] font-bold text-xs flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(45,225,194,0.3)] shrink-0"
        >
          <span>Ask AI</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Suggested Prompt Pills (Balanced 2-Column Grid — Zero Staircase Wrapping) */}
      <div className="mt-3 space-y-1.5">
        <span className="text-[11px] font-mono text-slate-500 block">Suggested Inquiries:</span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {suggestedPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSelectPrompt(prompt)}
              className="text-left text-xs font-mono text-slate-300 hover:text-white bg-[#0B1220] hover:bg-[#101A2F] border border-[#223356] hover:border-[#2DE1C2]/40 px-3.5 py-2 rounded-xl transition-colors truncate cursor-pointer"
              title={prompt}
            >
              &quot;{prompt}&quot;
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
