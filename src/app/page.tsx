"use client";

import { useState } from "react";
import { Prompt, PROMPTS } from "./lib/prompts";
import { WritingFeedback } from "./lib/types";
import PromptSelector from "./components/PromptSelector";
import WritingEditor from "./components/WritingEditor";
import FeedbackPanel from "./components/FeedbackPanel";
import { PenLine, LayoutGrid, MessageSquare, ChevronLeft } from "lucide-react";

type View = "prompts" | "write" | "feedback";

export default function Home() {
  const [view, setView] = useState<View>("prompts");
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [writingText, setWritingText] = useState("");
  const [feedback, setFeedback] = useState<WritingFeedback | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelectPrompt = (prompt: Prompt) => {
    setSelectedPrompt(prompt);
    setWritingText("");
    setFeedback(null);
    setError(null);
    setView("write");
  };

  const handleGetFeedback = async () => {
    if (!selectedPrompt || !writingText.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: writingText,
          promptTitle: selectedPrompt.title,
          level: selectedPrompt.level,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      setFeedback(data);
      setView("feedback");
    } catch {
      setError(
        "Network error. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTryAgain = () => {
    setFeedback(null);
    setError(null);
    setView("write");
  };

  const handleNewPrompt = () => {
    setSelectedPrompt(null);
    setWritingText("");
    setFeedback(null);
    setError(null);
    setView("prompts");
  };

  return (
    <div className="min-h-screen relative">
      {/* Header */}
      <header className="relative z-10 border-b border-ink-200/40 bg-parchment/80 backdrop-blur-sm sticky top-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-ink-800 rounded-lg flex items-center justify-center">
              <PenLine size={14} className="text-parchment" />
            </div>
            <span className="font-display font-bold text-ink-900 text-lg leading-none">
              WriteWell
            </span>
            <span className="font-body text-ink-400 text-xs hidden sm:block mt-0.5">
              AI English Coach
            </span>
          </div>

          {/* Nav tabs */}
          <nav className="flex items-center gap-1">
            {[
              { id: "prompts", icon: LayoutGrid, label: "Prompts" },
              { id: "write", icon: PenLine, label: "Write" },
              { id: "feedback", icon: MessageSquare, label: "Feedback" },
            ].map(({ id, icon: Icon, label }) => {
              const isActive = view === id;
              const isDisabled =
                (id === "write" && !selectedPrompt) ||
                (id === "feedback" && !feedback);
              return (
                <button
                  key={id}
                  onClick={() =>
                    !isDisabled && setView(id as View)
                  }
                  disabled={isDisabled}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-body font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-ink-800 text-parchment"
                      : isDisabled
                      ? "text-ink-300 cursor-not-allowed"
                      : "text-ink-600 hover:bg-parchment-dark"
                  }`}
                >
                  <Icon size={12} />
                  <span className="hidden sm:block">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* ── PROMPTS VIEW ── */}
        {view === "prompts" && (
          <div className="animate-fade-up">
            {/* Hero */}
            <div className="text-center mb-10">
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink-900 leading-tight mb-3">
                Practice Your
                <br />
                <span className="italic text-ink-500">English Writing</span>
              </h1>
              <p className="font-body text-ink-600 text-base max-w-md mx-auto">
                Choose a writing prompt, write your response, and get instant
                AI-powered feedback powered by Hugging Face models.
              </p>
              <div className="decorative-rule w-48 mx-auto mt-6" />
            </div>

            <PromptSelector
              onSelect={handleSelectPrompt}
              selectedId={selectedPrompt?.id}
            />
          </div>
        )}

        {/* ── WRITE VIEW ── */}
        {view === "write" && selectedPrompt && (
          <div className="max-w-2xl mx-auto animate-fade-up">
            {/* Back button */}
            <button
              onClick={handleNewPrompt}
              className="flex items-center gap-1.5 text-ink-500 hover:text-ink-700 text-sm font-body mb-6 transition-colors group"
            >
              <ChevronLeft
                size={15}
                className="group-hover:-translate-x-0.5 transition-transform"
              />
              Choose different prompt
            </button>

            <WritingEditor
              prompt={selectedPrompt}
              value={writingText}
              onChange={setWritingText}
              onSubmit={handleGetFeedback}
              loading={loading}
            />

            {/* Error */}
            {error && (
              <div className="mt-4 p-4 bg-crimson-400/10 border border-crimson-400/30 rounded-xl animate-fade-in">
                <p className="font-body text-crimson-600 text-sm">{error}</p>
              </div>
            )}
          </div>
        )}

        {/* ── FEEDBACK VIEW ── */}
        {view === "feedback" && feedback && (
          <div className="max-w-2xl mx-auto">
            {/* Actions */}
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={handleTryAgain}
                className="flex items-center gap-1.5 text-ink-500 hover:text-ink-700 text-sm font-body transition-colors group"
              >
                <ChevronLeft
                  size={15}
                  className="group-hover:-translate-x-0.5 transition-transform"
                />
                Edit my writing
              </button>

              <button
                onClick={handleNewPrompt}
                className="flex items-center gap-1.5 bg-ink-800 text-parchment px-4 py-2 rounded-lg text-xs font-body font-medium hover:bg-ink-700 transition-colors"
              >
                <PenLine size={12} />
                New prompt
              </button>
            </div>

            <FeedbackPanel feedback={feedback} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-16 border-t border-ink-200/30 py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-body text-ink-400 text-xs">
            WriteWell — Built with Next.js & Hugging Face AI
          </p>
          <p className="font-body text-ink-400 text-xs">
            Models: BERT CoLA · BART MNLI · DistilBERT SST-2
          </p>
        </div>
      </footer>
    </div>
  );
}
