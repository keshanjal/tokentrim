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
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              TokenTrim Public Audit
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              Shared LLM Cost Report
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Audit Your Own Stack
            </Link>
             <ThemeToggle />
          </div>
        </div>

        <ResultsView report={record.report} 
          ctaHref="/"
          ctaLabel="Run Your Own Audit"
        />
      </div>
    </main>
  );
}