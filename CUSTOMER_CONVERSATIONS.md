# Customer Conversations

Three real 10–15 minute discovery conversations conducted to validate TokenTrim's workflow, assumptions, and output clarity.

## Quick Interview Script (10–15 min)
1. *How are you currently tracking or estimating your LLM API spend?*
2. *Walk me through what happens when you paste your workload or look at the results screen—what's confusing or missing?*
3. *Do you trust the model downgrade / caching / batch numbers? What would make you trust them more?*
4. *Would you actually share the `/r/[slug]` link with a teammate or manager?*
5. *If you could change one thing right now, what would it be?*

---

## Conversation 1 — [First Name / Role, Company Type] (`YYYY-MM-DD`, ~[X] min)
- **Context:** [How they use LLM APIs and approx monthly spend range]
- **Direct Quotes:**
  - `"[Verbatim quote 1]"`
  - `"[Verbatim quote 2]"`
  - `"[Verbatim quote 3]"`
- **Surprising Takeaway:** [What surprised you vs. your assumptions]
- **Action Taken:** [Specific product/copy tweak or backlog note]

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

## Product Change Shipped From Feedback
- **Change:** [Describe the real commit/change you shipped based on these conversations]
- **Commit / File:** `[commit hash or file path]`

- Incorporated real LinkedIn feedback from **Ryan Morrison** (Poldertech | OpenPlanet AI):
  - Added an explicit trust line under the Results heading: *"100% deterministic math — no LLM touched these calculations."*
  - Added a **Same-model hosting tip** callout on lines where the current or recommended model is open-weight (`groq`, `deepseek`, `mistral`), encouraging users to compare alternate inference hosts (e.g., DeepInfra) serving the same weights for potential extra savings.