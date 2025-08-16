"use client";

import { useState, useRef } from "react";

export default function HomePage() {
  const [transcript, setTranscript] = useState("");
  const [prompt, setPrompt] = useState("Summarize in bullet points and highlight action items and owners.");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [emails, setEmails] = useState("");
  const [emailSubject, setEmailSubject] = useState("Meeting Summary");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const readFile = async (file: File) => {
    const text = await file.text();
    setTranscript(text);
  };

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.name.endsWith(".txt")) {
      alert("Please upload a .txt file.");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    await readFile(f);
  };

  const generateSummary = async () => {
    if (!transcript.trim()) {
      alert("Please paste a transcript or upload a .txt file.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, prompt })
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to summarize");
      }
      const data = await res.json();
      setSummary(data.summary ?? "");
    } catch (e: any) {
      alert(`Error: ${e.message ?? String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  const sendEmail = async () => {
    if (!summary.trim()) {
      alert("No summary to send.");
      return;
    }
    if (!emails.trim()) {
      alert("Please enter at least one recipient email.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: emails, subject: emailSubject, body: summary })
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to send email");
      }
      alert("Email sent!");
    } catch (e: any) {
      alert(`Email error: ${e.message ?? String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>AI Meeting Notes Summarizer</h1>
      <p style={{ color: "#444", marginBottom: 16 }}>
        Upload a .txt transcript or paste text, enter your instruction, generate an editable summary, then share via email.
      </p>

      <section style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8, marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>1) Transcript</h2>
        <input ref={fileRef} type="file" accept=".txt" onChange={onFileChange} />
        <textarea
          value={transcript}
          onChange={e => setTranscript(e.target.value)}
          placeholder="Paste transcript here…"
          rows={10}
          style={{ width: "100%", marginTop: 8, padding: 8 }}
        />
      </section>

      <section style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8, marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>2) Custom Instruction</h2>
        <textarea
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          rows={3}
          style={{ width: "100%", padding: 8 }}
        />
        <button
          onClick={generateSummary}
          disabled={loading}
          style={{ marginTop: 8, padding: "8px 12px", cursor: "pointer" }}
        >
          {loading ? "Generating…" : "Generate Summary"}
        </button>
      </section>

      <section style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8, marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>3) Editable Summary</h2>
        <textarea
          value={summary}
          onChange={e => setSummary(e.target.value)}
          placeholder="Summary will appear here. You can edit before sending."
          rows={14}
          style={{ width: "100%", padding: 8, whiteSpace: "pre-wrap" }}
        />
      </section>

      <section style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>4) Share via Email</h2>
        <input
          type="text"
          value={emails}
          onChange={e => setEmails(e.target.value)}
          placeholder="Recipient emails (comma-separated)"
          style={{ width: "100%", padding: 8, marginBottom: 8 }}
        />
        <input
          type="text"
          value={emailSubject}
          onChange={e => setEmailSubject(e.target.value)}
          placeholder="Subject"
          style={{ width: "100%", padding: 8, marginBottom: 8 }}
        />
        <button onClick={sendEmail} disabled={loading} style={{ padding: "8px 12px", cursor: "pointer" }}>
          {loading ? "Sending…" : "Send Email"}
        </button>
      </section>
      <p style={{ marginTop: 16, fontSize: 12, color: "#666" }}>
        Tip: tweak the instruction (e.g., “bullet points for execs”, “only risks & action items”, “include owner & due date”).
      </p>
    </main>
  );
}
