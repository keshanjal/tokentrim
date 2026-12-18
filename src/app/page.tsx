"use client";

import { useState } from "react";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { PlainEnglishIntake } from "@/components/PlainEnglishIntake";
import { ResultsView } from "@/components/ResultsView";
import { DEFAULT_LINES, WorkloadForm } from "@/components/WorkloadForm";
import { analyzeWorkload } from "@/lib/cost-engine";
import { WorkloadLine, WorkloadReport } from "@/lib/types";
import { ThemeToggle } from "@/components/ThemeToggle";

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
        <header className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              TokenTrim by Meterline
            </p>
            <ThemeToggle />
          </div>
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Stop overpaying for frontier LLM tokens.
            </h1>
            <p className="mx-auto max-w-2xl text-base text-slate-600">
              Audit your monthly API spend across 6 providers using deterministic
              model downgrades, caching, batching, and routing.
            </p>
          </div>
        </header>
        <PlainEnglishIntake
          onExtracted={(extracted, inferred) => {
            setLines(extracted);
            setInferredFields(inferred);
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