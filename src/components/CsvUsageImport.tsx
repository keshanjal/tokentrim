"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  CheckCircle2,
  Download,
  Upload,
} from "lucide-react";
import { ProviderId, TaskType, WorkloadLine } from "@/lib/types";

interface CsvUsageImportProps {
  onImport: (lines: WorkloadLine[]) => void;
}

const SAMPLE_CSV = [
  "model,requests,input_tokens,output_tokens,task_type",
  "gpt-6.2-astra,40000,60000000,12000000,chat",
  "claude-sonnet-5.5,120000,84000000,18000000,rag_qa",
  "gemini-3.8-flash,200000,40000000,4000000,classification_extraction",
].join("\n");

// Normalize OpenAI / Anthropic export model strings to exact src/data/models.ts IDs
function matchModel(raw: string): { provider: ProviderId; modelId: string } {
  const m = raw.toLowerCase().trim();

  if (
    m.includes("astra") ||
    m.includes("gpt-4") ||
    m.includes("o1") ||
    m.includes("o3")
  ) {
    return { provider: "openai", modelId: "gpt-6.2-astra" };
  }
  if (m.includes("sol") || m.includes("gpt-4o-mini")) {
    return { provider: "openai", modelId: "gpt-6.2-sol" };
  }
  if (m.includes("luna") || m.includes("nano")) {
    return { provider: "openai", modelId: "gpt-6-luna" };
  }
  if (m.includes("opus")) {
    return { provider: "anthropic", modelId: "claude-opus-5.5" };
  }
  if (m.includes("sonnet")) {
    return { provider: "anthropic", modelId: "claude-sonnet-5.5" };
  }
  if (m.includes("haiku")) {
    return { provider: "anthropic", modelId: "claude-haiku-5.5" };
  }
  if (m.includes("argon") || m.includes("gemini-pro")) {
    return { provider: "google", modelId: "gemini-4-argon" };
  }
  if (m.includes("hydrogen")) {
    return { provider: "google", modelId: "gemini-4-hydrogen" };
  }
  if (m.includes("gemini") || m.includes("flash")) {
    return { provider: "google", modelId: "gemini-3.8-flash" };
  }
  if (m.includes("mistral-large")) {
    return { provider: "mistral", modelId: "mistral-large-3" };
  }
  if (m.includes("mistral-medium")) {
    return { provider: "mistral", modelId: "mistral-medium" };
  }
  if (m.includes("mistral-small")) {
    return { provider: "mistral", modelId: "mistral-small-4" };
  }
  if (m.includes("deepseek-v4-pro") || m.includes("deepseek-r1")) {
    return { provider: "deepseek", modelId: "deepseek-v4-pro" };
  }
  if (m.includes("deepseek-flash") || m.includes("deepseek-v4.1")) {
    return { provider: "deepseek", modelId: "deepseek-flash" };
  }
  if (m.includes("deepseek")) {
    return { provider: "deepseek", modelId: "deepseek-v3-2" };
  }
  if (m.includes("70b")) {
    return { provider: "groq", modelId: "llama-3.3-70b-groq" };
  }
  if (m.includes("8b")) {
    return { provider: "groq", modelId: "llama-3.1-8b-groq" };
  }
  if (m.includes("gpt-oss")) {
    return { provider: "groq", modelId: "gpt-oss-120b-groq" };
  }

  return { provider: "openai", modelId: "gpt-6.2-sol" };
}

function normalizeTaskType(raw: string): TaskType {
  const t = raw.toLowerCase().trim();
  if (t.includes("class") || t.includes("extract") || t.includes("tag")) {
    return "classification_extraction";
  }
  if (t.includes("summar")) return "summarisation";
  if (t.includes("code")) return "code_generation";
  if (t.includes("rag") || t.includes("qa") || t.includes("q&a"))
    return "rag_qa";
  if (t.includes("agent") || t.includes("multi")) return "agentic_multistep";
  return "chat";
}

