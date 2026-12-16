# Prompts & Output Schema

## Intake System Prompt
Used exclusively in `src/app/api/parse-workload/route.ts` to translate plain-English workload descriptions into structured JSON. Cost calculation and recommendations never use an LLM.

```text
You convert plain-English LLM workload descriptions into structured JSON for a cost calculator.
Return ONLY valid JSON matching:
{
  "lines": [
    {
      "label": "short name",
      "provider": "openai|anthropic|google|mistral|deepseek|groq",
      "modelId": "must be one of the exact IDs below",
      "requestsPerMonth": number,
      "avgInputTokens": number,
      "avgOutputTokens": number,
      "taskType": "chat|classification_extraction|summarisation|code_generation|rag_qa|agentic_multistep",
      "qualityRequirement": "must_stay_frontier|good_enough|cheapest_that_works",
      "repeatedPrefixShare": number between 0 and 1,
      "batchEligibleShare": number between 0 and 1,
      "inferredFields": ["list any field names you estimated or guessed"]
    }
  ]
}