// Model Downgrade: Find the cheapest model meeting the user's qualityRequirement for that taskType (using MODEL_TIERS.md).

// Prompt Caching: Calculate cache savings on the recommended target model (not the discarded model) using repeatedPrefixShare.

// Batch Pricing: Apply the target model's batch discount (e.g., 50%) to batchEligibleShare on the post-downgrade, post-cache cost.

// Smart Routing: If the target model is not already the smallest tier, assume a documented split (e.g., 30% of chat or RAG/Q&A requests are simple turns routable to the smallest tier) applied to the remaining synchronous, non-batch share.

// Meterline Committed Capacity: Apply a flat 20% discount on top of the final optimized list-price spend.

import { MODELS, getModelById } from "../data/models";
import {
  LineCostResult,
  ModelAlternative,
  ModelSpec,
  QualityRequirement,
  WorkloadLine,
  WorkloadReport,
} from "./types";

const METERLINE_DISCOUNT = 0.2;
const CACHE_HIT_RATE = 0.9;
const ROUTING_SIMPLE_SPLIT = 0.3;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function minScoreForQuality(req: QualityRequirement): 1 | 2 | 3 {
  if (req === "must_stay_frontier") return 3;
  if (req === "good_enough") return 2;
  return 1;
}

function qualityTierLabel(score: 1 | 2 | 3): string {
  if (score === 3) return "Tier 3 (Frontier)";
  if (score === 2) return "Tier 2 (Strong)";
  return "Tier 1 (Basic)";
}

export function calcRawMonthlyCost(
  model: ModelSpec,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const reqs = Math.max(0, requestsPerMonth);
  const inTok = Math.max(0, avgInputTokens);
  const outTok = Math.max(0, avgOutputTokens);
  const inputM = (reqs * inTok) / 1_000_000;
  const outputM = (reqs * outTok) / 1_000_000;
  return inputM * model.inputPer1M + outputM * model.outputPer1M;
}

