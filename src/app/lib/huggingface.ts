import { WritingFeedback, FeedbackRequest } from "./types";

const HF_API_URL = "https://api-inference.huggingface.co/models";

// We use facebook/bart-large-mnli for zero-shot classification
// and microsoft/DialoGPT or similar text generation models
// For this app, we'll use a combination approach via HF Inference API

export async function analyzeWriting(
  request: FeedbackRequest
): Promise<WritingFeedback> {
  const token = process.env.HUGGINGFACE_API_TOKEN;

  if (!token) {
    throw new Error("Hugging Face API token is not configured.");
  }

  const { text, promptTitle, level } = request;
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  // ── Step 1: Grammar & Fluency scoring via text classification ──
  // We use "textattack/bert-base-uncased-CoLA" — trained on CoLA dataset
  // (Corpus of Linguistic Acceptability) to score grammatical acceptability
  const grammarRes = await fetch(
    `${HF_API_URL}/textattack/bert-base-uncased-CoLA`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: text.substring(0, 512), // CoLA works on shorter texts
      }),
    }
  );

  let grammarScore = 70; // default fallback
  if (grammarRes.ok) {
    const grammarData = await grammarRes.json();
    // CoLA returns [{label: "acceptable"/"unacceptable", score: 0-1}]
    if (Array.isArray(grammarData) && grammarData[0]) {
      const results = Array.isArray(grammarData[0])
        ? grammarData[0]
        : grammarData;
      const acceptableResult = results.find(
        (r: { label: string; score: number }) =>
          r.label?.toLowerCase() === "acceptable"
      );
      if (acceptableResult) {
        grammarScore = Math.round(acceptableResult.score * 100);
      }
    }
  }

  // ── Step 2: Sentiment / Tone analysis ──
  // "distilbert-base-uncased-finetuned-sst-2-english" for overall positivity/clarity
  const sentimentRes = await fetch(
    `${HF_API_URL}/distilbert-base-uncased-finetuned-sst-2-english`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: text.substring(0, 512) }),
    }
  );

  let clarityScore = 72;
  if (sentimentRes.ok) {
    const sentData = await sentimentRes.json();
    if (Array.isArray(sentData) && sentData[0]) {
      const results = Array.isArray(sentData[0]) ? sentData[0] : sentData;
      const positiveResult = results.find(
        (r: { label: string; score: number }) =>
          r.label?.toUpperCase() === "POSITIVE"
      );
      // Higher positivity → clearer/more confident writing
      if (positiveResult) {
        clarityScore = Math.round(40 + positiveResult.score * 50);
      }
    }
  }

  // ── Step 3: Zero-shot classification for vocabulary richness ──
  // "facebook/bart-large-mnli" — classify writing quality
  const vocabLabels = [
    "uses rich and varied vocabulary",
    "uses simple and repetitive vocabulary",
    "uses intermediate vocabulary",
  ];

  const vocabRes = await fetch(`${HF_API_URL}/facebook/bart-large-mnli`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: text.substring(0, 600),
      parameters: { candidate_labels: vocabLabels },
    }),
  });

  let vocabularyScore = 65;
  if (vocabRes.ok) {
    const vocabData = await vocabRes.json();
    if (vocabData.scores && vocabData.labels) {
      const richIdx = vocabData.labels.indexOf("uses rich and varied vocabulary");
      const simpleIdx = vocabData.labels.indexOf(
        "uses simple and repetitive vocabulary"
      );
      const richScore = richIdx >= 0 ? vocabData.scores[richIdx] : 0;
      const simpleScore = simpleIdx >= 0 ? vocabData.scores[simpleIdx] : 0;
      vocabularyScore = Math.round(30 + richScore * 70 - simpleScore * 30);
      vocabularyScore = Math.max(20, Math.min(100, vocabularyScore));
    }
  }

  // ── Step 4: Structure analysis via zero-shot ──
  const structureLabels = [
    "well organized with clear introduction and conclusion",
    "has logical flow and coherent paragraphs",
    "lacks structure and organization",
  ];

  const structRes = await fetch(`${HF_API_URL}/facebook/bart-large-mnli`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: text.substring(0, 600),
      parameters: { candidate_labels: structureLabels },
    }),
  });

  let structureScore = 68;
  if (structRes.ok) {
    const structData = await structRes.json();
    if (structData.scores && structData.labels) {
      const organizedIdx = structData.labels.indexOf(
        "well organized with clear introduction and conclusion"
      );
      const flowIdx = structData.labels.indexOf(
        "has logical flow and coherent paragraphs"
      );
      const organized = organizedIdx >= 0 ? structData.scores[organizedIdx] : 0;
      const flow = flowIdx >= 0 ? structData.scores[flowIdx] : 0;
      structureScore = Math.round((organized * 0.5 + flow * 0.5) * 100);
      structureScore = Math.max(20, Math.min(100, structureScore));
    }
  }

  // ── Step 5: Assemble feedback ──
  const overallScore = Math.round(
    grammarScore * 0.35 +
      vocabularyScore * 0.25 +
      clarityScore * 0.2 +
      structureScore * 0.2
  );

  return buildFeedback({
    overallScore,
    grammarScore,
    vocabularyScore,
    clarityScore,
    structureScore,
    wordCount,
    level,
    text,
    promptTitle,
  });
}

