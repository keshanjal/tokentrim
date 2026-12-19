import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResultsView } from "@/components/ResultsView";
import { getPublicReportBySlug } from "@/lib/db";
import { ThemeToggle } from "@/components/ThemeToggle";

// export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const record = await getPublicReportBySlug(slug);
  if (!record) return { title: "Report Not Found | TokenTrim" };

  const annual = Math.round(record.report.totals.annualWithMeterlineSavings);
  const title = `TokenTrim Report: $${annual.toLocaleString()}/yr Potential LLM Savings`;
  const description = `Current spend $${Math.round(record.report.totals.currentMonthlySpend)}/mo vs. optimized $${Math.round(record.report.totals.meterlineMonthlySpend)}/mo.`;
  const ogUrl = `/api/og?slug=${encodeURIComponent(slug)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: ogUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogUrl],
    },
  };
}

export default async function PublicReportPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const record = await getPublicReportBySlug(slug);
  if (!record) notFound();

  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              TokenTrim Public Audit
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Shared LLM Cost Report
            </h1>
            <p className="text-xs text-slate-600">
              Anonymized snapshot — email and company details are stripped
              server-side.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Audit Your Own Stack
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <ResultsView report={record.report} 
          ctaHref="/"
          ctaLabel="Run Your Own Audit"
        />
      </div>
    </main>
  );
}