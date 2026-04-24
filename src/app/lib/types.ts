export interface FeedbackCategory {
  label: string;
  score: number; // 0-100
  comment: string;
  tip: string;
}

export interface WritingFeedback {
  overallScore: number;
  overallComment: string;
  categories: {
    grammar: FeedbackCategory;
    vocabulary: FeedbackCategory;
    clarity: FeedbackCategory;
    structure: FeedbackCategory;
  };
  corrections: Correction[];
  suggestions: string[];
  encouragement: string;
  wordCount: number;
  readabilityLevel: string;
}

export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
  type: "grammar" | "spelling" | "punctuation" | "word-choice";
}

export interface FeedbackRequest {
  text: string;
  promptTitle: string;
  level: string;
}
