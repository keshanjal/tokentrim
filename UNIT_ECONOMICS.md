# Unit Economics

## Customer Lifetime Value (LTV) Assumptions
- **Pre-optimization spend:** Target customer spends \$5,000/month on list-price frontier APIs.
- **Post-optimization spend via Meterline:** After model downgrades, caching, and batching, their list-price bill drops to \$3,500/month; with Meterline's 20% committed-use discount, they commit **\$2,800/month (\$33,600 ACV)**.
- **Gross Margin:** Assume Meterline procures wholesale committed capacity at ~35% below list and resells at 20% below list, yielding a **~19% net gross margin** on committed volume (rounded to **20%** with routing gateway margin).
- **Annual Gross Profit per Customer:** `\$33,600 * 20% = \$6,720/year`.
- **LTV (24-month average retention):** `\$6,720 * 2 = \$13,440` per converted customer.

## Customer Acquisition Cost (CAC) by Channel
| Channel | Variable Cost | Sales/Time Cost | Blended CAC |
| :--- | :--- | :--- | :--- |
| **Show HN & Organic Sharing (`/r/[slug]`)** | \$0.002/parse (Gemini Flash) + \$0 infra | ~\$50/customer (content time amortized) | **~\$50** |
| **Communities (MLOps Slack / Discord)** | \$0.002/parse | ~\$120/customer (active replies) | **~\$120** |
| **Targeted Outbound + AE Call** | \$0.002/parse | \$250 (2.5 hrs AE/founder time @ \$100/hr across 3 calls/close) | **~\$250** |

**Blended CAC across all channels:** **~\$150–\$250** (and even at \$1,000 fully loaded sales CAC, **LTV:CAC = 13.4:1**).

## Required Conversion Funnel Math
For every **100 completed reports**:
- **15%** enter their email to save/share -> **15 leads**
- **20%** of leads book a Meterline call (driven by `>$1,000/mo` savings banners) -> **3 calls**
- **33%** of calls close -> **1 paying customer per 100 reports (1.0% report-to-customer)**

At **\$250 blended CAC** and **\$6,720 Year-1 gross profit**, acquiring 1 customer per 100 reports yields **\$6,470 net Year-1 contribution** per 100 reports. Even if CAC triples to \$750, the funnel stays profitable down to **0.2% report-to-customer conversion**.

## Path to \$1M ARR in 18 Months
- **Customers needed:** `\$1,000,000 / \$33,600 ACV ≈ 30 paying customers`.
- **Reports needed at 1% conversion:** `30 * 100 = 3,000 completed reports` over 18 months (**~167 reports/month**, or ~5–6/day).
- **What must be true:**
  1. At least **25% of reports** come from commercial teams spending `>$2,000/month` (not hobbyists).
  2. Meterline's routing gateway delivers the projected **15–20% additional savings** in production without breaking latency SLAs.
  3. Shareable `/r/[slug]` links with dynamic OG cards generate **15–20% of traffic organically** so CAC stays flat as volume scales.