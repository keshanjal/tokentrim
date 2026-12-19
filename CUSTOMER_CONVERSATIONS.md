# Customer Conversations

Real user discovery feedback gathered to validate TokenTrim's workflow, assumptions, and output clarity.

## Inbound Feedback (LinkedIn Comment) — Ryan Morrison (Poldertech | OpenPlanet AI, `2026-12-19`)
- **Channel:** Public comment on TokenTrim LinkedIn launch post.
- **Direct Quote:**
  - `"I'd trust a savings number a lot more knowing no model touched the maths. Provider switching for the same model could be another lever, DeepInfra came out lowest or tied lowest on all 11 models in our OpenPlanet price research."`
- **Surprising Takeaway:** Determinism itself is a **trust feature**, not just an engineering constraint—users care deeply that an LLM didn't touch the numbers. Additionally, **same-model provider switching** (moving open-weight models across competing hosts like DeepInfra) is a distinct lever separate from model downgrades.
- **Action Taken:** Shipped the deterministic trust line and open-weight hosting tip directly in `src/components/ResultsView.tsx`.

---

## Conversation 1 — [Anil / Software Engineer (TCS)] (`2026-12-19`, async feedback)
- **Context:** Manually estimates LLM API spend by tracking request counts, input/output tokens, and published model pricing without a centralized dashboard.
- **Direct Quotes:**
  - `"However, I don't have a centralized system to track overall spending in real time. A dashboard that provides detailed usage reports, cost comparisons, and spending forecasts would be very helpful."`
  - `"I would appreciate clearer instructions, better error messages, and examples of how to format CSV files correctly. For plain-English intake, it would be helpful if the system could understand complex requirements, ask relevant follow-up questions, and automatically validate the entered information."`
  - `"I would trust the savings breakdown more if it provided transparent calculations, clearly explained assumptions, and showed a comparison between current and optimized API costs."`
- **Surprising Takeaway:** Even users who already track token counts manually still hit onboarding friction—wanting explicit CSV formatting examples and clearly explained assumptions before trusting or sharing a report internally.
- **Action Taken:** - Shipped two direct fixes from this feedback: (1) added an inline CSV column hint (`model, requests, input_tokens, output_tokens, task_type`) right inside `src/components/CsvUsageImport.tsx` alongside the Sample CSV download, and (2) added an expandable *"How these savings are calculated (order & assumptions)"* panel in `src/components/ResultsView.tsx` explicitly documenting the sequential lever order, 90% cache hit rate, 30% synchronous smart-routing split, and 20% Meterline discount.

## Conversation 2 — [First Name / Role, Company Type] (`YYYY-MM-DD`, ~[X] min)
- **Context:** [How they use LLM APIs and approx monthly spend range]
- **Direct Quotes:**
  - `"[Verbatim quote 1]"`
  - `"[Verbatim quote 2]"`
  - `"[Verbatim quote 3]"`
- **Surprising Takeaway:** [What surprised you vs. your assumptions]
- **Action Taken:** [Specific product/copy tweak or backlog note]

## Conversation 3 — [First Name / Role, Company Type] (`YYYY-MM-DD`, ~[X] min)
- **Context:** [How they use LLM APIs and approx monthly spend range]
- **Direct Quotes:**
  - `"[Verbatim quote 1]"`
  - `"[Verbatim quote 2]"`
  - `"[Verbatim quote 3]"`
- **Surprising Takeaway:** [What surprised you vs. your assumptions]
- **Action Taken:** [Specific product/copy tweak or backlog note]

---

## Product Change Shipped From Feedback
- **From Ryan Morrison (LinkedIn):** Added *"100% deterministic math — no LLM touched these calculations."* below the Results heading and a **Same-model hosting tip** callout on open-weight lines (`groq`, `deepseek`, `mistral`) in `src/components/ResultsView.tsx`.
- **From Conversation 1:** Added an inline CSV column format hint in `src/components/CsvUsageImport.tsx` and a collapsible calculation order & assumptions breakdown (90% cache hit rate, 30% sync routing split, 20% Meterline discount) in `src/components/ResultsView.tsx`.

---

## Deferred to Roadmap (From User Feedback)
- **Real-time spend tracking dashboard & forecasts (Conversation 1):** Out of scope for a free, no-login audit tool because live tracking requires storing user billing API keys or provider webhooks.
- **Multi-turn AI follow-up questions during intake (Conversation 1):** Kept intake single-shot with editable `"Inferred"` badges to stay within the `30s` serverless budget and hard `$5/day` LLM spend cap.
- **Same-model multi-host pricing as a 6th lever (Ryan Morrison):** Requires maintaining verified multi-host price tables (e.g., DeepInfra, Together, Fireworks) per open-weight model; surfaced as a hosting tip for now rather than inventing unverified rates.