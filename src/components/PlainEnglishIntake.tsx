"use client";

import { useState } from "react";
import { AlertTriangle, ArrowDown } from "lucide-react";
import { MAX_INTAKE_CHARS } from "@/lib/intake-schema";
import { WorkloadLine } from "@/lib/types";

const SAMPLE_TEXT =
  "We run a support bot on GPT-6.2 Astra, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

const QUICK_EXAMPLES = [
  {
    label: "Support chatbot (OpenAI)",
    prompt:
      "We run a customer support chatbot using GPT-6.2 Astra, handling approximately 40,000 conversations per month, with an average of 1,500 input tokens and 300 output tokens per conversation.",
  },
  {
    label: "Content generation (Claude)",
    prompt:
      "We use Claude Sonnet 5.5 for content generation, handling approximately 10,000 requests per month, with an average of 2,000 input tokens and 800 output tokens per request.",
  },
  {
    label: "Code assistant (Gemini)",
    prompt:
      "We use Gemini 4 Hydrogen as a code assistant, handling approximately 15,000 requests per month, with an average of 3,000 input tokens and 1,000 output tokens per request.",
  },
];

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
    <div className="p-6 sm:p-7">
      <p className="text-xs text-slate-600">
        AI extracts structured fields for you to review—cost calculations remain
        100% deterministic.
      </p>

      {/* Inline Quick Examples */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500">Try an example:</span>
        {QUICK_EXAMPLES.map((ex) => (
          <button
            key={ex.label}
            type="button"
            onClick={() => {
              setText(ex.prompt);
              setNotice(null);
            }}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
          >
            {ex.label}
          </button>
        ))}
      </div>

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
        className="mt-3.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-900 focus:border-emerald-600 focus:outline-none"
      />

      {/* Quiet 1-line Tip + character count */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          <strong className="font-medium text-slate-700">Tip:</strong> Mention
          model, rough monthly requests, and task — anything skipped is
          estimated &amp; marked{" "}
          <strong className="font-medium text-slate-700">Inferred</strong>.
        </span>
        <span className="shrink-0 tabular-nums text-slate-400">
          {text.length} / {MAX_INTAKE_CHARS}
        </span>
      </div>

      {notice && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>{notice}</span>
        </div>
      )}

      {/* Clean Footer */}
      <div className="mt-5 flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
        <a
          href="#workload-heading"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-transparent px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
        >
          Enter Manually
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <button
          type="button"
          disabled={loading || text.trim().length < 10}
          onClick={handleParse}
          className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? "Extracting..." : "Extract Fields"}
        </button>
      </div>
    </div>
  );
}