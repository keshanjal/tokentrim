"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Sparkles } from "lucide-react";
import { CsvUsageImport } from "@/components/CsvUsageImport";
import { MODELS } from "@/data/models";
import {
  ProviderId,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "@/lib/types";

const STORAGE_KEY = "tokentrim_workload_v1";

const PROVIDERS: { id: ProviderId; label: string }[] = [
  { id: "openai", label: "OpenAI" },
  { id: "anthropic", label: "Anthropic" },
  { id: "google", label: "Google (Gemini)" },
  { id: "mistral", label: "Mistral" },
  { id: "deepseek", label: "DeepSeek" },
  { id: "groq", label: "Groq (Open-Weight)" },
];

const TASK_TYPES: { id: TaskType; label: string }[] = [
  { id: "chat", label: "Chat" },
  { id: "classification_extraction", label: "Classification / Extraction" },
  { id: "summarisation", label: "Summarisation" },
  { id: "code_generation", label: "Code Generation" },
  { id: "rag_qa", label: "RAG / Q&A" },
  { id: "agentic_multistep", label: "Agentic / Multi-step" },
];

const QUALITY_OPTIONS: { id: QualityRequirement; label: string }[] = [
  { id: "must_stay_frontier", label: "Must stay frontier" },
  { id: "good_enough", label: "Good enough is fine" },
  { id: "cheapest_that_works", label: "Cheapest that works" },
];

export const DEFAULT_LINES: WorkloadLine[] = [
  {
    id: "line-1",
    label: "Customer Support Bot",
    provider: "openai",
    modelId: "gpt-6.2-astra",
    requestsPerMonth: 40000,
    avgInputTokens: 2000,
    avgOutputTokens: 500,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.5,
    batchEligibleShare: 0,
  },
];

function NumberField({
  id,
  value,
  min = 0,
  max,
  onCommit,
  className,
}: {
  id: string;
  value: number;
  min?: number;
  max?: number;
  onCommit: (next: number) => void;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <input
      id={id}
      type="number"
      min={min}
      max={max}
      value={draft ?? String(value)}
      onFocus={() => setDraft(String(value))}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        if (raw === "") {
          onCommit(0);
          return;
        }
        const num = Number(raw);
        if (!Number.isNaN(num)) {
          const clamped =
            max !== undefined
              ? Math.min(max, Math.max(min, num))
              : Math.max(min, num);
          onCommit(clamped);
        }
      }}
      onBlur={() => setDraft(null)}
      className={className}
    />
  );
}

interface WorkloadFormProps {
  lines: WorkloadLine[];
  onChange: (lines: WorkloadLine[]) => void;
  onCalculate: () => void;
  inferredFields?: Record<string, string[]>;
  calculating?: boolean;
}

