import { describe, expect, it } from "vitest";
import {
  IntakeRequestSchema,
  MAX_INTAKE_CHARS,
  parseAndValidateIntake,
} from "@/lib/intake-schema";

describe("Plain-English Intake Validation", () => {
  it("accepts valid LLM JSON and preserves inferredFields", () => {
    const raw = JSON.stringify({
      lines: [
        {
          label: "Support Bot",
          provider: "openai",
          modelId: "gpt-6.2-astra",
          requestsPerMonth: 40000,
          avgInputTokens: 1500,
          avgOutputTokens: 400,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.6,
          batchEligibleShare: 0,
          inferredFields: ["avgInputTokens", "avgOutputTokens"],
        },
      ],
    });

    const result = parseAndValidateIntake(raw);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.lines[0].inferredFields).toContain("avgInputTokens");
    }
  });

  it("rejects malformed JSON or unknown modelId so fallback triggers", () => {
    const badJson = parseAndValidateIntake("{not valid json");
    expect(badJson.ok).toBe(false);

    const unknownModel = parseAndValidateIntake(
      JSON.stringify({
        lines: [
          {
            label: "Bad Model",
            provider: "openai",
            modelId: "non-existent-model",
            requestsPerMonth: 1000,
            avgInputTokens: 500,
            avgOutputTokens: 100,
            taskType: "chat",
            qualityRequirement: "good_enough",
            repeatedPrefixShare: 0,
            batchEligibleShare: 0,
          },
        ],
      })
    );
    expect(unknownModel.ok).toBe(false);
  });

  it("rejects intake descriptions exceeding MAX_INTAKE_CHARS", () => {
    const tooLong = "a".repeat(MAX_INTAKE_CHARS + 1);
    const res = IntakeRequestSchema.safeParse({ description: tooLong });
    expect(res.success).toBe(false);
  });
});