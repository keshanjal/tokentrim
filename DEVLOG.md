# DEVLOG

See [`BUILD_LOG.md`](./BUILD_LOG.md) for the complete day-by-day development log, engineering decisions, bugs solved, Lighthouse Mobile verification (`100 / 100 / 100 / 100` on PageSpeed Insights Mobile), and real user feedback shipped for TokenTrim.

## Quick Summary
- **Day 1 (`2026-12-16`):** Cataloged 18 models across 6 providers (`PRICING_SOURCES.md`), built deterministic 5-lever cost engine + 7 unit tests, plain-English Zod intake + 3 tests, and initial deployment.
- **Day 2 (`2026-12-17`):** Wired Supabase Postgres (`sql.json()`), Resend, Upstash Redis (`10 req/hr`, `$5/day` cap), `/r/[slug]` PII-stripped public reports, dynamic `/api/og`, `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md`, and CI green on `main`.
- **Day 3 (`2026-12-18`):** Added task-type `MODEL_TIERS.md` with official docs/benchmarks, client-side 6-provider CSV usage importer, dark/light mode toggle, `NumberField` input fix, and compact USD overflow handling.
- **Day 4 (`2026-12-19`):** Added Loom demo video + 3 README screenshots, shipped deterministic trust line & open-weight hosting tip from Ryan Morrison's LinkedIn feedback, verified Lighthouse Mobile (**100 / 100 / 100 / 100**), and updated `BUILD_LOG.md`.