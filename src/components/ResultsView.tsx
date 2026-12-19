"use client";

import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowRight,
  CheckCircle2,
  PhoneCall,
  ShieldCheck,
  TrendingDown,
  Wallet,
  Sparkles,
  BarChart3,
  Calculator,
  ChevronDown,
} from "lucide-react";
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

  const pctSaved =
    totals.currentMonthlySpend > 0
      ? Math.round(
          (totals.monthlyWithMeterlineSavings / totals.currentMonthlySpend) *
            100
        )
      : 0;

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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3
            className="h-5 w-5 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <h2 id="results-heading" className="text-xl font-bold text-slate-900">
            Your LLM Cost Breakdown
          </h2>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          100% deterministic math — no LLM touched these calculations
        </span>
      </div>

      {/* Headline Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Current Monthly Spend
            </p>
            <Wallet
              className="h-4 w-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 break-words text-3xl font-extrabold text-slate-900">
            {fmtUSD(totals.currentMonthlySpend)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Baseline across {lines.length} workload line
            {lines.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="min-w-0 overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              Optimized Monthly Spend
            </p>
            <TrendingDown
              className="h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <p className="break-words text-3xl font-extrabold text-emerald-900">
              {fmtUSD(totals.optimizedListMonthlySpend)}
            </p>
            {pctSaved > 0 && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                -{pctSaved}%
              </span>
            )}
          </div>
          <p className="mt-1 break-words text-xs font-medium text-emerald-700">
            {fmtUSD(totals.meterlineMonthlySpend)}/mo with Meterline (20% off)
          </p>
        </div>

        <div className="min-w-0 overflow-hidden rounded-xl border border-slate-900 bg-slate-900 p-5 text-white shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
              Potential Annual Savings
            </p>
            <Sparkles
              className="h-4 w-4 shrink-0 text-emerald-400"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 break-words text-3xl font-extrabold">
            {fmtUSD(totals.annualWithMeterlineSavings)}
          </p>
          <p className="mt-1 break-words text-xs text-slate-300">
            {fmtUSD(totals.annualListSavings)}/yr before Meterline discount
          </p>
        </div>
      </div>

      {/* Conditional CTA Banner */}
      {ctaMode === "meterline_high_savings" && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-700 bg-emerald-900 p-5 text-white shadow-sm sm:flex-row sm:items-center">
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
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            Monthly Savings by Optimization Lever
          </h3>
          <span className="text-xs font-medium text-slate-500">
            Sequential compounding · Zero double-counting
          </span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={leverData} margin={{ left: 8, right: 8, top: 6 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
                strokeOpacity={0.6}
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                stroke="#94a3b8"
              />
              <YAxis
                tick={{ fontSize: 12 }}
                width={72}
                tickFormatter={(v) => fmtUSD(Number(v))}
                stroke="#94a3b8"
              />
              <Tooltip formatter={(value) => fmtUSD(Number(value))} />
              <Bar
                dataKey="savings"
                fill="#047857"
                radius={[8, 8, 0, 0]}
                maxBarSize={56}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Expandable Calculation Order & Assumptions */}
      <details className="group rounded-xl border border-slate-200 bg-white shadow-sm">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-3.5 text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <Calculator
              className="h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            How these savings are calculated (order &amp; assumptions)
          </span>
          <ChevronDown
            className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div className="grid gap-3 border-t border-slate-100 p-4 sm:grid-cols-2 sm:p-5">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-900">
              1. Sequential Compounding
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Levers run in strict order —{" "}
              <strong className="text-slate-900">
                Downgrade → Caching → Batch 24h → Routing → Meterline 20%
              </strong>{" "}
              — each applied only to the remaining balance so savings never
              double-count.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-900">
              2. Prompt Caching (90% Hit Rate)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Computed only on the recommended model&apos;s published cache-read
              rate assuming <strong className="text-slate-900">90% hits</strong>{" "}
              and 10% cache writes. Models without cache pricing receive $0.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-900">
              3. Smart Routing (30% Sync Split)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Assumes{" "}
              <strong className="text-slate-900">
                30% of remaining synchronous traffic
              </strong>{" "}
              for Chat, RAG/Q&amp;A, and Classification/Extraction routes to the
              cheapest smallest-tier model when eligible.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-900">
              4. Verified Pricing &amp; Meterline 20%
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Uses official per-1M-token rates verified on{" "}
              <strong className="text-slate-900">2026-12-16</strong> (
              <code>PRICING_SOURCES.md</code>), with Meterline&apos;s flat{" "}
              <strong className="text-slate-900">20% discount</strong> applied
              last.
            </p>
          </div>
        </div>
      </details>

      {/* Per-Line Breakdown & Top 3 Options */}
      <div className="space-y-4">
        {lines.map((line, index) => (
          <div
            key={line.lineId}
            className="overflow-hidden rounded-xl border border-slate-200 border-l-4 border-l-emerald-600 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex min-w-0 items-start gap-2.5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                  {index + 1}
                </span>
                <div className="min-w-0">
                <h3 className="break-words text-base font-semibold text-slate-900">
  {line.label.trim() || `Workload #${index + 1}`}
</h3>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
                    <span>
                      {line.currentModel.name} (
                      {fmtUSD(line.baselineMonthlyCost)}/mo)
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="font-semibold text-emerald-700">
                      {line.recommendedModel.name} (
                      {fmtUSD(line.optimizedListMonthlyCost)}/mo)
                    </span>
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                Save {fmtUSD(line.totalListSavings)}/mo
              </span>
            </div>

            <p className="mt-3 text-sm text-slate-700">{line.reason}</p>

            {["groq", "deepseek", "mistral"].some(
              (p) =>
                p === line.currentModel.provider ||
                p === line.recommendedModel.provider
            ) && (
              <p className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-900">
                  Same-model hosting tip:
                </span>{" "}
                You can also compare alternate inference hosts (e.g., DeepInfra)
                serving the same open-weight model for potential extra savings.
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
                      <td className="py-2.5 pr-4 font-medium text-slate-900">
                        {alt.model.name}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-700">
                        {alt.qualityTierLabel}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold text-slate-900">
                        {fmtUSD(alt.monthlyCost)}
                      </td>
                      <td className="py-2.5 text-slate-600">{alt.tradeOff}</td>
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