export function WorkloadForm({
  lines,
  onChange,
  onCalculate,
  inferredFields = {},
  calculating = false,
}: WorkloadFormProps) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as WorkloadLine[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            onChange(parsed);
          }
        }
      } catch {
        // Ignore corrupt localStorage
      }
      setHydrated(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore quota errors
    }
  }, [lines, hydrated]);

  const updateLine = (id: string, patch: Partial<WorkloadLine>) => {
    onChange(
      lines.map((line) => (line.id === id ? { ...line, ...patch } : line))
    );
  };

  const handleProviderChange = (id: string, provider: ProviderId) => {
    const firstModel = MODELS.find((m) => m.provider === provider);
    updateLine(id, {
      provider,
      modelId: firstModel ? firstModel.id : "",
    });
  };

  const addLine = () => {
    const nextIdx = lines.length + 1;
    onChange([
      ...lines,
      {
        id: `line-${Date.now()}`,
        label: `Workload #${nextIdx}`,
        provider: "anthropic",
        modelId: "claude-sonnet-5.5",
        requestsPerMonth: 10000,
        avgInputTokens: 1000,
        avgOutputTokens: 300,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixShare: 0.2,
        batchEligibleShare: 0.5,
      },
    ]);
  };

  const removeLine = (id: string) => {
    if (lines.length <= 1) return;
    onChange(lines.filter((l) => l.id !== id));
  };

  const isInferred = (lineId: string, field: string) =>
    inferredFields[lineId]?.includes(field) ?? false;

  const InferredBadge = ({ show }: { show: boolean }) =>
    show ? (
      <span className="ml-1.5 inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">
        <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
        Inferred
      </span>
    ) : null;

  return (
    <section aria-labelledby="workload-heading" className="space-y-4">
      <CsvUsageImport onImport={(imported) => onChange(imported)} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="workload-heading"
          className="text-lg font-semibold text-slate-900"
        >
          Workload Lines
        </h2>
        <button
          type="button"
          onClick={addLine}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Workload Line
        </button>
      </div>

      <div className="space-y-4">
        {lines.map((line, index) => {
          const providerModels = MODELS.filter(
            (m) => m.provider === line.provider
          );

          return (
            <div
              key={line.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex-1">
                  <label htmlFor={`label-${line.id}`} className="sr-only">
                    Workload name
                  </label>
                  <input
                    id={`label-${line.id}`}
                    type="text"
                    value={line.label}
                    onChange={(e) =>
                      updateLine(line.id, { label: e.target.value })
                    }
                    placeholder={`Workload #${index + 1}`}
                    className="w-full max-w-sm rounded-md border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    aria-label={`Remove ${line.label}`}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor={`provider-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Provider
                    <InferredBadge show={isInferred(line.id, "provider")} />
                  </label>
                  <select
                    id={`provider-${line.id}`}
                    value={line.provider}
                    onChange={(e) =>
                      handleProviderChange(
                        line.id,
                        e.target.value as ProviderId
                      )
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900"
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`model-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Current Model
                    <InferredBadge show={isInferred(line.id, "modelId")} />
                  </label>
                  <select
                    id={`model-${line.id}`}
                    value={line.modelId}
                    onChange={(e) =>
                      updateLine(line.id, { modelId: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900"
                  >
                    {providerModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} (${m.inputPer1M}/${m.outputPer1M})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`task-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Task Type
                    <InferredBadge show={isInferred(line.id, "taskType")} />
                  </label>
                  <select
                    id={`task-${line.id}`}
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(line.id, {
                        taskType: e.target.value as TaskType,
                      })
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900"
                  >
                    {TASK_TYPES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`quality-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Quality Requirement
                    <InferredBadge
                      show={isInferred(line.id, "qualityRequirement")}
                    />
                  </label>
                  <select
                    id={`quality-${line.id}`}
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(line.id, {
                        qualityRequirement: e.target
                          .value as QualityRequirement,
                      })
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900"
                  >
                    {QUALITY_OPTIONS.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`reqs-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Requests / Month
                    <InferredBadge
                      show={isInferred(line.id, "requestsPerMonth")}
                    />
                  </label>
                  <NumberField
                    id={`reqs-${line.id}`}
                    min={0}
                    max={1_000_000_000}
                    value={line.requestsPerMonth}
                    onCommit={(n) =>
                      updateLine(line.id, { requestsPerMonth: n })
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-2 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`in-tok-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Avg Input Tokens / Req
                    <InferredBadge
                      show={isInferred(line.id, "avgInputTokens")}
                    />
                  </label>
                  <NumberField
                    id={`in-tok-${line.id}`}
                    min={0}
                    max={1_000_000}
                    value={line.avgInputTokens}
                    onCommit={(n) => updateLine(line.id, { avgInputTokens: n })}
                    className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-2 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`out-tok-${line.id}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Avg Output Tokens / Req
                    <InferredBadge
                      show={isInferred(line.id, "avgOutputTokens")}
                    />
                  </label>
                  <NumberField
                    id={`out-tok-${line.id}`}
                    min={0}
                    max={2_000_000}
                    value={line.avgOutputTokens}
                    onCommit={(n) =>
                      updateLine(line.id, { avgOutputTokens: n })
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-2 text-sm text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor={`cache-${line.id}`}
                      className="block text-xs font-medium text-slate-700"
                    >
                      Prefix %
                      <InferredBadge
                        show={isInferred(line.id, "repeatedPrefixShare")}
                      />
                    </label>
                    <NumberField
                      id={`cache-${line.id}`}
                      min={0}
                      max={100}
                      value={Math.round(line.repeatedPrefixShare * 100)}
                      onCommit={(n) =>
                        updateLine(line.id, { repeatedPrefixShare: n / 100 })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`batch-${line.id}`}
                      className="block text-xs font-medium text-slate-700"
                    >
                      Batch 24h %
                      <InferredBadge
                        show={isInferred(line.id, "batchEligibleShare")}
                      />
                    </label>
                    <NumberField
                      id={`batch-${line.id}`}
                      min={0}
                      max={100}
                      value={Math.round(line.batchEligibleShare * 100)}
                      onCommit={(n) =>
                        updateLine(line.id, { batchEligibleShare: n / 100 })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={calculating}
          onClick={onCalculate}
          className="rounded-lg bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:opacity-60"
        >
          {calculating ? "Calculating..." : "Calculate Savings"}
        </button>
      </div>
    </section>
  );
}