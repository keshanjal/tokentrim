# Build Log — TokenTrim

## Day 1 — 2026-12-16
- **Shipped:** Initialized Next.js 16 + TypeScript repo, GitHub Actions CI (`.github/workflows/ci.yml`), `PRICING_SOURCES.md` (18 models across 6 providers verified from official pricing pages), deterministic 5-lever cost engine (`src/lib/cost-engine.ts`) with 7 unit tests including the zero-double-counting invariant, manual multi-line form with `localStorage` persistence, plain-English AI intake with Zod validation + 3 validation tests, Supabase Postgres storage, Resend transactional email, dynamic `/api/og` cards, and initial Vercel deployment.
- **Bugs fixed & learned:**
  - Resolved `vitest` peer conflict by upgrading `@types/node` to `^22`.
  - Removed an accidental parent-directory `.git` repo and force-pushed a clean `tokentrim` root to GitHub.
  - Removed incompatible `cacheComponents` / `dynamic` exports that broke Vercel builds, then restored Tailwind CSS v4 styling via `@tailwindcss/postcss` and `postcss.config.mjs`.
  - Replaced Next.js `LayoutProps<"/">` with `Readonly<{ children: React.ReactNode }>` in `src/app/layout.tsx` so GitHub Actions `tsc --noEmit` passes green.
- **Next:** Verify live `/r/[slug]` JSONB rendering, stabilize AI intake fallback, and commit GTM/unit-economics/metrics docs.


## Day 2 — 2026-12-17
- **Shipped:** Committed `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md`, `RETRO.md`, and `README.md`. Configured Upstash Redis (`Eviction OFF`, `10 req/hr` per IP, hard `$5/day` global cap) and verified live end-to-end report saving + email delivery.
- **Bugs fixed & learned:**
  - Fixed `/api/parse-workload` `404`/`503` provider failures by switching to a multi-model fallback chain: Groq (`openai/gpt-oss-120b` → `openai/gpt-oss-20b`, 10s timeout) → Gemini (`gemini-3.5-flash-lite`, 15s timeout).
  - Fixed placeholder `your-app.vercel.app` share URLs by removing the stale `NEXT_PUBLIC_APP_URL` env var on Vercel so `/api/reports` resolves `req.nextUrl.origin` dynamically.
  - Fixed `/r/[slug]` `.reduce()` crash caused by double-encoded `postgres.js` JSONB strings by using `sql.json(...)` on insert and a `typeof === "string"` parse guard on read.
  - Routed the public `/r/[slug]` high-savings CTA to `/` (`"Run Your Own Audit"`) instead of the missing `#save-report` anchor.
- **Next:** Add task-type `MODEL_TIERS.md`, `TESTS.md`, and `ARCHITECTURE.md`, plus client-side CSV usage import.

## Day 3 — 2026-12-18
- **Shipped:**
  - Added `MODEL_TIERS.md` grouping all 18 models into quality tiers across all 6 task types, backed by official provider documentation and public leaderboards (`Arena AI`, `Artificial Analysis`).
  - Added `TESTS.md` documenting all 10 Vitest unit tests and updated `ARCHITECTURE.md` with the high-level flow and live Groq → Gemini fallback.
  - Built client-side 6-provider usage CSV importer (`src/components/CsvUsageImport.tsx`) with built-in Sample CSV download (files never leave the browser).
  - Added persistent Dark/Light mode toggle (`src/components/ThemeToggle.tsx`) across both `/` and `/r/[slug]`.
  - Added `*.tsbuildinfo` to `.gitignore` while keeping auto-generated `next-env.d.ts`.
- **Bugs fixed & learned:**
  - Fixed React controlled `<input type="number">` leading-zero (`023`) annoyance via a local draft `NumberField` wrapper that commits cleanly and snaps empty fields back to `0` on blur.
  - Fixed 16-digit stress-test inputs overflowing KPI cards and Recharts axes by adding compact currency formatting (`Intl.NumberFormat` `notation: "compact"` for `>= $1M`), `min-w-0 overflow-hidden`, and realistic input upper bounds.
