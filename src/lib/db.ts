import postgres from "postgres";
import { WorkloadLine, WorkloadReport } from "@/lib/types";

const connectionString = process.env.DATABASE_URL;

const sql = connectionString
  ? postgres(connectionString, { ssl: "require", max: 5 })
  : null;

export interface SaveReportInput {
  publicSlug: string;
  email: string;
  companyName?: string;
  role?: string;
  spendBand?: string;
  workload: WorkloadLine[];
  report: WorkloadReport;
}

export async function saveReport(input: SaveReportInput): Promise<void> {
  if (!sql) {
    throw new Error("DATABASE_URL is not configured.");
  }

  await sql`
    INSERT INTO reports (
      public_slug, email, company_name, role, spend_band, workload_json, report_json
    ) VALUES (
      ${input.publicSlug},
      ${input.email},
      ${input.companyName ?? null},
      ${input.role ?? null},
      ${input.spendBand ?? null},
      ${sql.json(input.workload as unknown as postgres.JSONValue)},
      ${sql.json(input.report as unknown as postgres.JSONValue)}
    )
  `;
}

export interface PublicReportRecord {
  publicSlug: string;
  report: WorkloadReport;
  createdAt: string;
}

export async function getPublicReportBySlug(
  slug: string
): Promise<PublicReportRecord | null> {
  if (!sql) return null;

  // Explicitly omit email, company_name, role, and spend_band
  const rows = await sql<
    Array<{
      public_slug: string;
      report_json: WorkloadReport | string;
      created_at: Date;
    }>
  >`
    SELECT public_slug, report_json, created_at
    FROM reports
    WHERE public_slug = ${slug}
    LIMIT 1
  `;

  const row = rows[0];
  if (!row) return null;

  const parsedReport =
    typeof row.report_json === "string"
      ? (JSON.parse(row.report_json) as WorkloadReport)
      : row.report_json;

  return {
    publicSlug: row.public_slug,
    report: parsedReport,
    createdAt: row.created_at.toISOString(),
  };
}