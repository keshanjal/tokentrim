// Exact baseline cost calculation ((in/1e6 * inRate) + (out/1e6 * outRate)).

// Model downgrade respects must stay frontier vs cheapest that works.

// Anti-double-counting proof: Verify that baseline - finalOptimized === downgradeSavings + cachingSavings + batchSavings + routingSavings (exact sum, zero overlap).

// Prompt caching skipped when provider/model doesn't support caching or repeatedPrefixShare === 0.

// Meterline 20% discount applied strictly after all list-price levers.

// Step 5: Book Your 3 Real Customer Conversations Today

import { describe, expect, it } from "vitest";
import { analyzeWorkload, analyzeWorkloadLine } from "@/lib/cost-engine";
import { WorkloadLine } from "@/lib/types";

const baseLine: WorkloadLine = {
  id: "line-1",
  label: "Support Bot",
  provider: "openai",
  modelId: "gpt-6.2-astra",
  requestsPerMonth: 40_000,
  avgInputTokens: 2_000,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixShare: 0.5,
  batchEligibleShare: 0.2,
};

describe("Deterministic Cost Engine", () => {
  it("calculates exact baseline monthly cost", () => {
    const res = analyzeWorkloadLine(baseLine);
    expect(res.baselineMonthlyCost).toBeCloseTo(1440, 2);
  });

  it("proves levers are never double-counted (exact sum invariant)", () => {
    const res = analyzeWorkloadLine(baseLine);
    const leverSum =
      res.levers.downgradeSavings +
      res.levers.cachingSavings +
      res.levers.batchSavings +
      res.levers.routingSavings;

    expect(leverSum).toBeCloseTo(
      res.baselineMonthlyCost - res.optimizedListMonthlyCost,
      6
    );
    expect(leverSum + res.levers.meterlineSavings).toBeCloseTo(
      res.totalWithMeterlineSavings,
      6
    );
  });

  it("respects must_stay_frontier quality requirement", () => {
    const res = analyzeWorkloadLine({
      ...baseLine,
      taskType: "agentic_multistep",
      qualityRequirement: "must_stay_frontier",
    });
    expect(res.recommendedModel.tier).toBe("flagship");
  });

  it("skips prompt caching when repeatedPrefixShare is 0", () => {
    const res = analyzeWorkloadLine({
      ...baseLine,
      repeatedPrefixShare: 0,
    });
    expect(res.levers.cachingSavings).toBe(0);
  });

  it("skips smart routing when 100% of traffic is batch-eligible", () => {
    const res = analyzeWorkloadLine({
      ...baseLine,
      qualityRequirement: "must_stay_frontier",
      batchEligibleShare: 1.0,
    });
    expect(res.levers.routingSavings).toBe(0);
  });

  it("handles zero requests without NaN", () => {
    const res = analyzeWorkloadLine({
      ...baseLine,
      requestsPerMonth: 0,
    });
    expect(res.baselineMonthlyCost).toBe(0);
    expect(res.optimizedListMonthlyCost).toBe(0);
    expect(Number.isNaN(res.levers.routingSavings)).toBe(false);
  });

  it("sets ctaMode to meterline_high_savings when savings exceed $1,000/mo", () => {
    const report = analyzeWorkload([baseLine]);
    expect(report.ctaMode).toBe("meterline_high_savings");
  });
});