- **Next:** Record demo video, add README screenshots, run Lighthouse Mobile audit, and gather real user feedback.


## Day 4 — 2026-12-19
- **Shipped:**
  - Recorded and linked Loom demo walkthrough and embedded 3 product screenshots (`01-intake.png`, `02-result.png`, `03-shared-report.png`) in `README.md`.
  - Incorporated real LinkedIn feedback from **Ryan Morrison** (Poldertech | OpenPlanet AI): added *"100% deterministic math — no LLM touched these calculations."* under the Results heading and a **Same-model hosting tip** callout on lines where the current or recommended model is open-weight (`groq`, `deepseek`, `mistral`) pointing users to compare alternate inference hosts (e.g., DeepInfra).
  - Incorporated real feedback from **Conversation 1**: added an inline CSV column format hint (`model, requests, input_tokens, output_tokens, task_type`) in `src/components/CsvUsageImport.tsx` and an expandable *"How these savings are calculated (order & assumptions)"* panel in `src/components/ResultsView.tsx` documenting the sequential lever order, 90% cache hit rate, 30% synchronous smart-routing split, and 20% Meterline discount.
  - Added UI/UX polish (ambient top glow, tabular KPI numbers, subtle card elevation, hero pill badge, 3-step flow strip, and explicit `color-scheme` CSS for dark-mode native controls).
  - Verified **Lighthouse Mobile** on `https://tokentrim-eight.vercel.app/`:
    - **PageSpeed Insights (Mobile):** Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100**, Agentic Browsing **2/2**.
    - **Chrome DevTools Lighthouse (Mobile, with browser extensions enabled):** Performance **87**, Accessibility **100**, Best Practices **100**, SEO **80**.
- **Next:** Complete remaining real customer conversations in `CUSTOMER_CONVERSATIONS.md`, add `DEVLOG.md`, push Day 5 commit (hitting ≥ 5 distinct commit dates), verify green CI + all 14 root `.md` files, and submit.


## Day 5 — 2026-12-20
- **Shipped:**
  - Completed all 3 real user discovery conversations in `CUSTOMER_CONVERSATIONS.md` (alongside Ryan Morrison's LinkedIn feedback) and added `USER_INTERVIEWS.md` pointing to `CUSTOMER_CONVERSATIONS.md`.
  - Shipped final feedback-driven UI/UX and dark-mode upgrades across the full funnel:
    - `page.tsx` & `globals.css`: Consolidated Plain-English intake and CSV import into a single **2-tab intake card** (`Describe in Plain English` | `Import Usage CSV`), replaced the boxed 3-step bar with a borderless step strip, and fixed dark-mode hover contrast across secondary buttons.
    - `PlainEnglishIntake.tsx`: Added 3 clickable inline **Quick Examples** pills (OpenAI, Claude, Gemini), a quiet 1-line **Tip** + character count below the textarea, and a secondary **Enter Manually** scroll link.
    - `CsvUsageImport.tsx`: Added drag-and-drop + click-to-upload dropzone, **Download Sample CSV** button, inline expected column hint, and expandable **View sample file →** inline preview.
    - `WorkloadForm.tsx`: Upgraded to numbered mint header bars, subtle left emerald accent, inline field icons, and contextual `"Inferred"` fields banner.
    - `ResultsView.tsx` & `/r/[slug]/page.tsx`: Added `-X%` savings pill, verified deterministic trust badge, solid Recharts X/Y axes and gridlines, 2×2 expandable calculation order & assumptions accordion, blank-label fallback (`Workload #N`), and matching card header on `/r/[slug]`.
  - Updated all 4 screenshots (`screenshots/01-intake.png`–`04-workload.png`) and completed the Documentation Index in `README.md`.
- **Verified:** Passed `npm run lint`, `npm run typecheck`, and `npm test` (10/10 Vitest tests), confirmed green GitHub Actions CI on `main`, confirmed all required root Markdown files exist, and verified ≥ 5 distinct calendar commit dates (`2026-12-16` to `2026-12-20`).