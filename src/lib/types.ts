export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelTier = "flagship" | "mid" | "smallest";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic_multistep";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export interface ModelSpec {
  id: string;
  provider: ProviderId;
  name: string;
  tier: ModelTier;
  inputPer1M: number;
  outputPer1M: number;
  cachedInputPer1M: number | null;
  cacheWritePer1M: number | null;
  supportsBatch: boolean;
  batchDiscount: number;
  taskScores: Record<TaskType, 1 | 2 | 3>;
}

export interface WorkloadLine {
  id: string;
  label: string;
  provider: ProviderId;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchEligibleShare: number;
}

export interface ModelAlternative {
  model: ModelSpec;
  monthlyCost: number;
  qualityTierLabel: string;
  tradeOff: string;
}

export interface LineCostResult {
  lineId: string;
  label: string;
  currentModel: ModelSpec;
  recommendedModel: ModelSpec;
  baselineMonthlyCost: number;
  optimizedListMonthlyCost: number;
  meterlineMonthlyCost: number;
  levers: {
    downgradeSavings: number;
    cachingSavings: number;
    batchSavings: number;
    routingSavings: number;
    meterlineSavings: number;
  };
  totalListSavings: number;
  totalWithMeterlineSavings: number;
  reason: string;
  topThreeAlternatives: ModelAlternative[];
}

export interface WorkloadReport {
  lines: LineCostResult[];
  totals: {
    currentMonthlySpend: number;
    optimizedListMonthlySpend: number;
    meterlineMonthlySpend: number;
    monthlyListSavings: number;
    annualListSavings: number;
    monthlyWithMeterlineSavings: number;
    annualWithMeterlineSavings: number;
  };
  ctaMode: "meterline_high_savings" | "standard" | "already_efficient";
}