function parseCsvLine(row: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < row.length; i++) {
    const ch = row[i];
    if (ch === '"') {
      if (inQuotes && row[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function findCol(headers: string[], candidates: string[]): number {
  return headers.findIndex((h) => candidates.some((c) => h.includes(c)));
}

function parseUsageCsv(text: string): WorkloadLine[] {
  const rawRows = text
    .split(/\r?\n/)
    .map((r) => r.trim())
    .filter(Boolean);

  if (rawRows.length < 2) {
    throw new Error("CSV must include a header row and at least one data row.");
  }

  const headers = parseCsvLine(rawRows[0]).map((h) => h.toLowerCase());

  const modelCol = findCol(headers, ["model", "snapshot"]);
  const reqCol = findCol(headers, ["num_model_requests", "requests", "count"]);
  const inCol = findCol(headers, [
    "n_context_tokens_total",
    "input_tokens",
    "prompt_tokens",
    "input",
  ]);
  const outCol = findCol(headers, [
    "n_generated_tokens_total",
    "output_tokens",
    "completion_tokens",
    "output",
  ]);
  const taskCol = findCol(headers, ["task_type", "task"]);

  if (modelCol === -1 || inCol === -1 || outCol === -1) {
    throw new Error(
      "Missing required columns. Expected model, input_tokens (or n_context_tokens_total), and output_tokens (or n_generated_tokens_total)."
    );
  }

  const grouped = new Map<
    string,
    {
      rawModel: string;
      requests: number;
      inputTokens: number;
      outputTokens: number;
      taskType: TaskType;
    }
  >();

  for (let i = 1; i < rawRows.length; i++) {
    const cols = parseCsvLine(rawRows[i]);
    const rawModel = cols[modelCol]?.trim();
    if (!rawModel) continue;

    const req = reqCol !== -1 ? Math.max(1, Number(cols[reqCol]) || 0) : 1000;
    const inTok = Math.max(0, Number(cols[inCol]) || 0);
    const outTok = Math.max(0, Number(cols[outCol]) || 0);
    const taskType = normalizeTaskType(
      taskCol !== -1 ? cols[taskCol] ?? "" : ""
    );

    const existing = grouped.get(rawModel);
    if (existing) {
      existing.requests += req;
      existing.inputTokens += inTok;
      existing.outputTokens += outTok;
    } else {
      grouped.set(rawModel, {
        rawModel,
        requests: req,
        inputTokens: inTok,
        outputTokens: outTok,
        taskType,
      });
    }
  }

  if (grouped.size === 0) {
    throw new Error("No valid usage rows found in the CSV.");
  }

  return Array.from(grouped.values()).map((entry, idx): WorkloadLine => {
    const { provider, modelId } = matchModel(entry.rawModel);
    const avgInputTokens = Math.max(
      1,
      Math.round(entry.inputTokens / Math.max(1, entry.requests))
    );
    const avgOutputTokens = Math.max(
      1,
      Math.round(entry.outputTokens / Math.max(1, entry.requests))
    );

    return {
      id: `csv-${idx}-${Date.now()}`,
      label: `Imported: ${entry.rawModel}`,
      provider,
      modelId,
      requestsPerMonth: Math.round(entry.requests),
      avgInputTokens,
      avgOutputTokens,
      taskType: entry.taskType,
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.3,
      batchEligibleShare: 0.2,
    };
  });
}

export function CsvUsageImport({ onImport }: CsvUsageImportProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });
  const [showSample, setShowSample] = useState(false);

  const processFile = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      setStatus({ type: "error", message: "CSV file must be under 2 MB." });
      return;
    }

    try {
      const text = await file.text();
      const lines = parseUsageCsv(text);
      onImport(lines);
      setStatus({
        type: "success",
        message: `Imported ${lines.length} workload line(s) from ${file.name}. Review quality, prefix %, and batch % before calculating.`,
      });
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err instanceof Error ? err.message : "Could not parse usage CSV.",
      });
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handleDrop = async (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tokentrim-sample-usage.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-600">
          Parsed 100% locally in your browser (zero server upload, max 2 MB).
          Supports OpenAI, Anthropic, or custom billing exports.
        </p>

        <button
          type="button"
          onClick={handleDownloadSample}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download Sample CSV
        </button>
      </div>

      {/* Dropzone / File Picker */}
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition hover:border-emerald-500"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </div>
        <span className="mt-3 text-sm font-medium text-slate-900">
          Drop your usage CSV here, or{" "}
          <span className="text-emerald-700 underline underline-offset-2">
            browse files
          </span>
        </span>
        <span className="mt-1.5 text-xs text-slate-500">
          Expected columns:{" "}
          <code className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-900">
            model, requests, input_tokens, output_tokens, task_type
          </code>
        </span>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFile}
          className="sr-only"
          aria-label="Upload OpenAI or Anthropic usage CSV"
        />
      </label>

      {/* Expandable Sample Preview */}
      <div className="mt-3 text-xs">
        <button
          type="button"
          onClick={() => setShowSample((prev) => !prev)}
          className="font-semibold text-emerald-700 hover:underline"
        >
          {showSample ? "Hide sample" : "View sample file →"}
        </button>

        {showSample && (
          <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-700">
            {SAMPLE_CSV}
          </pre>
        )}
      </div>

      {status.type === "success" && (
        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {status.message}
        </p>
      )}

      {status.type === "error" && (
        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {status.message}
        </p>
      )}

      {/* Clean Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs text-slate-500">
        <span>
          Imported rows populate the Workload Lines form below for review.
        </span>
        <a
          href="#workload-heading"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-transparent px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
        >
          Enter Manually
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}