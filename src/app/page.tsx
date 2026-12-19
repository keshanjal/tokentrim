"use client";

import { useState } from "react";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { PlainEnglishIntake } from "@/components/PlainEnglishIntake";
import { ResultsView } from "@/components/ResultsView";
import { DEFAULT_LINES, WorkloadForm } from "@/components/WorkloadForm";
import { analyzeWorkload } from "@/lib/cost-engine";
import { WorkloadLine, WorkloadReport } from "@/lib/types";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CsvUsageImport } from "@/components/CsvUsageImport";

export default function HomePage() {
  const [lines, setLines] = useState<WorkloadLine[]>(DEFAULT_LINES);
  const [inferredFields, setInferredFields] = useState<
    Record<string, string[]>
  >({});
  const [report, setReport] = useState<WorkloadReport | null>(null);
  const [calculating, setCalculating] = useState(false);

  const handleCalculate = () => {
    setCalculating(true);
    setTimeout(() => {
      setReport(analyzeWorkload(lines));
      setCalculating(false);
      setTimeout(() => {
        document
          .getElementById("results-heading")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    }, 250);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="space-y-6">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              TokenTrim by Meterline
            </span>
            <ThemeToggle />
          </div>

          <div className="space-y-3 text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Stop overpaying for frontier LLM tokens.
            </h1>
            <p className="mx-auto max-w-2xl text-base text-slate-600 sm:text-lg">
              Audit your monthly API spend across 6 providers using deterministic
              model downgrades, caching, batching, and routing.
            </p>
          </div>

          <div className="mx-auto grid max-w-2xl grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-white p-2 text-center text-xs font-medium text-slate-600 sm:gap-3 sm:p-2.5">
            <div className="rounded-lg bg-slate-50 px-2 py-2">
              <span className="font-bold text-emerald-700">1.</span> Describe or
              import CSV
            </div>
            <div className="rounded-lg bg-slate-50 px-2 py-2">
              <span className="font-bold text-emerald-700">2.</span> Review{" "}
              <span className="font-semibold text-slate-900">Inferred</span>{" "}
              fields
            </div>
            <div className="rounded-lg bg-slate-50 px-2 py-2">
              <span className="font-bold text-emerald-700">3.</span> Get exact
              savings
            </div>
          </div>
        </header>
        <PlainEnglishIntake
          onExtracted={(extracted, inferred) => {
            setLines(extracted);
            setInferredFields(inferred);
            setReport(null);
          }}
        />

        <CsvUsageImport
          onImport={(imported) => {
            setLines(imported);
            setInferredFields({});
            setReport(null);
          }}
        />

        <WorkloadForm
          lines={lines}
          onChange={setLines}
          onCalculate={handleCalculate}
          inferredFields={inferredFields}
          calculating={calculating}
        />

        {report && (
          <div
            className={`space-y-6 transition duration-200 ${
              calculating ? "blur-[2px] opacity-60" : "blur-0 opacity-100"
            }`}
          >
            <ResultsView report={report} />
            <LeadCaptureForm workload={lines} report={report} />
          </div>
        )}
      </div>
    </main>
  );
}