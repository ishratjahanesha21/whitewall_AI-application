"use client";

import { useState, useEffect } from "react";
import { Prompt, LEVEL_CONFIG } from "../lib/prompts";
import { FileText, RotateCcw } from "lucide-react";

interface WritingEditorProps {
  prompt: Prompt;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  loading: boolean;
}

export default function WritingEditor({
  prompt,
  value,
  onChange,
  onSubmit,
  loading,
}: WritingEditorProps) {
  const [wordCount, setWordCount] = useState(0);
  const cfg = LEVEL_CONFIG[prompt.level];

  useEffect(() => {
    const words = value.trim().split(/\s+/).filter(Boolean);
    setWordCount(value.trim() ? words.length : 0);
  }, [value]);

  const progress = Math.min(
    100,
    (wordCount / prompt.minWords) * 100
  );
  const isReady = wordCount >= prompt.minWords;
  const isTooLong = wordCount > prompt.maxWords;

  const wordCountColor = isTooLong
    ? "text-crimson-500"
    : isReady
    ? "text-sage-600"
    : "text-ink-500";

  return (
    <div className="flex flex-col gap-4">
      {/* Prompt card */}
      <div className="bg-parchment-dark border border-ink-200/60 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <FileText size={13} className="text-ink-500" />
          <span
            className={`text-xs font-body font-medium px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color} ${cfg.border}`}
          >
            {cfg.label}
          </span>
          <span className="text-xs font-body text-ink-400">
            {prompt.minWords}–{prompt.maxWords} words
          </span>
        </div>
        <h2 className="font-display font-semibold text-ink-900 text-lg mb-1">
          {prompt.title}
        </h2>
        <p className="font-body text-ink-700 text-sm leading-relaxed">
          {prompt.description}
        </p>
      </div>

      {/* Textarea */}
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Start writing here... Don't worry about being perfect. Just write!"
          className="lined-paper w-full min-h-[280px] bg-parchment border border-ink-200/50 rounded-xl px-5 pt-4 pb-16 font-body text-ink-900 text-base leading-8 resize-none focus:border-ink-500 focus:ring-2 focus:ring-ink-300/20 transition-all placeholder:text-ink-300 placeholder:not-italic"
          disabled={loading}
        />

        {/* Clear button */}
        {value && (
          <button
            onClick={() => onChange("")}
            className="absolute top-3 right-3 p-1.5 text-ink-400 hover:text-ink-600 transition-colors rounded-lg hover:bg-ink-200/30"
            title="Clear text"
          >
            <RotateCcw size={13} />
          </button>
        )}

        {/* Bottom bar inside textarea */}
        <div className="absolute bottom-0 left-0 right-0 px-4 py-2.5 flex items-center justify-between border-t border-ink-200/30">
          {/* Word count + progress */}
          <div className="flex items-center gap-3">
            <span className={`font-mono text-xs font-medium ${wordCountColor}`}>
              {wordCount} / {prompt.minWords} words
            </span>
            {/* mini progress bar */}
            <div className="w-20 h-1.5 bg-ink-200/40 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progress}%`,
                  backgroundColor: isReady ? "#5c8a60" : "#b09356",
                }}
              />
            </div>
          </div>

          {isTooLong && (
            <span className="text-xs font-body text-crimson-500">
              Too long! Max {prompt.maxWords} words.
            </span>
          )}
        </div>
      </div>

      {/* Submit button */}
      <button
        onClick={onSubmit}
        disabled={!isReady || isTooLong || loading || !value.trim()}
        className={`relative w-full py-3.5 rounded-xl font-body font-semibold text-sm tracking-wide transition-all duration-300 overflow-hidden ${
          isReady && !isTooLong && !loading
            ? "bg-ink-800 text-parchment hover:bg-ink-700 active:scale-[0.99] shadow-lg shadow-ink-900/20"
            : "bg-ink-200/50 text-ink-400 cursor-not-allowed"
        }`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-parchment/30 border-t-parchment rounded-full animate-spin" />
            Analyzing your writing...
          </span>
        ) : !isReady ? (
          `Write ${prompt.minWords - wordCount} more word${
            prompt.minWords - wordCount !== 1 ? "s" : ""
          } to unlock feedback`
        ) : (
          "✦ Get AI Feedback"
        )}
      </button>

      {!isReady && value.length > 0 && (
        <p className="text-center text-xs font-body text-ink-400">
          Keep writing! You need at least {prompt.minWords} words for meaningful
          feedback.
        </p>
      )}
    </div>
  );
}
