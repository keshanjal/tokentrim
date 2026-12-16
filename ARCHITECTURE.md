#### 3. `ARCHITECTURE.md`

````markdown
# Architecture

## System Diagram
```mermaid
flowchart TD
  U[Visitor Browser] -->|Plain-English Input| API1[POST /api/parse-workload]
  API1 -->|IP Rate Limit + $5/day Cap| RL[rate-limit.ts / Upstash Redis]
  API1 -->|Structured JSON Prompt| LLM[Gemini 2.5 Flash API]
  LLM -->|Zod Validation| API1
  API1 -->|Extracted Lines + Inferred Flags| Form[WorkloadForm + localStorage]
  U -->|Manual Edit or AI-Off Mode| Form
  Form -->|Deterministic Math| Engine[cost-engine.ts]
  Engine --> Results[ResultsView + Recharts]
  Results -->|Post-Results Lead Form| API2[POST /api/reports]
  API2 --> DB[(Postgres: Supabase / Neon)]
  API2 --> Email[Resend Transactional Email]
  DB -->|PII Stripped| Public[/r/slug Public Report]
  DB --> OG[/api/og Dynamic Card]