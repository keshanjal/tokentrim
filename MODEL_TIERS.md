# Model Tiers & Task-Type Quality Matrix

TokenTrim catalogs **18 models across 6 providers** (Flagship, Mid-Tier, and Smallest per provider). All pricing is **USD per 1M tokens**, verified on `2026-12-16` in `PRICING_SOURCES.md`. Tier placements are grounded in official provider capability guidance and public benchmarks listed under **Sources & Benchmarks** below—not subjective opinion.

## Quality Requirement Mapping

| User Quality Requirement | Allowed Tiers | Meaning |
| :--- | :--- | :--- |
| **`must stay frontier`** | **Tier 1 (Frontier)** | High-stakes reasoning, complex code, or multi-step agents where quality regressions are unacceptable |
| **`good enough is fine`** | **Tier 1 or Tier 2** | Everyday production chat, RAG, summarization, and standard coding |
| **`cheapest that works`** | **Tier 1, 2, or 3** | High-volume classification, extraction, tagging, and latency-sensitive routing |

> **Code mapping note:** In `src/data/models.ts`, `taskScores` stores higher numbers for higher quality (`3` = Tier 1 Frontier, `2` = Tier 2 Strong/Mid-Tier, `1` = Tier 3 Small/Fast).

## Quality Tiers by Task Type

