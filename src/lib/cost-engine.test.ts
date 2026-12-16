// Exact baseline cost calculation ((in/1e6 * inRate) + (out/1e6 * outRate)).

// Model downgrade respects must stay frontier vs cheapest that works.

// Anti-double-counting proof: Verify that baseline - finalOptimized === downgradeSavings + cachingSavings + batchSavings + routingSavings (exact sum, zero overlap).

// Prompt caching skipped when provider/model doesn't support caching or repeatedPrefixShare === 0.

// Meterline 20% discount applied strictly after all list-price levers.

// Step 5: Book Your 3 Real Customer Conversations Today