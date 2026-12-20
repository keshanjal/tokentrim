# Customer Conversations

Real user discovery feedback gathered to validate TokenTrim's workflow, assumptions, and output clarity.

## Inbound Feedback (LinkedIn Comment) — Ryan Morrison (Poldertech | OpenPlanet AI, `2026-12-19`)
- **Channel:** Public comment on TokenTrim LinkedIn launch post.
- **Direct Quote:**
  - `"I'd trust a savings number a lot more knowing no model touched the maths. Provider switching for the same model could be another lever, DeepInfra came out lowest or tied lowest on all 11 models in our OpenPlanet price research."`
- **Surprising Takeaway:** Determinism itself is a **trust feature**, not just an engineering constraint—users care deeply that an LLM didn't touch the numbers. Additionally, **same-model provider switching** (moving open-weight models across competing hosts like DeepInfra) is a distinct lever separate from model downgrades.
- **Action Taken:** Shipped the deterministic trust line and open-weight hosting tip directly in `src/components/ResultsView.tsx`.

---

## Conversation 1 — [Software Engineer (TCS)] (`2026-12-19`, async feedback)
- **Context:** Manually estimates LLM API spend by tracking request counts, input/output tokens, and published model pricing without a centralized dashboard.
- **Direct Quotes:**
  - `"However, I don't have a centralized system to track overall spending in real time. A dashboard that provides detailed usage reports, cost comparisons, and spending forecasts would be very helpful."`
  - `"I would appreciate clearer instructions, better error messages, and examples of how to format CSV files correctly. For plain-English intake, it would be helpful if the system could understand complex requirements, ask relevant follow-up questions, and automatically validate the entered information."`
  - `"I would trust the savings breakdown more if it provided transparent calculations, clearly explained assumptions, and showed a comparison between current and optimized API costs."`
- **Surprising Takeaway:** Even users who already track token counts manually still hit onboarding friction—wanting explicit CSV formatting examples and clearly explained assumptions before trusting or sharing a report internally.
- **Action Taken:** - Shipped two direct fixes from this feedback: (1) added an inline CSV column hint (`model, requests, input_tokens, output_tokens, task_type`) right inside `src/components/CsvUsageImport.tsx` alongside the Sample CSV download, and (2) added an expandable *"How these savings are calculated (order & assumptions)"* panel in `src/components/ResultsView.tsx` explicitly documenting the sequential lever order, 90% cache hit rate, 30% synchronous smart-routing split, and 20% Meterline discount.

## Conversation 2 — [Project Manager(Consultbae)] (`2026-12-19`, async feedback)
- **Context:** Tracks multi-provider LLM API spend across separate provider dashboards and manual spreadsheets.
- **Direct Quotes:**
  - `"I would generally track API spending through individual provider dashboards and spreadsheets. Comparing different models and estimating monthly costs manually can be time-consuming."`
  - `"However, the plain-English input could benefit from a few examples, and the CSV importer should clearly explain the expected format. It would also help to explain how inferred fields are calculated."`
  - `"I would trust the savings breakdown more if it showed the original and optimized costs side by side, along with the pricing source, calculation assumptions, and possible quality trade-offs when switching models."`
- **Surprising Takeaway:** Two independent respondents asked for the exact same trust signals—explicit CSV format guidance, visible pricing sources, and clear calculation assumptions—showing that **transparency and examples** matter more for adoption than adding extra features.
- **Action Taken:** Added a mobile-friendly contextual callout banner in `src/components/WorkloadForm.tsx` (shown automatically whenever AI infers fields) explaining that `"Inferred"` values were estimated from the plain-English description and should be reviewed before clicking **Calculate Savings**—reinforcing the inline CSV column hint and collapsible calculation assumptions (`PRICING_SOURCES.md`) already shipped.

---

## Conversation 3 — [Senior iOS Developer (`2026-12-20`, async feedback)
- **Context:** Tracks LLM API spend reactively through provider dashboards and occasional spreadsheets when bills spike.
- **Direct Quotes:**
  - `"Mostly through provider dashboards and occasionally a spreadsheet. I usually check when the bill starts looking a little too high 😂"`
  - `"With plain-English input, I'd like to know how much detail is enough. For CSV import, a downloadable sample with the expected columns would make things easier."`
  - `"I'd trust it more if I could see the actual calculations, pricing sources and assumptions behind the savings. I'd also want to know whether switching models would impact output quality. I'd happily share the report if I could hide sensitive usage and cost details."`
- **Surprising Takeaway:** Directly validated TokenTrim's GTM trigger moment—developers rarely audit API spend proactively until a bill shock hits. Also surfaced a privacy nuance beyond PII: some users want to share **percentage savings** without exposing exact dollar spend or raw token volumes externally.
- **Action Taken:** Shipped a styled 1-line detail **Tip** + 3 clickable **Quick Examples** pills in `src/components/PlainEnglishIntake.tsx` and an inline **View sample file →** CSV preview in `src/components/CsvUsageImport.tsx` (alongside the Sample CSV download, 2×2 calculation assumptions accordion citing `PRICING_SOURCES.md`, Top-3 quality-tier trade-offs, and server-side PII stripping on `/r/[slug]`); queued a **percentage-only redacted share mode** on the roadmap.

---

## Product Change Shipped From Feedback
- **From Ryan Morrison (LinkedIn):** Added *"100% deterministic math — no LLM touched these calculations."* below the Results heading and a **Same-model hosting tip** callout on open-weight lines (`groq`, `deepseek`, `mistral`) in `src/components/ResultsView.tsx`.
- **From Conversation 1:** Added an inline CSV column format hint in `src/components/CsvUsageImport.tsx` and a collapsible calculation order & assumptions breakdown (90% cache hit rate, 30% sync routing split, 20% Meterline discount) in `src/components/ResultsView.tsx`.
- **From Conversation 2:** Added a contextual `"Inferred"` fields explanation banner in `src/components/WorkloadForm.tsx` (visible on both desktop and mobile whenever AI estimates unstated values).
- **Percentage-only redacted share mode (Conversation 3):** Allow users to toggle off raw dollar/token volumes on `/r/[slug]` while keeping % savings visible for external sharing.

---

## Deferred to Roadmap (From User Feedback)
- **Same-model multi-host pricing as a 6th lever (Ryan Morrison):** Requires maintaining verified multi-host price tables (e.g., DeepInfra, Together, Fireworks) per open-weight model; surfaced as a hosting tip for now rather than inventing unverified rates.
- **Real-time spend tracking dashboard & forecasts (Conversation 1):** Out of scope for a free, no-login audit tool because live tracking requires storing user billing API keys or provider webhooks.
- **Multi-turn AI follow-up questions during intake (Conversation 1):** Kept intake single-shot with editable `"Inferred"` badges to stay within the `30s` serverless budget and hard `$5/day` LLM spend cap.
- **Percentage-only redacted share mode (Conversation 3):** Allow users to hide raw dollar spend and token volumes on `/r/[slug]` while keeping percentage savings visible for external sharing; deferred past Round 1 to keep the public report schema simple and focused on the core audit.
