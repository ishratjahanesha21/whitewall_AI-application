# ✍️ WriteWell — AI English Writing Coach

A production-grade English writing practice app powered by **Next.js 14** and **Hugging Face** AI models. Built for resume portfolios and future SaaS expansion.

---

## 🚀 Features

- **6 Curated Writing Prompts** — Beginner, Intermediate, Advanced levels
- **AI Feedback Engine** using 3 Hugging Face models:
  - `textattack/bert-base-uncased-CoLA` — Grammar acceptability scoring
  - `facebook/bart-large-mnli` — Zero-shot vocabulary & structure analysis
  - `distilbert-base-uncased-finetuned-sst-2-english` — Clarity scoring
- **Detailed Score Breakdown** — Grammar, Vocabulary, Clarity, Structure
- **Smart Corrections** — Rule-based issue detection with explanations
- **Word Count Tracker** with min/max word limits per prompt
- **Animated UI** — Parchment-aesthetic with smooth transitions
- **Fully Responsive** — Mobile + Desktop

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| AI Models | Hugging Face Inference API |
| Animations | CSS Keyframes |
| Icons | Lucide React |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── feedback/
│   │       └── route.ts          # POST /api/feedback — calls HF models
│   ├── components/
│   │   ├── CategoryCard.tsx      # Expandable score card per category
│   │   ├── FeedbackPanel.tsx     # Full feedback display
│   │   ├── PromptSelector.tsx    # Filterable prompt grid
│   │   ├── ScoreRing.tsx         # Animated SVG score ring
│   │   └── WritingEditor.tsx     # Textarea with word counter
│   ├── lib/
│   │   ├── huggingface.ts        # HF API calls + feedback builder
│   │   ├── prompts.ts            # Writing prompts config
│   │   └── types.ts              # TypeScript interfaces
│   ├── globals.css               # Parchment theme + animations
│   ├── layout.tsx                # Root layout + metadata
│   └── page.tsx                  # Main app page (3-view SPA)
```

---

## ⚙️ Setup & Installation

### 1. Clone and install

```bash
git clone <your-repo>
cd english-ai-app
npm install
```

### 2. Get your Hugging Face API token (FREE)

1. Go to [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
2. Click **New token** → choose **Read** role
3. Copy the token

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
HUGGINGFACE_API_TOKEN=hf_your_token_here
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🧠 How the AI Works

The feedback engine calls **3 Hugging Face models in parallel** (on the server-side API route):

```
User's text
    │
    ├──► bert-base-uncased-CoLA      → Grammar score (0–100)
    ├──► bart-large-mnli             → Vocabulary richness score
    ├──► bart-large-mnli             → Structure & organization score  
    └──► distilbert-finetuned-sst-2  → Clarity / confidence score
    
All 4 scores → Weighted average → Overall score
+ Rule-based correction engine (common English mistakes)
+ Level-appropriate improvement suggestions
```

> **Note:** HF free-tier models may take ~20–30 seconds on first load (cold start). Models stay warm for subsequent requests.

---

## 🌱 Future SaaS Expansion Ideas

This codebase is structured for growth:

- **User Auth** — Add NextAuth.js for accounts
- **Progress Tracking** — Store submissions in PostgreSQL/Supabase
- **Streak System** — Daily practice streaks with gamification
- **Premium Prompts** — Gated content for paid users
- **GPT-4 Tier** — Swap HF models for OpenAI on premium plan
- **Certificate System** — Generate PDF certificates for level completion
- **Classroom Mode** — Teacher dashboard for student management

---

## 🚢 Deployment

### Deploy to Vercel (recommended)

```bash
npm install -g vercel
vercel deploy
```

Add `HUGGINGFACE_API_TOKEN` to Vercel environment variables.

---

## 📄 License

MIT — Free to use and modify for personal and commercial projects.
# whitewall_AI-application