### 1. Chat (Support & Conversational)
- **Tier 1 (Frontier):** `GPT-6.2 Astra`, `Claude Opus 5.5`, `Gemini 4 Argon`
- **Tier 2 (Mid-Tier):** `GPT-6.2 Sol`, `Claude Sonnet 5.5`, `Gemini 4 Hydrogen`, `Mistral Large 3`, `DeepSeek V4 Pro`, `Llama 3.3 70B Versatile`
- **Tier 3 (Small / Fast):** `GPT-6 Luna`, `Claude Haiku 5.5`, `Gemini 3.8 Flash`, `Mistral Medium`, `Mistral Small 4`, `DeepSeek V3.2 (Legacy)`, `DeepSeek V4.1 Flash`, `GPT-OSS 120B`, `Llama 3.1 8B Instant`
- **Placement basis:** General conversational preference rankings on [Arena AI Leaderboard](https://lmarena.ai/leaderboard) and [Artificial Analysis](https://artificialanalysis.ai/models).

### 2. Classification / Extraction
- **Tier 1 (Frontier):** `GPT-6.2 Astra`, `Claude Opus 5.5`, `Gemini 4 Argon`
- **Tier 2 (Mid-Tier):** `GPT-6.2 Sol`, `Claude Sonnet 5.5`, `Gemini 4 Hydrogen`, `Mistral Large 3`, `DeepSeek V4 Pro`, `Llama 3.3 70B Versatile`, `GPT-OSS 120B`
- **Tier 3 (Small / Fast):** `GPT-6 Luna`, `Claude Haiku 5.5`, `Gemini 3.8 Flash`, `Mistral Medium`, `Mistral Small 4`, `DeepSeek V3.2 (Legacy)`, `DeepSeek V4.1 Flash`, `Llama 3.1 8B Instant`
- **Placement basis:** High-volume structured JSON/tagging guidance in [OpenAI Models Docs](https://developers.openai.com/api/docs/models) (`GPT-6 Luna`), [Mistral Model Selection](https://docs.mistral.ai/inference/model-selection) (`Mistral Small 4`), and [Groq Supported Models](https://console.groq.com/docs/models) (`GPT-OSS 120B` / `Llama 3.1 8B Instant`).

### 3. Summarisation
- **Tier 1 (Frontier):** `GPT-6.2 Astra`, `Claude Opus 5.5`, `Gemini 4 Argon`
- **Tier 2 (Mid-Tier):** `GPT-6.2 Sol`, `Claude Sonnet 5.5`, `Gemini 4 Hydrogen`, `Mistral Large 3`, `DeepSeek V4 Pro`, `Llama 3.3 70B Versatile`
- **Tier 3 (Small / Fast):** `GPT-6 Luna`, `Claude Haiku 5.5`, `Gemini 3.8 Flash`, `Mistral Medium`, `Mistral Small 4`, `DeepSeek V3.2 (Legacy)`, `DeepSeek V4.1 Flash`, `GPT-OSS 120B`, `Llama 3.1 8B Instant`
- **Placement basis:** Long-context efficiency and summarization benchmarks tracked on [Artificial Analysis](https://artificialanalysis.ai/models) and provider docs ([Gemini API Models](https://aistudio.google.com/docs/models), [Anthropic Models Overview](https://docs.anthropic.com/en/docs/about-claude/models/overview)).

### 4. Code Generation
- **Tier 1 (Frontier):** `GPT-6.2 Astra`, `Claude Opus 5.5`, `Gemini 4 Argon`
- **Tier 2 (Mid-Tier):** `GPT-6.2 Sol`, `Claude Sonnet 5.5`, `Gemini 4 Hydrogen`, `DeepSeek V4 Pro`, `Mistral Large 3`, `Llama 3.3 70B Versatile`
- **Tier 3 (Small / Fast):** `GPT-6 Luna`, `Claude Haiku 5.5`, `Gemini 3.8 Flash`, `Mistral Medium`, `Mistral Small 4`, `DeepSeek V3.2 (Legacy)`, `DeepSeek V4.1 Flash`, `GPT-OSS 120B`, `Llama 3.1 8B Instant`
- **Placement basis:** Engineering rankings on [Artificial Analysis](https://artificialanalysis.ai/models) (e.g., `Claude Opus 5.5`, `GPT-6.2 Sol`), [OpenAI Models Docs](https://developers.openai.com/api/docs/models), and [Mistral Model Selection](https://docs.mistral.ai/inference/model-selection).

### 5. RAG / Q&A
- **Tier 1 (Frontier):** `GPT-6.2 Astra`, `Claude Opus 5.5`, `Gemini 4 Argon`
- **Tier 2 (Mid-Tier):** `GPT-6.2 Sol`, `Claude Sonnet 5.5`, `Gemini 4 Hydrogen`, `Mistral Large 3`, `DeepSeek V4 Pro`, `Llama 3.3 70B Versatile`
- **Tier 3 (Small / Fast):** `GPT-6 Luna`, `Claude Haiku 5.5`, `Gemini 3.8 Flash`, `Mistral Medium`, `Mistral Small 4`, `DeepSeek V3.2 (Legacy)`, `DeepSeek V4.1 Flash`, `GPT-OSS 120B`, `Llama 3.1 8B Instant`
- **Placement basis:** Context-window and grounded retrieval guidance across [Gemini API Models](https://aistudio.google.com/docs/models), [Anthropic Models Overview](https://docs.anthropic.com/en/docs/about-claude/models/overview), and [Arena AI Leaderboard](https://lmarena.ai/leaderboard).

### 6. Agentic / Multi-Step
- **Tier 1 (Frontier):** `GPT-6.2 Astra`, `Claude Opus 5.5`, `Gemini 4 Argon`
- **Tier 2 (Mid-Tier):** `GPT-6.2 Sol`, `Claude Sonnet 5.5`, `Gemini 4 Hydrogen`, `DeepSeek V4 Pro`, `Mistral Large 3`
- **Tier 3 (Small / Fast):** `GPT-6 Luna`, `Claude Haiku 5.5`, `Gemini 3.8 Flash`, `Mistral Medium`, `Mistral Small 4`, `DeepSeek V3.2 (Legacy)`, `DeepSeek V4.1 Flash`, `Llama 3.3 70B Versatile`, `GPT-OSS 120B`, `Llama 3.1 8B Instant`
- **Placement basis:** Tool-calling and multi-step workflow recommendations in [OpenAI Models Docs](https://developers.openai.com/api/docs/models) (`GPT-6.2 Sol`), [Gemini API Models](https://aistudio.google.com/docs/models) (`Gemini 4 Hydrogen`), and [Groq Supported Models](https://console.groq.com/docs/models) (`GPT-OSS 120B`).

## Full 18-Model Catalog & Pricing Reference (USD / 1M Tokens)

| Provider | Model | Tier | Input | Output | Cached Read | Batch / Off-Peak |
| :--- | :--- | :--- | ---: | ---: | ---: | :--- |
| **OpenAI** | `GPT-6.2 Astra` | Tier 1 | $8.00 | $40.00 | $0.40 | 50% off |
| **OpenAI** | `GPT-6.2 Sol` | Tier 2 | $2.00 | $10.00 | $0.10 | 50% off |
| **OpenAI** | `GPT-6 Luna` | Tier 3 | $0.10 | $0.50 | — | 50% off |
| **Anthropic** | `Claude Opus 5.5` | Tier 1 | $4.00 | $20.00 | $0.20 | 50% off |
| **Anthropic** | `Claude Sonnet 5.5` | Tier 2 | $2.00 | $10.00 | $0.10 | 50% off |
| **Anthropic** | `Claude Haiku 5.5` | Tier 3 | $0.10 | $0.50 | $0.01 | 50% off |
| **Google** | `Gemini 4 Argon` | Tier 1 | $4.00 | $20.00 | $0.20 | 50% off |
| **Google** | `Gemini 4 Hydrogen` | Tier 2 | $1.50 | $7.50 | $0.075 | 50% off |
| **Google** | `Gemini 3.8 Flash` | Tier 3 | $0.75 | $3.75 | — | 50% off |
| **Mistral** | `Mistral Large 3` | Tier 1 | $0.50 | $1.50 | $0.05 | 50% off |
| **Mistral** | `Mistral Medium` | Tier 2 | $0.40 | $2.00 | $0.15 | 50% off |
| **Mistral** | `Mistral Small 4` | Tier 3 | $0.15 | $0.60 | $0.015 | 50% off |
| **DeepSeek** | `DeepSeek V4 Pro` | Tier 1 | $1.32 | $3.96 | $0.044 | Off-peak only (`supportsBatch: false`) |
| **DeepSeek** | `DeepSeek V3.2 (Legacy)` | Tier 2 | $0.28 | $0.42 | $0.028 | Legacy (`supportsBatch: false`) |
| **DeepSeek** | `DeepSeek V4.1 Flash` | Tier 3 | $0.30 | $1.20 | $0.006 | Off-peak only (`supportsBatch: false`) |
| **Groq** | `Llama 3.3 70B Versatile` | Tier 1 | $0.59 | $0.79 | $0.295 | 50% off |
| **Groq** | `GPT-OSS 120B` | Tier 2 | $0.15 | $0.60 | $0.075 | 50% off (Groq docs also list $0.33 / $0.71) |
| **Groq** | `Llama 3.1 8B Instant` | Tier 3 | $0.05 | $0.08 | $0.025 | 50% off |

## Sources & Benchmarks
- **Public Leaderboards & Analysis:**
  - [Arena AI Leaderboard](https://lmarena.ai/leaderboard) — human-vote rankings across chat, code, and search.
  - [Artificial Analysis — Model Comparison](https://artificialanalysis.ai/models) — intelligence index, speed, context window, and cost per task.
- **Official Provider Documentation:**
  - [OpenAI API Models](https://developers.openai.com/api/docs/models)
  - [Anthropic Claude Models Overview](https://docs.anthropic.com/en/docs/about-claude/models/overview)
  - [Google AI Studio — Gemini Models](https://aistudio.google.com/docs/models)
  - [Mistral Docs — Model Selection](https://docs.mistral.ai/inference/model-selection)
  - [DeepSeek API Models & Pricing](https://api-docs.deepseek.com/quick_start/pricing/)
  - [Groq Supported Models](https://console.groq.com/docs/models)

## Downgrade & Trade-Off Rules
- **Same-quality-or-better filter:** The deterministic engine only recommends models whose tier meets the user's selected quality requirement for that task type.
- **Transparent trade-offs:** Every Top-3 row surfaces the model's `qualityTierLabel`, projected monthly cost, and a concise trade-off note.
- **No fabricated caching math:** Models without published cache-read pricing receive `$0` prompt-caching savings rather than estimated discounts.