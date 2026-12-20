# TokenTrim by Meterline

TokenTrim is a free, no-login LLM API cost optimizer built for founders, CTOs, and engineering leads running production workloads across multiple model providers. Visitors can describe their workload in plain English (or enter it manually) to get an instant, deterministic breakdown of monthly and annual savings across model downgrades, prompt caching, batch pricing, smart routing, and Meterline's 20% committed-capacity discount. Every saved report gets an anonymized public URL with a dynamically generated Open Graph preview card so teams can share audits safely.

**Live App:** https://tokentrim-eight.vercel.app
**Repository:** https://github.com/keshanjal/tokentrim

## Screenshots & Demo Video
- **Demo Video:** [Watch the walkthrough on Loom](https://www.loom.com/share/a13e78b8e9dd417b971362e1756cd4e4)

### 1. Plain-English AI Intake & Workload Form
<img src="./screenshots/01-intake.png" alt="Plain-English Intake and Workload Form" width="100%" />

### 2. Cost Breakdown, Lever Chart & Top-3 Alternatives
<img src="./screenshots/02-result.png" alt="Results Dashboard" width="100%" />

### 3. Shareable Public Report (PII Stripped)
<img src="./screenshots/03-shared-report.png" alt="Shared Public Report" width="100%" />

### 4. Workload Lines (CSV Import or Plain-English Extraction)
<img src="./screenshots/04-workload.png" alt="TokenTrim workload lines populated from CSV import or plain-English extraction" width="100%" />

## Features
- **6 Providers, 18 Models:** Flagship, mid-tier, and smallest models across OpenAI, Anthropic, Google (Gemini), Mistral, DeepSeek, and Groq (hosted open-weight).
- **Plain-English AI Intake:** Extracts structured workload lines with "Inferred" field badges, Zod schema validation, review-before-calculate pause, and automatic fallback to the manual form.
- **Deterministic Cost Engine:** Applies levers sequentially (Downgrade → Caching → Batch → Routing → Meterline 20%) with zero AI in the math and zero double-counting.
- **Abuse & Cost Safety:** 1,500-character input cap, per-IP rate limiting (10/hr), and a hard $5/day global LLM spend cap backed by Upstash Redis.
- **Lead Capture & Shareable Reports:** Post-results email capture stored in Supabase Postgres with Resend transactional links, PII-stripped `/r/[slug]` pages, and dynamic `/api/og` cards.

## Quick Start

### 1. Install Dependencies
```bash
git clone [https://github.com/keshanjal/tokentrim.git](https://github.com/keshanjal/tokentrim.git)
cd tokentrim
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file at the repo root (never commit this file):

```env
GROQ_API_KEY=              # Primary intake parser (free tier, console.groq.com)
GEMINI_API_KEY=            # Fallback intake parser (free tier, aistudio.google.com)
DATABASE_URL=              # Supabase Postgres Transaction Pooler URI
RESEND_API_KEY=            # Transactional email (free tier, resend.com)
UPSTASH_REDIS_REST_URL=    # Optional: distributed IP rate limit & $5/day spend cap
UPSTASH_REDIS_REST_TOKEN=  # Optional: Upstash Redis REST token
```

### 3. Set Up the Database
Run this SQL in your Supabase (or Neon) SQL Editor:

```sql
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  public_slug TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  company_name TEXT,
  role TEXT,
  spend_band TEXT,
  workload_json JSONB NOT NULL,
  report_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 4. Run Locally & Verify Checks
```bash
npm run dev
npm run lint
npm run typecheck
npm test
```

### 5. Deploy to Vercel
1. Import `keshanjal/tokentrim` in Vercel.
2. Add the environment variables from step 2 under Project Settings → Environment Variables.
3. Leave `NEXT_PUBLIC_APP_URL` unset (or set it to your exact Vercel domain) so shareable `/r/[slug]` links resolve automatically via `req.nextUrl.origin`.
4. Deploy `main`.

## Decisions
1. **Deterministic math instead of AI recommendations:** LLMs handle messy natural-language intake well, but fail on auditable arithmetic. Restricting AI to structured field extraction—and keeping all cost math in pure TypeScript with Vitest unit tests—ensures every dollar figure is reproducible and prevents hallucinated savings.
2. **Strict sequential lever ordering (zero double-counting):** Applying Model Downgrade → Prompt Caching → Batch Pricing → Smart Routing → Meterline 20% guarantees caching and batch discounts are calculated on the *recommended* model's rates rather than the discarded frontier model.
3. **Multi-provider intake fallback (Groq → Gemini → Manual):** Free-tier model deprecations and `503` spikes broke single-provider testing (`gemini-2.5-flash` 404, `3.5-flash-lite` 503, `llama-3.3-70b-versatile` 404). Chaining `openai/gpt-oss-120b` → `openai/gpt-oss-20b` → `gemini-3.5-flash-lite` keeps latency low while degrading cleanly to the manual form when every upstream fails.
4. **SQL-level PII stripping on public reports:** Omitting `email`, `company_name`, `role`, and `spend_band` directly in the `SELECT` query for `/r/[slug]` prevents personal data from ever entering server props, RSC payloads, or client bundles on shared links.
5. **Disabling Next.js `cacheComponents` & using `@tailwindcss/postcss`:** Removing `cacheComponents` avoided prerender failures on dynamic `/r/[slug]` metadata needed by Open Graph crawlers, while standard PostCSS kept Tailwind CSS v4 builds consistent across local dev and Vercel.

## Documentation Index
- `ARCHITECTURE.md` — System diagram, data flow, cost bounds, and scaling plan
- `BUILD_LOG.md` — Daily progress log matched to Git history
- `RETRO.md` — Bugs hit, reversed decisions, prompt evolution, AI usage, and self-ratings
- `TESTS.md` — Inventory of all 10 automated Vitest tests
- `PRICING_SOURCES.md` — Verified per-token rates and official provider links
- `MODEL_TIERS.md` — Task-level model quality tiers and judgment notes
- `PROMPTS.md` — Full intake system prompt and schema rationale
- `GTM.md` — Target user, trigger moment, and 30-day zero-budget launch plan
- `UNIT_ECONOMICS.md` — LTV, CAC, conversion funnel, and path to $1M ARR
- `METRICS.md` — North Star metric, input metrics, and pivot thresholds
- `LANDING_COPY.md` — Hero copy, mocked social proof, and 5 FAQs
- `CUSTOMER_CONVERSATIONS.md` — Notes from 3 real interviews with LLM API buyers
- `DEVLOG.md` — Engineering decision log, trade-offs, and debugging notes
- `LAUNCH_POST.md` — Launch blog post and 5-tweet X thread (Bonus)
