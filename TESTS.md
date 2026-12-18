# Automated Tests

TokenTrim runs **10 automated unit tests** via **Vitest** (`npm test`), exceeding the assignment minimum of 8 tests (5 cost engine + 2 LLM output validation). GitHub Actions CI (`.github/workflows/ci.yml`) runs `npm ci`, `npm run lint`, `npm run typecheck`, and `npm test` on every push to `main`.

## Running Tests

```bash
npm test
```

## Test Suite Breakdown

### 1. Deterministic Cost Engine (`src/lib/cost-engine.test.ts` — 7 tests)
1. **Baseline calculation accuracy:** Verifies exact monthly spend from input tokens, output tokens, and model rates across multiple workload lines.
2. **Sequential anti-double-counting invariant:** Proves the sum of individual lever savings (`downgrade + caching + batch + routing + Meterline 20%`) equals `baseline - finalCost` exactly, with zero overlapping discounts.
3. **Model downgrade lever:** Verifies downgrade savings apply only against the baseline before subsequent levers run.
4. **Prompt caching lever:** Applies cached read rate only to the cacheable input token share and clamps shares to `[0, 1]`.
5. **Batch pricing lever:** Applies the batch discount only to the async-eligible portion of the remaining workload.
6. **Smart routing lever:** Verifies routing savings compute on the post-batch remaining balance rather than the original baseline.
7. **Zero-volume & edge-case guards:** Confirms `0` requests or `0` tokens never produce `NaN`, `Infinity`, or negative monthly totals.

### 2. AI Intake Output Validation (`src/lib/intake-schema.test.ts` — 3 tests)
1. **Valid JSON payload acceptance:** Confirms well-formed structured LLM extraction passes Zod schema validation and preserves `"Inferred"` metadata.
2. **Malformed / non-JSON rejection:** Confirms markdown-fenced garbage, missing required fields, or invalid JSON are safely rejected so the UI falls back to manual input instead of crashing.
3. **Out-of-bounds / negative value rejection:** Confirms invalid token volumes, negative counts, or out-of-range ratios are blocked by schema constraints.

## Manual Verification Checklist (Live Production)
- Plain-English intake → Review/edit `"Inferred"` badges → Calculate → Verify chart & Top-3 table.
- Lead capture (`>$1,000/mo` & `<$50/mo` branches) → Postgres insert → Resend confirmation email.
- Shareable report `/r/[slug]` → Confirm no PII (`email`, `company_name`, `role`, `spend_band`) in payload or HTML.
- Dynamic OG image `/api/og?slug=<slug>` → Renders 1200×630 PNG.
- Lighthouse Mobile on `https://tokentrim-eight.vercel.app` (Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90).