"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ArrowRight, CheckCircle2, PhoneCall } from "lucide-react";
import { WorkloadReport } from "@/lib/types";

function fmtUSD(n: number): string {
  if (!Number.isFinite(n)) return "$0";
  if (Math.abs(n) >= 1_000_000) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(n);
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Math.abs(n) >= 100 ? 0 : 2,
  }).format(n);
}

export function ResultsView({
  report,
  ctaHref = "#save-report",
  ctaLabel = "Book a Meterline Call",
}: {
  report: WorkloadReport;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  const { totals, lines, ctaMode } = report;

  const leverData = [
    {
      name: "Downgrade",
      savings: Number(
        lines.reduce((s, l) => s + l.levers.downgradeSavings, 0).toFixed(2)
      ),
    },
    {
      name: "Caching",
      savings: Number(
        lines.reduce((s, l) => s + l.levers.cachingSavings, 0).toFixed(2)
      ),
    },
    {
      name: "Batch",
      savings: Number(
        lines.reduce((s, l) => s + l.levers.batchSavings, 0).toFixed(2)
      ),
    },
    {
      name: "Routing",
      savings: Number(
        lines.reduce((s, l) => s + l.levers.routingSavings, 0).toFixed(2)
      ),
    },
    {
      name: "Meterline 20%",
      savings: Number(
        lines.reduce((s, l) => s + l.levers.meterlineSavings, 0).toFixed(2)
      ),
    },
  ];

  return (
    <section aria-labelledby="results-heading" className="space-y-6">
      <h2 id="results-heading" className="text-xl font-bold text-slate-900">
        Your LLM Cost Breakdown
      </h2>
      <p className="text-xs font-medium text-emerald-700">
          100% deterministic math — no LLM touched these calculations.
      </p>
      {/* Headline Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Current Monthly Spend
          </p>
          <p className="mt-1 break-words text-3xl font-bold text-slate-900">
            {fmtUSD(totals.currentMonthlySpend)}
          </p>
        </div>

        <div className="min-w-0 overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
            Optimized Monthly Spend
          </p>
          <p className="mt-1 break-words text-3xl font-bold text-emerald-900">
            {fmtUSD(totals.optimizedListMonthlySpend)}
          </p>
          <p className="mt-1 break-words text-xs text-emerald-700">
            {fmtUSD(totals.meterlineMonthlySpend)}/mo with Meterline (20% off)
          </p>
        </div>

        <div className="min-w-0 overflow-hidden rounded-xl border border-slate-900 bg-slate-900 p-5 text-white">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-300">
            Potential Annual Savings
          </p>
          <p className="mt-1 break-words text-3xl font-bold">
            {fmtUSD(totals.annualWithMeterlineSavings)}
          </p>
          <p className="mt-1 break-words text-xs text-slate-300">
            {fmtUSD(totals.annualListSavings)}/yr before Meterline discount
          </p>
        </div>
      </div>

      {/* Conditional CTA Banner */}
      {ctaMode === "meterline_high_savings" && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-700 bg-emerald-900 p-5 text-white sm:flex-row sm:items-center">
          <div className="min-w-0">
            <h3 className="break-words text-base font-semibold">
              High-Impact Workload: Save{" "}
              {fmtUSD(totals.monthlyWithMeterlineSavings)}/mo
            </h3>
            <p className="mt-1 text-sm text-emerald-100">
              Teams spending at your scale use Meterline&apos;s routing gateway
              and 20% committed-use capacity to lock in these savings
              automatically.
            </p>
          </div>
          <a
            href={ctaHref}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
          >
            {ctaHref === "#save-report" ? (
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            )}
            {ctaLabel}
          </a>
        </div>
      )}

      {ctaMode === "already_efficient" && (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Your stack is already lean (under $50/mo potential savings)
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              We won&apos;t invent fake savings. Enter your email below if
              you&apos;d like us to alert you when providers drop prices for
              your models.
            </p>
          </div>
        </div>
      )}

      {/* Lever Contribution Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          Monthly Savings by Optimization Lever (Zero Double-Counting)
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={leverData} margin={{ left: 8, right: 8 }}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis
                tick={{ fontSize: 12 }}
                width={72}
                tickFormatter={(v) => fmtUSD(Number(v))}
              />
              <Tooltip formatter={(value) => fmtUSD(Number(value))} />
              <Bar dataKey="savings" fill="#047857" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

     <details className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm">
        <summary className="cursor-pointer font-semibold text-slate-900">
          How these savings are calculated (order &amp; assumptions)
        </summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs text-slate-600">
          <li>
            <strong className="text-slate-900">Sequential compounding:</strong>{" "}
            Levers run in strict order —{" "}
            <strong>
              Downgrade → Prompt Caching → Batch 24h → Smart Routing → Meterline
              20%
            </strong>{" "}
            — each applied only to the remaining balance so savings never
            double-count.
          </li>
          <li>
            <strong className="text-slate-900">Prompt caching:</strong> Computed
            only on the recommended target model&apos;s published cache-read
            rate assuming a <strong>90% cache hit rate</strong> (10% cache
            writes). Models without published cache pricing receive $0.
          </li>
          <li>
            <strong className="text-slate-900">Smart routing:</strong> Assumes{" "}
            <strong>30% of remaining synchronous (non-batch) traffic</strong>{" "}
            for Chat, RAG/Q&amp;A, and Classification/Extraction can route to
            the cheapest smallest-tier model when the target model isn&apos;t
            already smallest-tier.
          </li>
          <li>
            <strong className="text-slate-900">Model pricing &amp; Meterline 20%:</strong>{" "}
            Uses official per-1M-token rates verified on 2026-12-16 (
            <code>PRICING_SOURCES.md</code>), with Meterline&apos;s flat{" "}
            <strong>20% committed-use discount</strong> applied last on the
            optimized list bill.
          </li>
        </ul>
      </details>

      {/* Per-Line Breakdown & Top 3 Options */}
      <div className="space-y-4">
        {lines.map((line) => (
          <div
            key={line.lineId}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="min-w-0">
                <h3 className="break-words text-base font-semibold text-slate-900">
                  {line.label}
                </h3>
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
                  <span>
                    {line.currentModel.name} ({fmtUSD(line.baselineMonthlyCost)}
                    /mo)
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-semibold text-emerald-700">
                    {line.recommendedModel.name} (
                    {fmtUSD(line.optimizedListMonthlyCost)}/mo)
                  </span>
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                Save {fmtUSD(line.totalListSavings)}/mo
              </span>
            </div>

            <p className="mt-3 text-sm text-slate-700">{line.reason}</p>
{["groq", "deepseek", "mistral"].some(
  (p) => p === line.currentModel.provider || p === line.recommendedModel.provider
) && (
              <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-900">
                  Same-model hosting tip:
                </span>{" "}
                Before changing weights, compare alternate inference hosts
                (e.g., DeepInfra) serving the exact same open-weight model for
                potential extra savings.
              </p>
            )}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4 font-medium">Top 3 Options</th>
                    <th className="py-2 pr-4 font-medium">Quality Tier</th>
                    <th className="py-2 pr-4 font-medium">Monthly Cost</th>
                    <th className="py-2 font-medium">Trade-off</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {line.topThreeAlternatives.map((alt) => (
                    <tr key={alt.model.id}>
                      <td className="py-2 pr-4 font-medium text-slate-900">
                        {alt.model.name}
                      </td>
                      <td className="py-2 pr-4 text-slate-700">
                        {alt.qualityTierLabel}
                      </td>
                      <td className="py-2 pr-4 font-semibold text-slate-900">
                        {fmtUSD(alt.monthlyCost)}
                      </td>
                      <td className="py-2 text-slate-600">{alt.tradeOff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}