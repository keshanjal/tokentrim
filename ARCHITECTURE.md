# Architecture

## High-Level Flow

```text
Browser (WorkloadForm / PlainEnglishIntake)
  │
  ├──► POST /api/parse-workload
  │       ├── Upstash Redis: 10 req/hr per IP + hard $5/day global cap
  │       ├── Primary: Groq (openai/gpt-oss-120b → openai/gpt-oss-20b, 10s timeout)
  │       ├── Fallback: Gemini (gemini-3.5-flash-lite, 15s timeout)
  │       ├── Zod validation (src/lib/intake-schema.ts)
  │       └── On failure: returns { fallbackToManual: true }
  │
  ├──► Deterministic Cost Engine (src/lib/cost-engine.ts — pure TS)
  │       └── Sequential pipeline: downgrade → caching → batch → routing → Meterline 20%
  │
  ├──► POST /api/reports
  │       ├── Saves workload + computed report via sql.json() to Supabase Postgres
  │       ├── Sends transactional email via Resend
  │       └── Returns shareable /r/[slug] URL using req.nextUrl.origin
  │
  ├──► GET /r/[slug] (Server Component)
  │       ├── SELECT explicitly omits email, company_name, role, spend_band
  │       ├── Parses JSONB safely (typeof === "string" guard)
  │       └── Injects dynamic OpenGraph & Twitter summary_large_image tags
  │
  └──► GET /api/og?slug=<slug>
          └── Generates 1200×630 dynamic PNG card via ImageResponse
```

## System Diagram

```mermaid
flowchart TD
  U[Visitor Browser] -->|Plain-English Input| API1[POST /api/parse-workload]
  API1 -->|IP Rate Limit + $5/day Cap| RL[rate-limit.ts / Upstash Redis]
  API1 -->|Primary: Structured JSON| Groq[Groq: openai/gpt-oss-120b -> 20b]
  Groq -->|Timeout / Error| Gemini[Fallback: gemini-3.5-flash-lite]
  Groq -->|Zod Validation| API1
  Gemini -->|Zod Validation| API1
  API1 -->|Extracted Lines + Inferred Flags| Form[WorkloadForm + localStorage]
  U -->|Manual Edit or AI-Off Mode| Form
  Form -->|Deterministic Math| Engine[cost-engine.ts]
  Engine --> Results[ResultsView + Recharts]
  Results -->|Post-Results Lead Form| API2[POST /api/reports]
  API2 --> DB[(Postgres: Supabase)]
  API2 --> Email[Resend Transactional Email]
  DB -->|PII Stripped| Public[/r/slug Public Report]
  DB --> OG[/api/og Dynamic Card]
```

## Data Flow: Plain-English Input to Report
1. User enters a natural-language description (max 1,500 chars) or skips directly to the manual form.
2. `POST /api/parse-workload` checks IP rate limits (10/hr) and the global $5/day spend cap (`rate-limit.ts`), calls Groq (`openai/gpt-oss-120b`, falling back to `openai/gpt-oss-20b`), and falls back to `gemini-3.5-flash-lite` if Groq fails or returns invalid data.
3. The raw JSON response is validated against `IntakeLLMResponseSchema` (Zod). Any failure degrades gracefully to the manual form with a clear status banner.
4. Extracted fields populate `WorkloadForm` with `"Inferred"` badges; the user reviews/edits before clicking **Calculate Savings**.
5. `cost-engine.ts` runs deterministically in the browser (Downgrade → Caching → Batch → Routing → Meterline 20%), guaranteeing zero double-counting.
6. After seeing results, the user can submit their email (plus optional company, role, and spend band) to `POST /api/reports`, which saves JSONB payloads via `sql.json()` to Supabase Postgres, sends a transactional link via Resend, and exposes a PII-free `/r/[slug]` URL (public `SELECT` omits `email`, `company_name`, `role`, and `spend_band`, with a `typeof === "string"` JSON parse guard) and a dynamic `/api/og` preview card.

## Stack Justification
- **Next.js (App Router) + TypeScript**: Single codebase for accessible React UI, serverless API routes (keeping API keys and `DATABASE_URL` server-side), dynamic SSR public report pages, and `next/og` image generation.
- **Tailwind CSS v4**: Zero-runtime CSS overhead via `@tailwindcss/postcss`, helping hit Lighthouse Mobile Performance ≥ 85.
- **Supabase Postgres + Resend + Upstash Redis**: Production-grade storage, transactional email, and distributed rate limiting on free tiers.

## Bounding LLM Cost & Latency
- **Input cap**: 1,500-character limit enforced in both UI and Zod request schema.
- **Rate limiting & spend cap**: 10 req/hr per IP + hard **$5/day global spend ceiling** in `rate-limit.ts` (backed by Upstash Redis).
- **Per-provider timeouts**: 10s timeout on Groq calls and 15s on Gemini fallback, within a `maxDuration = 30` serverless budget.

## Scaling to 10,000 Reports / Day
1. Require Upstash Redis in production (removing in-memory fallback so limits stay consistent across serverless instances).
2. Queue Resend email sends asynchronously (e.g., QStash or Inngest) so `POST /api/reports` returns in `<100ms`.
3. Cache `/api/og?slug=...` at the CDN edge (`Cache-Control: public, max-age=86400, immutable`) since saved report snapshots are immutable.
4. Use Supabase Transaction Pooler / PgBouncer with an index on `reports.public_slug` for fast public reads.