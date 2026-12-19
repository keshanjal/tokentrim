"use client";

import { useState } from "react";
import { FileSpreadsheet, Sparkles } from "lucide-react";
import { CsvUsageImport } from "@/components/CsvUsageImport";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { PlainEnglishIntake } from "@/components/PlainEnglishIntake";
import { ResultsView } from "@/components/ResultsView";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DEFAULT_LINES, WorkloadForm } from "@/components/WorkloadForm";
import { analyzeWorkload } from "@/lib/cost-engine";
import { WorkloadLine, WorkloadReport } from "@/lib/types";

export default function HomePage() {
  const [lines, setLines] = useState<WorkloadLine[]>(DEFAULT_LINES);
  const [inferredFields, setInferredFields] = useState<
    Record<string, string[]>
  >({});
  const [report, setReport] = useState<WorkloadReport | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [intakeTab, setIntakeTab] = useState<"english" | "csv">("english");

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
      <div className="mx-auto max-w-5xl space-y-8">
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

          {/* Borderless 3-step flow */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-700">
                1
              </span>
              Describe or import CSV
            </span>
            <span className="hidden text-slate-300 sm:inline">→</span>
            <span className="inline-flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-700">
                2
              </span>
              Review{" "}
              <span className="font-semibold text-slate-900">Inferred</span>{" "}
              fields
            </span>
            <span className="hidden text-slate-300 sm:inline">→</span>
            <span className="inline-flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-700">
                3
              </span>
              Get exact savings
            </span>
          </div>
        </header>

        {/* Unified 2-tab intake card */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 pt-1 sm:px-7">
            <div
              className="flex gap-6"
              role="tablist"
              aria-label="Workload intake method"
            >
              <button
                type="button"
                role="tab"
                aria-selected={intakeTab === "english"}
                onClick={() => setIntakeTab("english")}
                className={`inline-flex items-center gap-2 border-b-2 py-3.5 text-sm transition ${
                  intakeTab === "english"
                    ? "border-emerald-600 font-semibold text-slate-900"
                    : "border-transparent font-medium text-slate-500 hover:text-slate-900"
                }`}
              >
                <Sparkles className="h-4 w-4 text-emerald-600" />
                Describe in Plain English
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={intakeTab === "csv"}
                onClick={() => setIntakeTab("csv")}
                className={`inline-flex items-center gap-2 border-b-2 py-3.5 text-sm transition ${
                  intakeTab === "csv"
                    ? "border-emerald-600 font-semibold text-slate-900"
                    : "border-transparent font-medium text-slate-500 hover:text-slate-900"
                }`}
              >
                <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                Import Usage CSV
              </button>
            </div>

            <span className="hidden text-xs text-slate-400 sm:inline">
              Optional auto-fill
            </span>
          </div>

          {intakeTab === "english" ? (
            <PlainEnglishIntake
              onExtracted={(extracted, inferred) => {
                setLines(extracted);
                setInferredFields(inferred);
                setReport(null);
              }}
            />
          ) : (
            <CsvUsageImport
              onImport={(imported) => {
                setLines(imported);
                setInferredFields({});
                setReport(null);
              }}
            />
          )}
        </section>

        <div id="workload-form">
          <WorkloadForm
            lines={lines}
            onChange={setLines}
            onCalculate={handleCalculate}
            inferredFields={inferredFields}
            calculating={calculating}
          />
        </div>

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