import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const BodySchema = z.object({
  transcript: z.string().min(1),
  prompt: z.string().min(1)
});

const PROVIDER = process.env.LLM_PROVIDER ?? "groq";

async function groqSummarize(transcript: string, userPrompt: string) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("Missing GROQ_API_KEY");

  const model = process.env.GROQ_MODEL ?? "llama-3.1-70b-versatile";

  const system = `You are an assistant that creates structured, executive-friendly meeting summaries.
Rules:
- Follow the user's instruction exactly.
- Return Markdown with headings, bullet points, and an "Action Items" section (owner + due date if present).
- Be concise and faithful to the transcript; avoid hallucinations.`;

  const messages = [
    { role: "system", content: system },
    {
      role: "user",
      content:
        `INSTRUCTION:\n${userPrompt}\n\nTRANSCRIPT:\n${transcript}\n\n` +
        `Output format:\n` +
        `# Summary\n- ...\n\n` +
        `## Key Decisions\n- ...\n\n` +
        `## Risks/Concerns\n- ...\n\n` +
        `## Action Items\n- [Owner] Task — Due: YYYY-MM-DD (if known)`
    }
  ];

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.2,
      max_tokens: 1200,
      stream: false
    })
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Groq error: ${t}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? "";
}

async function openaiSummarize(transcript: string, userPrompt: string) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY");
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: "You are an assistant that creates structured meeting summaries in Markdown." },
        { role: "user", content: `Instruction: ${userPrompt}\n\nTranscript:\n${transcript}` }
      ],
      temperature: 0.2,
      max_tokens: 1200
    })
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(`OpenAI error: ${t}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? "";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { transcript, prompt } = BodySchema.parse(body);

    const summary =
      (process.env.LLM_PROVIDER ?? "groq") === "openai"
        ? await openaiSummarize(transcript, prompt)
        : await groqSummarize(transcript, prompt);

    return NextResponse.json({ summary });
  } catch (e: any) {
    console.error("Summarize error:", e);
    return new NextResponse(e?.message ?? "Summarize error", { status: 400 });
  }
}
