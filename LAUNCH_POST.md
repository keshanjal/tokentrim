# Launch Post — TokenTrim

## Short Blog Post

**Title:** I Built a Free LLM Cost Optimizer That Refuses to Let AI Do the Math

Most teams overspending on LLM APIs aren't making dramatic architecture mistakes—they're just running ticket classification on flagship models, paying full price for repeated system prompts, and leaving async batch discounts on the table.

The tricky part is estimating how much you'd *actually* save without stacking overlapping discounts or guessing token counts.

So I built **TokenTrim** (`https://tokentrim-eight.vercel.app`) — a free, no-login LLM API cost optimizer covering **18 models across 6 providers** (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq).

### What makes it different
- **AI only where it belongs:** Describe your workload in plain English and an LLM turns it into structured form fields marked `"Inferred"` so you can review and edit them first. If AI fails or you turn it off, the manual form works identically.
- **100% deterministic math (zero double-counting):** Every dollar calculation runs in pure TypeScript using verified official pricing. Levers compound sequentially—**Model Downgrade → Prompt Caching → Batch Pricing → Smart Routing → Meterline 20% Committed Capacity**—so the sum of lever savings always equals `baseline − finalCost`.
- **Honest thresholds:** Over `$1,000/mo`? We surface high-impact savings clearly. Under `$50/mo`? We tell you your stack is already lean instead of inventing fake savings.
- **Shareable, PII-free reports:** Every saved audit gets a `/r/[slug]` link with a dynamic Open Graph preview card—and email, company, role, and spend band are stripped server-side.
- **Zero-upload CSV import:** Drop an OpenAI or Anthropic usage CSV right into the browser to auto-fill your workload lines without sending billing files to a server.

Try it live (no signup required): **https://tokentrim-eight.vercel.app**  
Source code & docs: **https://github.com/keshanjal/tokentrim**

---

## X / Twitter Thread

**1/5**  
Most teams overpay for LLM APIs for 3 boring reasons:
- Ticket tagging on flagship models
- Uncached system prompts
- Sync calls for nightly batch jobs

I built **TokenTrim** — a free, no-login cost optimizer across 6 providers & 18 models: https://tokentrim-eight.vercel.app

**2/5**  
One deliberate design rule: **AI never does the math.**

Paste a plain-English workload description → Groq/Gemini extracts structured JSON → you review every `"Inferred"` field first → deterministic TypeScript calculates exact savings (zero double-counting).

**3/5**  
Every lever compounds sequentially on the remaining balance:
1. Model downgrade (tier-matched per task type)
2. Prompt caching (real provider cache rates)
3. Batch pricing (24h async share)
4. Smart routing
5. Meterline 20% committed capacity

7 unit tests enforce the exact-sum invariant.

**4/5**  
Bonus touch: You can import an OpenAI or Anthropic usage CSV **100% client-side** (files never leave your browser), or share a PII-stripped `/r/[slug]` report with a dynamic OG preview card.

**5/5**  
If your savings are under $50/mo, it tells you honestly not to waste engineering time. If they're over $1,000/mo, you know exactly where to cut first.

Live app: https://tokentrim-eight.vercel.app  
GitHub: https://github.com/keshanjal/tokentrim