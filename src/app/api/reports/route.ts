import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { saveReport } from "@/lib/db";
import { checkIpRateLimit } from "@/lib/rate-limit";
import { WorkloadLine, WorkloadReport } from "@/lib/types";

const LeadRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  companyName: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  spendBand: z.string().trim().max(60).optional(),
  workload: z.array(z.unknown()).min(1).max(20),
  report: z.record(z.string(), z.unknown()),
});

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";

  const rate = await checkIpRateLimit(ip, "lead", 10);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many report requests. Please try again in an hour." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = LeadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid form submission." },
      { status: 400 }
    );
  }

  const publicSlug = crypto.randomBytes(5).toString("hex");
  const origin =
    process.env.NEXT_PUBLIC_APP_URL ??
    req.nextUrl.origin ??
    "http://localhost:3000";
  const publicUrl = `${origin}/r/${publicSlug}`;

  try {
    await saveReport({
      publicSlug,
      email: parsed.data.email,
      companyName: parsed.data.companyName || undefined,
      role: parsed.data.role || undefined,
      spendBand: parsed.data.spendBand || undefined,
      workload: parsed.data.workload as WorkloadLine[],
      report: parsed.data.report as unknown as WorkloadReport,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not save report to database. Check DATABASE_URL." },
      { status: 500 }
    );
  }

  // Send transactional email via Resend
  let emailSent = false;
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const resend = new Resend(resendKey);
      const fromAddress =
        process.env.RESEND_FROM_EMAIL ?? "TokenTrim <onboarding@resend.dev>";
      await resend.emails.send({
        from: fromAddress,
        to: parsed.data.email,
        subject: "Your TokenTrim LLM Cost Optimization Report",
        html: `
          <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto;">
            <h2>Your TokenTrim Cost Report is Ready</h2>
            <p>You can view and share your anonymized cost breakdown anytime at:</p>
            <p><a href="${publicUrl}">${publicUrl}</a></p>
            <p style="color: #64748b; font-size: 12px;">
              Email and company details are stripped from the public link.
            </p>
          </div>
        `,
      });
      emailSent = true;
    } catch {
      // Do not fail report creation if sandbox email delivery is restricted
      emailSent = false;
    }
  }

  return NextResponse.json({
    slug: publicSlug,
    publicUrl,
    emailSent,
  });
}