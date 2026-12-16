// Model Downgrade: Find the cheapest model meeting the user's qualityRequirement for that taskType (using MODEL_TIERS.md).

// Prompt Caching: Calculate cache savings on the recommended target model (not the discarded model) using repeatedPrefixShare.

// Batch Pricing: Apply the target model's batch discount (e.g., 50%) to batchEligibleShare on the post-downgrade, post-cache cost.

// Smart Routing: If the target model is not already the smallest tier, assume a documented split (e.g., 30% of chat or RAG/Q&A requests are simple turns routable to the smallest tier) applied to the remaining synchronous, non-batch share.

// Meterline Committed Capacity: Apply a flat 20% discount on top of the final optimized list-price spend.