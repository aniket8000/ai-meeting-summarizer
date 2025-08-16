import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import isEmail from "isemail";
import { z } from "zod";

const BodySchema = z.object({
  to: z.string().min(1),           // comma-separated emails
  subject: z.string().min(1),
  body: z.string().min(1)
});

const resendKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.FROM_EMAIL; // must be verified in Resend console

function escapeHtml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function POST(req: NextRequest) {
  try {
    if (!resendKey) throw new Error("Missing RESEND_API_KEY");
    if (!fromEmail) throw new Error("Missing FROM_EMAIL");

    const { to, subject, body } = BodySchema.parse(await req.json());
    const recipients = to.split(",").map(e => e.trim()).filter(Boolean);
    if (recipients.length === 0) throw new Error("No recipients provided.");
    for (const r of recipients) {
      if (!isEmail.validate(r)) throw new Error(`Invalid email: ${r}`);
    }

    const resend = new Resend(resendKey);
    const res = await resend.emails.send({
      from: fromEmail,
      to: recipients,
      subject,
      html: `<div><h2>${escapeHtml(subject)}</h2><pre style="white-space:pre-wrap;font-family:ui-monospace,Consolas,monospace">${escapeHtml(body)}</pre></div>`
    });

    if (res.error) throw new Error(res.error.message ?? "Resend error");

    return NextResponse.json({ ok: true, id: res.data?.id ?? null });
  } catch (e: any) {
    console.error("Email error:", e);
    return new NextResponse(e?.message ?? "Email error", { status: 400 });
  }
}
