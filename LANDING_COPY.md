#### 4. `LANDING_COPY.md`

```markdown
# Landing Copy

## Hero
- **Headline (6 words):** Stop overpaying for frontier LLM tokens.
- **Subheadline (18 words):** Audit your monthly API spend across 6 providers using deterministic model downgrades, caching, batching, and routing.
- **Primary CTA:** Calculate Savings

## Social Proof *(Mocked — labeled as mocked per assignment rules)*
> **[Mocked]** "TokenTrim showed we were burning $4,200/month sending simple ticket tagging to a flagship model. Switching cut our bill by 74% in one afternoon." — *VP of Engineering, Series A SaaS*

## FAQ
1. **Is my data stored?**
   No workload data is stored on our servers unless you explicitly click "Email & Create Shareable Link" after viewing your results. Your form inputs stay in your browser's `localStorage`, and uploaded usage CSVs are parsed 100% locally in your browser with zero server upload.
2. **How accurate is this?**
   Calculations use deterministic math against official published per-token rates from all six providers (linked in `PRICING_SOURCES.md`). Your actual savings depend on your exact token distribution and cache-hit rate.
3. **Do I need an account or API key to use TokenTrim?**
   No. You can run unlimited audits without logging in or connecting your production API keys.
4. **Which models and providers are supported?**
   We support flagship, mid-tier, and smallest models across OpenAI, Anthropic, Google (Gemini), Mistral, DeepSeek, and Groq (hosted open-weight Llama/GPT-OSS).
5. **How does Meterline save an extra 20%?**
   Meterline pools committed-use API capacity across customers and routes each request to the cheapest qualifying model, passing a flat 20% discount below list price.
```

---

### Part C: Remaining Docs Checklist (Complete Across Days 5–6)

Write these directly from your own numbers, screenshots, and real conversations:
1. **`CUSTOMER_CONVERSATIONS.md`** *(3 real 10–15 min chats, 150–300 words each, 3+ direct quotes each, most surprising takeaway, and 1 real product change you made)*.
2. **`GTM.md`** *(300–700 words: exact job title + stage, trigger moment, specific communities, 0-budget 30-day plan for 100 users, 1 Meterline-only channel, week-1 target numbers)*.
3. **`UNIT_ECONOMICS.md`** *(300–700 words: Meterline ACV & margin, CAC per GTM channel, `report -> call -> customer` conversion math, and what must be true for $1M ARR in 18 months)*.
4. **`METRICS.md`** *(200–500 words: North Star metric—e.g. *Qualified High-Savings Reports Saved per Week*—3 input metrics, first instrumentation, and pivot threshold)*.
5. **`RETRO.md`** *(5 questions, 150–400 words each, including honest AI-tool disclosure)*.
6. **`README.md`** *(2–3 sentences, 3+ screenshots, demo video link, live Vercel URL, Quick Start + env vars, and 5 trade-offs under `Decisions`)*.
7. **`BUILD_LOG.md`** *(1 entry per day for all 6 days, matching your `git log` dates)*.

If you'd like, once you deploy to Vercel or finish your 3 customer conversations, share your rough notes or Lighthouse scores and I can help you review `GTM.md`, `UNIT_ECONOMICS.md`, or `METRICS.md` against the word counts and rubric!