// ── Feedback builder — produces human-readable feedback from scores ──
function buildFeedback(params: {
  overallScore: number;
  grammarScore: number;
  vocabularyScore: number;
  clarityScore: number;
  structureScore: number;
  wordCount: number;
  level: string;
  text: string;
  promptTitle: string;
}): WritingFeedback {
  const {
    overallScore,
    grammarScore,
    vocabularyScore,
    clarityScore,
    structureScore,
    wordCount,
    level,
    text,
  } = params;

  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 10);
  const avgSentenceLen =
    sentences.length > 0
      ? Math.round(wordCount / sentences.length)
      : wordCount;

  // Vocabulary diversity (type-token ratio)
  const words = text.toLowerCase().match(/\b[a-z]+\b/g) || [];
  const uniqueWords = new Set(words);
  const ttr = words.length > 0 ? uniqueWords.size / words.length : 0;
  const diversityBonus = ttr > 0.6 ? 10 : ttr > 0.45 ? 5 : 0;

  const adjustedVocab = Math.min(100, vocabularyScore + diversityBonus);

  // Readability estimate based on avg sentence length
  const readabilityLevel =
    avgSentenceLen <= 10
      ? "Easy"
      : avgSentenceLen <= 18
      ? "Moderate"
      : "Complex";

  // Grammar comments
  const grammarComment =
    grammarScore >= 80
      ? "Your sentences are grammatically strong. Great job!"
      : grammarScore >= 60
      ? "Mostly correct grammar with a few errors to work on."
      : "Several grammar issues found. Focus on verb tenses and sentence structure.";

  const grammarTip =
    grammarScore >= 80
      ? "Try using more complex sentence structures like relative clauses."
      : grammarScore >= 60
      ? "Review subject-verb agreement and article usage (a/an/the)."
      : "Practice writing simple sentences first, then add detail gradually.";

  // Vocabulary comments
  const vocabComment =
    adjustedVocab >= 80
      ? "Excellent word variety! You use a rich range of vocabulary."
      : adjustedVocab >= 60
      ? "Good vocabulary use. Try to avoid repeating the same words."
      : "Your writing would benefit from more varied vocabulary choices.";

  const vocabTip =
    adjustedVocab >= 80
      ? "Explore academic or domain-specific words to elevate your writing further."
      : adjustedVocab >= 60
      ? "Use a thesaurus to find synonyms for commonly repeated words."
      : "Learn 5 new words each day and try to use them in your writing.";

  // Clarity comments
  const clarityComment =
    clarityScore >= 75
      ? "Your writing is clear and easy to follow."
      : clarityScore >= 55
      ? "Your ideas come through, but some sentences could be clearer."
      : "Work on making your ideas clearer and more direct.";

  const clarityTip =
    clarityScore >= 75
      ? "Add specific details and examples to make your writing even more vivid."
      : clarityScore >= 55
      ? "Read your work aloud — awkward sentences will stand out."
      : "Write shorter sentences and one idea per sentence.";

  // Structure comments
  const structureComment =
    structureScore >= 75
      ? "Well-organized writing with a clear flow from start to finish."
      : structureScore >= 55
      ? "Your writing has some structure. Try to add a clearer introduction."
      : "Your writing needs more organization. Use paragraphs for each idea.";

  const structureTip =
    structureScore >= 75
      ? "Add transition words like 'however', 'therefore', 'in addition' to connect ideas."
      : structureScore >= 55
      ? "Use the structure: Introduction → Main Points → Conclusion."
      : "Start with 'I will write about...' to give your writing a clear direction.";

  // Corrections — extract potential issues
  const corrections = detectIssues(text);

  // Overall comment
  const overallComment =
    overallScore >= 85
      ? `Outstanding writing for a ${level} level! Your text shows real skill and effort.`
      : overallScore >= 70
      ? `Good work! This is solid ${level} level writing with some areas to refine.`
      : overallScore >= 55
      ? `A decent attempt. Focus on the suggestions below to improve your writing.`
      : `Keep practicing! Every great writer started exactly where you are now.`;

  // Encouragement
  const encouragements = [
    "Remember: every expert was once a beginner. You're on the right path! 🌱",
    "Writing improves with every word you write. Keep going! ✍️",
    "Your willingness to practice is the most important skill of all. 💪",
    "Great effort today! Come back tomorrow and watch yourself improve. 🚀",
    "Each practice session makes you a stronger writer. Be proud! ⭐",
  ];

  const encouragement =
    encouragements[Math.floor(Math.random() * encouragements.length)];

  // Suggestions based on level and scores
  const suggestions: string[] = [];
  if (level === "beginner") {
    if (grammarScore < 75)
      suggestions.push(
        "Practice using simple past tense: 'I went', 'She ate', 'They played'."
      );
    if (wordCount < 60)
      suggestions.push(
        "Try to write at least 60 words. More practice = faster improvement!"
      );
    suggestions.push(
      "Use connectors: 'because', 'but', 'so', 'and' to join your ideas."
    );
  } else if (level === "intermediate") {
    suggestions.push(
      "Add more specific examples to support your main points."
    );
    if (adjustedVocab < 70)
      suggestions.push(
        "Replace simple words: instead of 'good', try 'excellent', 'beneficial', 'effective'."
      );
    suggestions.push("Use a variety of sentence lengths for better rhythm.");
  } else {
    suggestions.push(
      "Consider using passive voice strategically for formal writing."
    );
    suggestions.push(
      "Strengthen your argument with counter-arguments and rebuttals."
    );
    if (ttr < 0.5)
      suggestions.push(
        "Aim for a higher type-token ratio by varying your word choices more."
      );
  }

  return {
    overallScore,
    overallComment,
    categories: {
      grammar: {
        label: "Grammar",
        score: grammarScore,
        comment: grammarComment,
        tip: grammarTip,
      },
      vocabulary: {
        label: "Vocabulary",
        score: adjustedVocab,
        comment: vocabComment,
        tip: vocabTip,
      },
      clarity: {
        label: "Clarity",
        score: clarityScore,
        comment: clarityComment,
        tip: clarityTip,
      },
      structure: {
        label: "Structure",
        score: structureScore,
        comment: structureComment,
        tip: structureTip,
      },
    },
    corrections,
    suggestions,
    encouragement,
    wordCount,
    readabilityLevel,
  };
}

