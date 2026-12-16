"use client";

import { useState } from "react";
import { Sparkles, AlertTriangle } from "lucide-react";
import { MAX_INTAKE_CHARS } from "@/lib/intake-schema";
import { WorkloadLine } from "@/lib/types";

const SAMPLE_TEXT =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

interface ExtractedLinePayload extends Omit<WorkloadLine, "id"> {
  inferredFields: string[];
}

interface PlainEnglishIntakeProps {
  onExtracted: (
    lines: WorkloadLine[],
    inferredMap: Record<string, string[]>
  ) => void;
}

export function PlainEnglishIntake({ onExtracted }: PlainEnglishIntakeProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleParse = async () => {
    setLoading(true);
    setNotice(null);

    try {
      const res = await fetch("/api/parse-workload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: text }),
      });

      const data = (await res.json()) as {
        fallbackToManual?: boolean;
        error?: string;
        lines?: ExtractedLinePayload[];
      };

      if (!res.ok || data.fallbackToManual || !data.lines) {
        setNotice(
          data.error ??
            "Could not parse automatically. Please edit the manual form below."
        );
        return;
      }

      const inferredMap: Record<string, string[]> = {};
      const mappedLines: WorkloadLine[] = data.lines.map((item, idx) => {
        const id = `ai-${Date.now()}-${idx}`;
        inferredMap[id] = item.inferredFields ?? [];
        return {
          id,
          label: item.label,
          provider: item.provider,
          modelId: item.modelId,
          requestsPerMonth: item.requestsPerMonth,
          avgInputTokens: item.avgInputTokens,
          avgOutputTokens: item.avgOutputTokens,
          taskType: item.taskType,
          qualityRequirement: item.qualityRequirement,
          repeatedPrefixShare: item.repeatedPrefixShare,
          batchEligibleShare: item.batchEligibleShare,
        };
      });

      onExtracted(mappedLines, inferredMap);
      setNotice(
        "Fields populated below—review any 'Inferred' badges and edit before clicking Calculate Savings."
      );
    } catch {
      setNotice("Network error. Please fill out the manual form below.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      aria-labelledby="intake-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="intake-heading"
          className="flex items-center gap-2 text-base font-semibold text-slate-900"
        >
          <Sparkles className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          Describe Your Workload in Plain English (Optional)
        </h2>
        <button
          type="button"
          onClick={() => setText(SAMPLE_TEXT)}
          className="text-xs font-medium text-emerald-700 hover:underline"
        >
          Try example
        </button>
      </div>

      <p className="mt-1 text-xs text-slate-600">
        AI extracts structured fields for you to review—cost calculations remain
        100% deterministic.
      </p>

      <label htmlFor="plain-english-input" className="sr-only">
        Describe your LLM workload
      </label>
      <textarea
        id="plain-english-input"
        rows={3}
        maxLength={MAX_INTAKE_CHARS}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={SAMPLE_TEXT}
        className="mt-3 w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
      />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-500">
          {text.length}/{MAX_INTAKE_CHARS} characters
        </span>
        <div className="flex items-center gap-3">
          <a
            href="#workload-heading"
            className="text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            Skip AI — fill manually
          </a>
          <button
            type="button"
            disabled={loading || text.trim().length < 10}
            onClick={handleParse}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? "Extracting..." : "Extract Fields"}
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
    </section>
  );
}