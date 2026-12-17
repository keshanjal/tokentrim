# Product Metrics

## North Star Metric
**Qualified High-Savings Reports Saved per Week** — defined as completed workload audits showing **≥ \$1,000/month in potential savings** where the visitor submits their email to save or share the report.

**Why this metric (and not DAU):** Teams audit their LLM stack a few times a year, not every morning—making Daily Active Users a misleading vanity metric. Counting saved high-savings reports measures both **real user value** (meaningful money saved) and **commercial pipeline quality** for Meterline.

## 3 Input Metrics That Drive It
1. **Calculator Completion Rate** (`% of landing visitors who reach Results`): Measures whether Plain-English intake and the manual form are frictionless enough for cold HN/X traffic.
2. **Post-Results Email Save Rate** (`% of Results viewers who submit their email`): Measures whether users trust our deterministic math and find the breakdown worth keeping or forwarding to their team.
3. **Viral Share Coefficient** (`new visitors arriving via /r/[slug] links per saved report`): Measures how effectively dynamic Open Graph cards drive free top-of-funnel growth.

## What I Would Instrument First
Before adding complex dashboards, instrument five core funnel events (e.g., via PostHog or Vercel Analytics):
1. `intake_parsed` (properties: `source: "ai" | "manual"`, `line_count`)
2. `report_calculated` (properties: `current_spend_band`, `cta_mode`)
3. `lead_captured` (properties: `spend_band`, `monthly_savings`)
4. `public_report_shared` (copy-link click)
5. `public_report_viewed` (inbound `/r/[slug]` visit)

## What Number Would Make Me Change Direction
If after **100+ calculated reports**:
- **Post-Results Email Save Rate is `< 5%`**, users don't trust the pricing/tier recommendations—requiring better benchmark citations or a live prompt spot-check.
- **Fewer than `10%` of reports show `>$1,000/month` in savings**, our distribution is attracting hobbyists instead of Series A/B engineering teams—requiring an immediate shift in GTM channels.