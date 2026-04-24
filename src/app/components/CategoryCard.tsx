"use client";

import { useState } from "react";
import { FeedbackCategory } from "../lib/types";
import { ChevronDown, ChevronUp, Lightbulb } from "lucide-react";

interface CategoryCardProps {
  category: FeedbackCategory;
  delay?: number;
}

export default function CategoryCard({
  category,
  delay = 0,
}: CategoryCardProps) {
  const [expanded, setExpanded] = useState(false);

  const { score } = category;
  const barColor =
    score >= 80
      ? "#5c8a60"
      : score >= 60
      ? "#8c7240"
      : "#c94455";

  const bgClass =
    score >= 80
      ? "bg-sage-400/10 border-sage-400/30"
      : score >= 60
      ? "bg-ink-200/20 border-ink-300/40"
      : "bg-crimson-400/10 border-crimson-400/30";

  return (
    <div
      className={`border rounded-xl p-4 ${bgClass} animate-fade-up`}
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-body font-semibold text-ink-800 text-sm tracking-wide uppercase">
          {category.label}
        </span>
        <span
          className="font-display font-bold text-lg"
          style={{ color: barColor }}
        >
          {score}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-parchment-dark rounded-full overflow-hidden mb-3">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{
            width: `${score}%`,
            backgroundColor: barColor,
            transitionDelay: `${delay + 200}ms`,
          }}
        />
      </div>

      {/* Comment */}
      <p className="font-body text-ink-700 text-sm leading-relaxed">
        {category.comment}
      </p>

      {/* Expandable tip */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="mt-3 flex items-center gap-1.5 text-xs font-body font-medium text-ink-500 hover:text-ink-700 transition-colors"
      >
        <Lightbulb size={12} />
        <span>How to improve</span>
        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>

      {expanded && (
        <div className="mt-2 pl-3 border-l-2 border-ink-300/40 animate-fade-in">
          <p className="font-body text-ink-600 text-xs leading-relaxed italic">
            {category.tip}
          </p>
        </div>
      )}
    </div>
  );
}
