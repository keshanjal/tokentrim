"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { WorkloadLine, WorkloadReport } from "@/lib/types";

interface LeadCaptureFormProps {
  workload: WorkloadLine[];
  report: WorkloadReport;
}

export function LeadCaptureForm({ workload, report }: LeadCaptureFormProps) {
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          companyName: companyName || undefined,
          role: role || undefined,
          spendBand: spendBand || undefined,
          workload,
          report,
        }),
      });
      const data = (await res.json()) as {
        publicUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.publicUrl) {
        setError(data.error ?? "Failed to save report.");
        return;
      }
      setSavedUrl(data.publicUrl);
    } catch {
      setError("Network error while saving report.");
    } finally {
      setLoading(false);
    }
  };

  const copyLink = async () => {
    if (!savedUrl) return;
    await navigator.clipboard.writeText(savedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id="save-report"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
        <Mail className="h-4 w-4 text-emerald-700" aria-hidden="true" />
        Save &amp; Share Your Report
      </h3>
      <p className="mt-1 text-xs text-slate-600">
        Get a permanent public link (your email and company name are stripped
        from the public page) plus a copy in your inbox.
      </p>

      {savedUrl ? (
        <div className="mt-4 space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-medium text-emerald-900">
            Report saved! Share your public link:
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={savedUrl}
              className="break-all text-sm font-semibold text-emerald-800 underline"
            >
              {savedUrl}
            </a>
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2.5 py-1 text-xs font-medium text-emerald-900 hover:bg-emerald-100"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="lead-email"
              className="block text-xs font-medium text-slate-700"
            >
              Work Email *
            </label>
            <input
              id="lead-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="lead-company"
              className="block text-xs font-medium text-slate-700"
            >
              Company (optional)
            </label>
            <input
              id="lead-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme AI"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="lead-role"
              className="block text-xs font-medium text-slate-700"
            >
              Role (optional)
            </label>
            <input
              id="lead-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="CTO / Staff Engineer"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="lead-spend"
              className="block text-xs font-medium text-slate-700"
            >
              Monthly LLM Spend Band (optional)
            </label>
            <select
              id="lead-spend"
              value={spendBand}
              onChange={(e) => setSpendBand(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Select band...</option>
              <option value="<$500">Under $500/mo</option>
              <option value="$500-$2k">$500 – $2,000/mo</option>
              <option value="$2k-$10k">$2,000 – $10,000/mo</option>
              <option value="$10k-$50k">$10,000 – $50,000/mo</option>
              <option value="$50k+">$50,000+/mo</option>
            </select>
          </div>

          {error && (
            <p className="sm:col-span-2 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Email & Create Shareable Link"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}