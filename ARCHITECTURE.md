# Architecture

## High-Level Flow

```text
Browser (2-Tab Intake: PlainEnglishIntake / CsvUsageImport → WorkloadForm)
  │
  ├──► Client-Side CSV Import (src/components/CsvUsageImport.tsx)
  │       └── Parses OpenAI/Anthropic/custom usage CSVs 100% locally (2 MB cap, zero upload)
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
  │       ├── Upstash Redis: 10 req/hr per IP + LeadRequestSchema validation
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
  U["Visitor Browser"] -->|"Plain-English Input"| API1["POST /api/parse-workload"]
  U -->|"Local Usage CSV (No Upload)"| CSV["CsvUsageImport.tsx"]
  CSV --> Form["WorkloadForm + localStorage"]
  API1 -->|"IP Rate Limit + $5/day Cap"| RL["rate-limit.ts / Upstash Redis"]
  API1 -->|"Primary: Structured JSON"| Groq["Groq: openai/gpt-oss-120b -> 20b"]
  Groq -->|"Timeout / Error"| Gemini["Fallback: gemini-3.5-flash-lite"]
  Groq -->|"Zod Validation"| API1
  Gemini -->|"Zod Validation"| API1
  API1 -->|"Extracted Lines + Inferred Flags"| Form
  U -->|"Manual Edit or AI-Off Mode"| Form
  Form -->|"Deterministic Math"| Engine["cost-engine.ts"]
  Engine --> Results["ResultsView + Recharts"]
  Results -->|"Post-Results Lead Form"| API2["POST /api/reports"]
  API2 -->|"IP Rate Limit"| RL
  API2 --> DB[("Postgres: Supabase")]
  API2 --> Email["Resend Transactional Email"]
  DB -->|"PII Stripped"| Public["/r/[slug] Public Report"]
  DB --> OG["/api/og Dynamic Card"]
```