// ── Simple rule-based issue detector (complements HF models) ──
function detectIssues(text: string) {
  const corrections = [];

  // Common errors
  const rules = [
    {
      pattern: /\bi am\b/gi,
      suggestion: "I am",
      type: "grammar" as const,
      explanation: "Always capitalize 'I' when used as a pronoun.",
    },
    {
      pattern: /\bdont\b/gi,
      suggestion: "don't",
      type: "punctuation" as const,
      explanation: "Use an apostrophe in contractions: don't = do not.",
    },
    {
      pattern: /\bcant\b/gi,
      suggestion: "can't",
      type: "punctuation" as const,
      explanation: "Use an apostrophe in contractions: can't = cannot.",
    },
    {
      pattern: /\bwont\b/gi,
      suggestion: "won't",
      type: "punctuation" as const,
      explanation: "Use an apostrophe in contractions: won't = will not.",
    },
    {
      pattern: /\bim\b/gi,
      suggestion: "I'm",
      type: "punctuation" as const,
      explanation: "I'm is a contraction of 'I am'. Always capitalize 'I'.",
    },
    {
      pattern: /\byour welcome\b/gi,
      suggestion: "you're welcome",
      type: "grammar" as const,
      explanation:
        "'Your' shows possession. 'You're' = 'you are'. Use 'you're welcome'.",
    },
    {
      pattern: /\btheir is\b/gi,
      suggestion: "there is",
      type: "grammar" as const,
      explanation:
        "'Their' shows possession. 'There is' refers to existence or location.",
    },
    {
      pattern: /\b(very very|really really)\b/gi,
      suggestion: "a stronger adjective",
      type: "word-choice" as const,
      explanation:
        "Avoid doubling intensifiers. Use a stronger word instead (e.g., 'extremely').",
    },
    {
      pattern: /\b(alot)\b/gi,
      suggestion: "a lot",
      type: "spelling" as const,
      explanation: "'Alot' is not a word. The correct form is two words: 'a lot'.",
    },
    {
      pattern: /\b(recieve)\b/gi,
      suggestion: "receive",
      type: "spelling" as const,
      explanation: "Remember: 'i before e except after c'. It's 'receive'.",
    },
  ];

  for (const rule of rules) {
    const match = text.match(rule.pattern);
    if (match && corrections.length < 4) {
      corrections.push({
        original: match[0],
        corrected: rule.suggestion,
        explanation: rule.explanation,
        type: rule.type,
      });
    }
  }

  return corrections;
}
