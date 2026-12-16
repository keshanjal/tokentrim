import { z } from "zod";
import { MODELS } from "@/data/models";

export const MAX_INTAKE_CHARS = 1500;

const validModelIds = new Set(MODELS.map((m) => m.id));

export const IntakeRequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, "Please enter at least 10 characters describing your workload.")
    .max(
      MAX_INTAKE_CHARS,
      `Description must be ${MAX_INTAKE_CHARS} characters or fewer.`
    ),
});

export const ExtractedLineSchema = z.object({
  label: z.string().min(1).max(80),
  provider: z.enum([
    "openai",
    "anthropic",
    "google",
    "mistral",
    "deepseek",
    "groq",
  ]),
  modelId: z.string().refine((id) => validModelIds.has(id), {
    message: "Unknown modelId",
  }),
  requestsPerMonth: z.number().min(0).max(10_000_000_000),
  avgInputTokens: z.number().min(1).max(2_000_000),
  avgOutputTokens: z.number().min(1).max(500_000),
  taskType: z.enum([
    "chat",
    "classification_extraction",
    "summarisation",
    "code_generation",
    "rag_qa",
    "agentic_multistep",
  ]),
  qualityRequirement: z.enum([
    "must_stay_frontier",
    "good_enough",
    "cheapest_that_works",
  ]),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchEligibleShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string()).default([]),
});

export const IntakeLLMResponseSchema = z.object({
  lines: z.array(ExtractedLineSchema).min(1).max(10),
});

export type IntakeLLMResponse = z.infer<typeof IntakeLLMResponseSchema>;

export function parseAndValidateIntake(rawText: string): {
  ok: true;
  data: IntakeLLMResponse;
} | {
  ok: false;
  error: string;
} {
  try {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed: unknown = JSON.parse(cleaned);
    const result = IntakeLLMResponseSchema.safeParse(parsed);
    if (!result.success) {
      return {
        ok: false,
        error: result.error.issues.map((i) => i.message).join("; "),
      };
    }
    return { ok: true, data: result.data };
  } catch {
    return { ok: false, error: "LLM returned invalid JSON." };
  }
}