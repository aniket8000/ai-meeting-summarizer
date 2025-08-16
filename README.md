# AI Meeting Summarizer

---

# Overview

This is a minimal, functional full-stack app built with Next.js (App Router + TypeScript). It accepts a plain-text meeting transcript and a user prompt; generates a structured summary via an LLM (Groq by default, OpenAI optional); allows the user to edit the summary; and finally sends the edited summary by email using Resend.

---

# Approach

- **Provider-agnostic LLM layer:** Support Groq (default) and OpenAI via `LLM_PROVIDER` so you can switch easily if one provider has quota/model issues.
- **Deterministic prompting:** Use a concise system instruction + explicit output template (Summary, Key Decisions, Risks, Action Items) and low temperature (0.2) to reduce hallucinations and enforce structure.
- **Editable output:** Return the summary as Markdown / plain text into a textarea so the user can correct/model output before sending.
- **Email via API (Resend):** Resend is simple to use on Vercel; we use the Resend API and a sandbox sender for immediate testing without domain setup.
- **No persistent storage:** The assignment didn’t require saving summaries; everything is processed in memory for simplicity and security.

---

# Process (how I built it)

1. **Project skeleton:** Next.js (App Router) TypeScript project with minimal dependencies.
2. **Basic UI:** Created a single page with:
   - File input (accept `.txt`) + paste textarea for transcript
   - Prompt textarea for custom instruction
   - Generate Summary button
   - Editable summary textarea
   - Email recipient input + Send button
3. **API routes:** Implemented two server routes under `app/api/`:
   - `/api/summarize` — calls Groq or OpenAI chat completions and returns summary
   - `/api/send-email` — validates recipients and calls Resend to send emails
4. **Prompt engineering:** Built a system prompt and output template to enforce sections.
5. **Testing:**
   - Local testing with dummy transcripts.
   - Switched providers when hitting quota/deprecation issues (OpenAI quota, Groq model decommission).
   - Resend sandbox (`onboarding@resend.dev`) used for sending to your verified recipient during development.
6. **Deployment preparation:** Ensured environment variables are used for all secrets and provided Vercel deployment instructions.

---

# Tech Stack

- **Next.js 14 (App Router)** — frontend + serverless API routes
- **TypeScript** — types & safety
- **Groq** (default) / **OpenAI** (optional) — LLMs
- **Resend** — email sending
- **Zod** — request validation
- **isemail** — email validation

---

# Features

- Upload or paste transcript (`.txt` recommended)
- Enter custom prompt/instruction
- Generate structured summary (Markdown-ish)
- Edit summary in-place
- Send summary by email to comma-separated recipients

---

# Files (important ones)

- `app/page.tsx` — UI
- `app/api/summarize/route.ts` — AI summarization
- `app/api/send-email/route.ts` — email sending (Resend)
- `.env.local` — env variables (not committed)

---

## Setup Instructions

### 1. Clone the repo

-- git clone https://github.com/aniket8000/ai-meeting-summarizer.git

-- cd ai-meeting-summarizer

### 2️. Install dependencies

-- npm install

### 3. Configure Environment Variables

-- Create a .env file in the root directory:

-- OPENAI_API_KEY=your_openai_api_key_here

-- RESEND_API_KEY=your_resend_api_key_here

-- FROM_EMAIL=onboarding@resend.dev # default Resend sender

### 4. Running Locally

-- npm run dev