export function analyzeWorkloadLine(line: WorkloadLine): LineCostResult {
  const currentModel = getModelById(line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown modelId: ${line.modelId}`);
  }

  const repeatedPrefixShare = clamp01(line.repeatedPrefixShare);
  const batchEligibleShare = clamp01(line.batchEligibleShare);
  const inputM =
    (Math.max(0, line.requestsPerMonth) * Math.max(0, line.avgInputTokens)) /
    1_000_000;
  const minScore = minScoreForQuality(line.qualityRequirement);

  // 1. Baseline monthly cost
  const baselineMonthlyCost = calcRawMonthlyCost(
    currentModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  // 2. Lever 1: Model Downgrade
  const qualifying = MODELS.filter(
    (m) => m.taskScores[line.taskType] >= minScore
  )
    .map((m) => ({
      model: m,
      cost: calcRawMonthlyCost(
        m,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      ),
    }))
    .sort((a, b) => a.cost - b.cost);

  const cheapestQualifying = qualifying[0];
  const recommendedModel =
    cheapestQualifying && cheapestQualifying.cost < baselineMonthlyCost
      ? cheapestQualifying.model
      : currentModel;

  const afterDowngradeCost =
    recommendedModel.id === currentModel.id
      ? baselineMonthlyCost
      : cheapestQualifying.cost;
  const downgradeSavings = Math.max(0, baselineMonthlyCost - afterDowngradeCost);

  // 3. Lever 2: Prompt Caching (computed on recommendedModel only)
  let cachingSavings = 0;
  if (recommendedModel.cachedInputPer1M !== null && repeatedPrefixShare > 0) {
    const prefixM = inputM * repeatedPrefixShare;
    const normalCost = prefixM * recommendedModel.inputPer1M;
    const writeRate =
      recommendedModel.cacheWritePer1M ?? recommendedModel.inputPer1M;
    const cachedCost =
      prefixM *
      (CACHE_HIT_RATE * recommendedModel.cachedInputPer1M +
        (1 - CACHE_HIT_RATE) * writeRate);
    cachingSavings = Math.max(0, normalCost - cachedCost);
  }
  const afterCachingCost = afterDowngradeCost - cachingSavings;

  // 4. Lever 3: Batch Pricing (on batchEligibleShare of post-cache cost)
  const batchSavings =
    recommendedModel.supportsBatch && batchEligibleShare > 0
      ? afterCachingCost * batchEligibleShare * recommendedModel.batchDiscount
      : 0;
  const afterBatchCost = afterCachingCost - batchSavings;

  // 5. Lever 4: Smart Routing (on remaining synchronous traffic only)
  let routingSavings = 0;
  const isRoutableTask =
    line.taskType === "chat" ||
    line.taskType === "rag_qa" ||
    line.taskType === "classification_extraction";

  if (
    isRoutableTask &&
    recommendedModel.tier !== "smallest" &&
    afterDowngradeCost > 0
  ) {
    const smallestCandidates = MODELS.filter(
      (m) => m.tier === "smallest"
    ).sort(
      (a, b) =>
        calcRawMonthlyCost(
          a,
          line.requestsPerMonth,
          line.avgInputTokens,
          line.avgOutputTokens
        ) -
        calcRawMonthlyCost(
          b,
          line.requestsPerMonth,
          line.avgInputTokens,
          line.avgOutputTokens
        )
    );
    const cheapestSmall = smallestCandidates[0];
    if (cheapestSmall) {
      const smallCost = calcRawMonthlyCost(
        cheapestSmall,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      );
      if (smallCost < afterDowngradeCost) {
        const syncShare = 1 - batchEligibleShare;
        const syncBucketCost = afterCachingCost * syncShare;
        const costRatio = smallCost / afterDowngradeCost;
        routingSavings =
          syncBucketCost * ROUTING_SIMPLE_SPLIT * (1 - costRatio);
      }
    }
  }

  const optimizedListMonthlyCost = Math.max(0, afterBatchCost - routingSavings);

  // 6. Lever 5: Meterline Committed Capacity (20% off optimized list price)
  const meterlineSavings = optimizedListMonthlyCost * METERLINE_DISCOUNT;
  const meterlineMonthlyCost = optimizedListMonthlyCost - meterlineSavings;

  const totalListSavings = baselineMonthlyCost - optimizedListMonthlyCost;
  const totalWithMeterlineSavings = baselineMonthlyCost - meterlineMonthlyCost;

  const topThreeAlternatives: ModelAlternative[] = qualifying
    .slice(0, 3)
    .map(({ model, cost }) => ({
      model,
      monthlyCost: cost,
      qualityTierLabel: qualityTierLabel(model.taskScores[line.taskType]),
      tradeOff:
        model.id === currentModel.id
          ? "Your current model."
          : `${
              model.tier === "smallest"
                ? "Lowest cost"
                : model.tier === "mid"
                  ? "Balanced speed/quality"
                  : "Frontier capability"
            } (${model.provider}).`,
    }));

  const reason =
    recommendedModel.id === currentModel.id
      ? `Staying on ${currentModel.name} meets your quality bar; savings come from pricing levers.`
      : `Switching from ${currentModel.name} to ${recommendedModel.name} preserves your ${line.qualityRequirement.replaceAll("_", " ")} requirement at lower per-token rates.`;

  return {
    lineId: line.id,
    label: line.label,
    currentModel,
    recommendedModel,
    baselineMonthlyCost,
    optimizedListMonthlyCost,
    meterlineMonthlyCost,
    levers: {
      downgradeSavings,
      cachingSavings,
      batchSavings,
      routingSavings,
      meterlineSavings,
    },
    totalListSavings,
    totalWithMeterlineSavings,
    reason,
    topThreeAlternatives,
  };
}

export function analyzeWorkload(lines: WorkloadLine[]): WorkloadReport {
  const results = lines.map(analyzeWorkloadLine);

  const currentMonthlySpend = results.reduce(
    (sum, r) => sum + r.baselineMonthlyCost,
    0
  );
  const optimizedListMonthlySpend = results.reduce(
    (sum, r) => sum + r.optimizedListMonthlyCost,
    0
  );
  const meterlineMonthlySpend = results.reduce(
    (sum, r) => sum + r.meterlineMonthlyCost,
    0
  );

  const monthlyListSavings = currentMonthlySpend - optimizedListMonthlySpend;
  const monthlyWithMeterlineSavings =
    currentMonthlySpend - meterlineMonthlySpend;

  const ctaMode =
    monthlyWithMeterlineSavings > 1000
      ? "meterline_high_savings"
      : monthlyListSavings < 50
        ? "already_efficient"
        : "standard";

  return {
    lines: results,
    totals: {
      currentMonthlySpend,
      optimizedListMonthlySpend,
      meterlineMonthlySpend,
      monthlyListSavings,
      annualListSavings: monthlyListSavings * 12,
      monthlyWithMeterlineSavings,
      annualWithMeterlineSavings: monthlyWithMeterlineSavings * 12,
    },
    ctaMode,
  };
}