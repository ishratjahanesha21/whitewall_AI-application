export type Level = "beginner" | "intermediate" | "advanced";

export interface Prompt {
  id: string;
  title: string;
  description: string;
  level: Level;
  minWords: number;
  maxWords: number;
  tags: string[];
}

export const PROMPTS: Prompt[] = [
  {
    id: "daily-routine",
    title: "My Daily Routine",
    description:
      "Describe what you do every day from morning to night. Use present simple tense and time expressions like 'first', 'then', 'after that'.",
    level: "beginner",
    minWords: 50,
    maxWords: 150,
    tags: ["daily life", "present simple", "routine"],
  },
  {
    id: "favorite-place",
    title: "My Favorite Place",
    description:
      "Write about a place you love visiting. Describe what it looks like, sounds like, and why it makes you happy.",
    level: "beginner",
    minWords: 60,
    maxWords: 180,
    tags: ["description", "senses", "feelings"],
  },
  {
    id: "dream-holiday",
    title: "My Dream Holiday",
    description:
      "Describe your perfect holiday destination. Where would you go? What would you do? Who would you bring?",
    level: "beginner",
    minWords: 70,
    maxWords: 200,
    tags: ["travel", "future tense", "imagination"],
  },
  {
    id: "technology-opinion",
    title: "Technology in Our Lives",
    description:
      "Write your opinion about how smartphones have changed the way people communicate. Give at least two reasons with examples.",
    level: "intermediate",
    minWords: 120,
    maxWords: 280,
    tags: ["opinion", "technology", "argument"],
  },
  {
    id: "memorable-event",
    title: "A Memorable Event",
    description:
      "Describe a memorable event from your life. What happened, how did you feel, and what did you learn from it?",
    level: "intermediate",
    minWords: 100,
    maxWords: 250,
    tags: ["past tense", "narrative", "reflection"],
  },
  {
    id: "environment-essay",
    title: "Protecting Our Environment",
    description:
      "Write a persuasive essay on what individuals and governments can do to fight climate change. Use evidence and examples.",
    level: "advanced",
    minWords: 200,
    maxWords: 400,
    tags: ["persuasion", "environment", "essay"],
  },
];

export const LEVEL_CONFIG: Record<
  Level,
  { label: string; color: string; bg: string; border: string }
> = {
  beginner: {
    label: "Beginner",
    color: "text-sage-600",
    bg: "bg-sage-400/10",
    border: "border-sage-400/40",
  },
  intermediate: {
    label: "Intermediate",
    color: "text-ink-600",
    bg: "bg-ink-200/30",
    border: "border-ink-300/50",
  },
  advanced: {
    label: "Advanced",
    color: "text-crimson-600",
    bg: "bg-crimson-400/10",
    border: "border-crimson-400/40",
  },
};
