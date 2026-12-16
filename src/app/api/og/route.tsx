import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { getPublicReportBySlug } from "@/lib/db";

// export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  const record = slug ? await getPublicReportBySlug(slug) : null;

  const annualSavings = record
    ? `$${Math.round(record.report.totals.annualWithMeterlineSavings).toLocaleString()}`
    : "$15,000+";
  const currentMonthly = record
    ? `$${Math.round(record.report.totals.currentMonthlySpend).toLocaleString()}/mo`
    : "$2,000/mo";
  const optimizedMonthly = record
    ? `$${Math.round(record.report.totals.meterlineMonthlySpend).toLocaleString()}/mo`
    : "$450/mo";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0f172a",
          color: "#ffffff",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#34d399", fontWeight: 700 }}>
          TokenTrim by Meterline
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 30, color: "#cbd5e1" }}>
            Potential Annual LLM Savings
          </div>
          <div style={{ fontSize: 96, fontWeight: 800, color: "#34d399" }}>
            {annualSavings} / yr
          </div>
        </div>

        <div style={{ display: "flex", gap: 48, fontSize: 28, color: "#e2e8f0" }}>
          <div>Current: {currentMonthly}</div>
          <div>Optimized: {optimizedMonthly}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}