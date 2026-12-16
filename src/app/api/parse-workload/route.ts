import { NextRequest, NextResponse } from "next/server";
import { MODELS } from "@/data/models";
import {
  IntakeRequestSchema,
  parseAndValidateIntake,
} from "@/lib/intake-schema";
import {
  checkAndReserveDailySpend,
  checkIpRateLimit,
} from "@/lib/rate-limit";

export const maxDuration = 30;

const MODEL_CATALOG_SUMMARY = MODELS.map(
  (m) => `${m.id} (${m.provider}, ${m.tier})`
).join(", ");

const SYSTEM_PROMPT = `You convert plain-English LLM workload descriptions into structured JSON for a cost calculator.
Return ONLY valid JSON matching:
{
  "lines": [
    {
      "label": "short name",
      "provider": "openai|anthropic|google|mistral|deepseek|groq",
      "modelId": "must be one of the exact IDs below",
      "requestsPerMonth": number,
      "avgInputTokens": number,
      "avgOutputTokens": number,
      "taskType": "chat|classification_extraction|summarisation|code_generation|rag_qa|agentic_multistep",
      "qualityRequirement": "must_stay_frontier|good_enough|cheapest_that_works",
      "repeatedPrefixShare": number between 0 and 1,
      "batchEligibleShare": number between 0 and 1,
      "inferredFields": ["list any field names you estimated or guessed"]
    }
  ]
}
Available modelId values: ${MODEL_CATALOG_SUMMARY}.
Rules:
- Map generic names like "GPT-4" or "frontier OpenAI" to gpt-6.2-astra, "Sonnet" to claude-sonnet-5.5, "Haiku" to claude-haiku-5.5, "Gemini Flash" to gemini-3.8-flash.
- If token counts, prefix share, or batch share are not explicitly stated, estimate realistic defaults and include those field names in "inferredFields".`;

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";

  const rate = await checkIpRateLimit(ip, "intake", 10);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        fallbackToManual: true,
        error:
          "Rate limit reached (10 AI parses/hour). Please use the manual form below.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { fallbackToManual: true, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const reqCheck = IntakeRequestSchema.safeParse(body);
  if (!reqCheck.success) {
    return NextResponse.json(
      {
        fallbackToManual: true,
        error: reqCheck.error.issues[0]?.message ?? "Invalid input.",
      },
      { status: 400 }
    );
  }

  const groqKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!groqKey && !geminiKey) {
    return NextResponse.json(
      {
        fallbackToManual: true,
        error:
          "AI intake is currently turned off. Please enter your workload manually below.",
      },
      { status: 503 }
    );
  }

  const budget = await checkAndReserveDailySpend();
  if (!budget.allowed) {
    return NextResponse.json(
      {
        fallbackToManual: true,
        error:
          "Daily AI budget cap ($5/day) reached. Please use the manual form below.",
      },
      { status: 429 }
    );
  }

  // 1. Primary: Groq (fast ~300ms structured JSON)
  // 1. Primary: Groq (fast ~300ms structured JSON with 120B -> 20B fallback)
  if (groqKey) {
    const groqModels = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
    for (const groqModel of groqModels) {
      try {
        const groqRes = await fetch(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${groqKey}`,
              "Content-Type": "application/json",
            },
            signal: AbortSignal.timeout(10_000),
            body: JSON.stringify({
              model: groqModel,
              temperature: 0.1,
              response_format: { type: "json_object" },
              messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: reqCheck.data.description },
              ],
            }),
          }
        );

        if (groqRes.ok) {
          const groqJson = (await groqRes.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const rawText = groqJson.choices?.[0]?.message?.content ?? "";
          const validated = parseAndValidateIntake(rawText);
          if (validated.ok) {
            return NextResponse.json({
              fallbackToManual: false,
              lines: validated.data.lines,
            });
          }
        } else {
          console.error(
            `Groq (${groqModel}) error:`,
            groqRes.status,
            await groqRes.text()
          );
        }
      } catch (err) {
        console.error(`Groq (${groqModel}) request failed:`, err);
      }
    }
  }
  
  // 2. Fallback: Gemini
  if (geminiKey) {
    try {
      const endpoint =
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" +
        encodeURIComponent(geminiKey);

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [
            { role: "user", parts: [{ text: reqCheck.data.description }] },
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json",
          },
        }),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
        const validated = parseAndValidateIntake(rawText);
        if (validated.ok) {
          return NextResponse.json({
            fallbackToManual: false,
            lines: validated.data.lines,
          });
        }
      } else {
        console.error("Gemini API error:", res.status, await res.text());
      }
    } catch (err) {
      console.error("Gemini request failed:", err);
    }
  }

  return NextResponse.json(
    {
      fallbackToManual: true,
      error:
        "AI parser is temporarily unavailable. Please use the manual form below.",
    },
    { status: 502 }
  );
}