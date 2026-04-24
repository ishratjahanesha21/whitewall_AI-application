"use client";

import { useState } from "react";
import { PROMPTS, LEVEL_CONFIG, Level, Prompt } from "../lib/prompts";
import { BookOpen, ChevronRight } from "lucide-react";

interface PromptSelectorProps {
  onSelect: (prompt: Prompt) => void;
  selectedId?: string;
}

export default function PromptSelector({
  onSelect,
  selectedId,
}: PromptSelectorProps) {
  const [activeLevel, setActiveLevel] = useState<Level | "all">("all");

  const filtered =
    activeLevel === "all"
      ? PROMPTS
      : PROMPTS.filter((p) => p.level === activeLevel);

  return (
    <div>
      {/* Level filter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {(["all", "beginner", "intermediate", "advanced"] as const).map(
          (lvl) => {
            const isActive = activeLevel === lvl;
            const cfg = lvl !== "all" ? LEVEL_CONFIG[lvl] : null;
            return (
              <button
                key={lvl}
                onClick={() => setActiveLevel(lvl)}
                className={`px-3 py-1.5 rounded-full text-xs font-body font-medium border transition-all duration-200 ${
                  isActive
                    ? "bg-ink-800 text-parchment border-ink-800"
                    : "bg-transparent text-ink-600 border-ink-300/50 hover:border-ink-500"
                }`}
              >
                {lvl === "all" ? "All Levels" : cfg?.label}
              </button>
            );
          }
        )}
      </div>

      {/* Prompt grid */}
      <div className="grid gap-3">
        {filtered.map((prompt, i) => {
          const cfg = LEVEL_CONFIG[prompt.level];
          const isSelected = selectedId === prompt.id;

          return (
            <button
              key={prompt.id}
              onClick={() => onSelect(prompt)}
              className={`text-left p-4 rounded-xl border transition-all duration-200 group animate-fade-up ${
                isSelected
                  ? "border-ink-500 bg-ink-800 text-parchment"
                  : "border-ink-200/60 bg-parchment-dark/50 hover:border-ink-400 hover:bg-parchment-dark"
              }`}
              style={{ animationDelay: `${i * 60}ms`, animationFillMode: "both" }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <BookOpen
                      size={13}
                      className={isSelected ? "text-ink-300" : "text-ink-500"}
                    />
                    <span
                      className={`text-xs font-body font-medium px-2 py-0.5 rounded-full border ${
                        isSelected
                          ? "bg-ink-700 text-ink-200 border-ink-600"
                          : `${cfg.bg} ${cfg.color} ${cfg.border}`
                      }`}
                    >
                      {cfg.label}
                    </span>
                    <span
                      className={`text-xs font-body ${
                        isSelected ? "text-ink-300" : "text-ink-400"
                      }`}
                    >
                      {prompt.minWords}–{prompt.maxWords} words
                    </span>
                  </div>
                  <h3
                    className={`font-display font-semibold text-base mb-1 ${
                      isSelected ? "text-parchment" : "text-ink-900"
                    }`}
                  >
                    {prompt.title}
                  </h3>
                  <p
                    className={`font-body text-xs leading-relaxed ${
                      isSelected ? "text-ink-300" : "text-ink-600"
                    }`}
                  >
                    {prompt.description}
                  </p>
                </div>
                <ChevronRight
                  size={16}
                  className={`mt-1 flex-shrink-0 transition-transform group-hover:translate-x-0.5 ${
                    isSelected ? "text-ink-300" : "text-ink-400"
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
