"use client";

import { WritingFeedback } from "../lib/types";
import ScoreRing from "./ScoreRing";
import CategoryCard from "./CategoryCard";
import {
  AlertCircle,
  CheckCircle2,
  Sparkles,
  BookMarked,
  ArrowRight,
} from "lucide-react";

interface FeedbackPanelProps {
  feedback: WritingFeedback;
}

const CORRECTION_TYPE_STYLES = {
  grammar: "border-crimson-400/40 bg-crimson-400/5",
  spelling: "border-ink-400/40 bg-ink-200/10",
  punctuation: "border-ink-300/40 bg-ink-100/10",
  "word-choice": "border-ink-400/30 bg-sage-400/5",
};

export default function FeedbackPanel({ feedback }: FeedbackPanelProps) {
  return (
    <div className="space-y-6 animate-fade-up">
      {/* Overall score */}
      <div className="bg-parchment-dark/60 border border-ink-200/60 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <ScoreRing score={feedback.overallScore} size={130} />
          <div className="flex-1 text-center sm:text-left">
            <h3 className="font-display text-xl font-semibold text-ink-900 mb-2">
              Overall Assessment
            </h3>
            <p className="font-body text-ink-700 leading-relaxed text-sm">
              {feedback.overallComment}
            </p>
            <div className="mt-3 flex flex-wrap gap-3 justify-center sm:justify-start text-xs font-body text-ink-500">
              <span className="flex items-center gap-1">
                <BookMarked size={11} />
                {feedback.wordCount} words
              </span>
              <span className="flex items-center gap-1">
                <Sparkles size={11} />
                {feedback.readabilityLevel} readability
              </span>
            </div>
          </div>
        </div>

        {/* Encouragement */}
        <div className="mt-4 pt-4 border-t border-ink-200/40">
          <p className="font-body text-ink-600 text-sm text-center italic">
            {feedback.encouragement}
          </p>
        </div>
      </div>

      {/* Category breakdown */}
      <div>
        <h3 className="font-display font-semibold text-ink-800 mb-3 text-base">
          Detailed Breakdown
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CategoryCard category={feedback.categories.grammar} delay={0} />
          <CategoryCard category={feedback.categories.vocabulary} delay={100} />
          <CategoryCard category={feedback.categories.clarity} delay={200} />
          <CategoryCard category={feedback.categories.structure} delay={300} />
        </div>
      </div>

      {/* Corrections */}
      {feedback.corrections.length > 0 && (
        <div>
          <h3 className="font-display font-semibold text-ink-800 mb-3 text-base flex items-center gap-2">
            <AlertCircle size={15} className="text-crimson-500" />
            Things to Fix
          </h3>
          <div className="space-y-2">
            {feedback.corrections.map((c, i) => (
              <div
                key={i}
                className={`border rounded-xl p-3.5 animate-slide-in ${
                  CORRECTION_TYPE_STYLES[c.type]
                }`}
                style={{
                  animationDelay: `${i * 80}ms`,
                  animationFillMode: "both",
                }}
              >
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="font-mono text-sm line-through text-crimson-500 bg-crimson-400/10 px-1.5 py-0.5 rounded">
                    {c.original}
                  </span>
                  <ArrowRight size={12} className="text-ink-400" />
                  <span className="font-mono text-sm text-sage-600 bg-sage-400/10 px-1.5 py-0.5 rounded">
                    {c.corrected}
                  </span>
                  <span className="text-xs font-body text-ink-400 bg-ink-200/30 px-1.5 py-0.5 rounded-full capitalize">
                    {c.type.replace("-", " ")}
                  </span>
                </div>
                <p className="font-body text-xs text-ink-600 leading-relaxed">
                  {c.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {feedback.suggestions.length > 0 && (
        <div>
          <h3 className="font-display font-semibold text-ink-800 mb-3 text-base flex items-center gap-2">
            <CheckCircle2 size={15} className="text-sage-500" />
            Improvement Tips
          </h3>
          <ul className="space-y-2">
            {feedback.suggestions.map((s, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 animate-fade-up"
                style={{
                  animationDelay: `${i * 80}ms`,
                  animationFillMode: "both",
                }}
              >
                <span className="mt-0.5 w-5 h-5 rounded-full bg-sage-400/20 border border-sage-400/40 flex items-center justify-center flex-shrink-0 text-sage-600 text-xs font-mono">
                  {i + 1}
                </span>
                <p className="font-body text-ink-700 text-sm leading-relaxed">
                  {s}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
