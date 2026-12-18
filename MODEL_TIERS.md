# Model Tiers & Quality Classification

TokenTrim catalogs **18 models across 6 providers** (Flagship, Mid, and Smallest per provider). All prices are **USD per 1M tokens**, verified on `2026-12-16` from official provider pricing pages listed in `PRICING_SOURCES.md`.

## Quality Tier Definitions

| Tier | Typical Use Cases | Selection Rule |
| --- | --- | --- |
| **Tier 1 (Flagship)** | Complex multi-step reasoning, high-stakes code generation, nuanced synthesis | Baseline for demanding prompts; eligible for downgrade when task complexity allows |
| **Tier 2 (Mid)** | General chat, RAG answers, summarization, structured extraction | Default downgrade target from Tier 1 where quality holds |
| **Tier 3 (Smallest / Fast)** | Classification, routing, entity tagging, high-volume simple extraction | Lowest-cost target for deterministic or latency-sensitive tasks |

## Model Catalog

### OpenAI
| Model | Tier | Input | Output | Cached Read | Batch |
| --- | --- | ---: | ---: | ---: | --- |
| `GPT-6.2 Astra` | Tier 1 | $8.00 | $40.00 | $0.40 | 50% off |
| `GPT-6.2 Sol` | Tier 2 | $2.00 | $10.00 | $0.10 | 50% off |
| `GPT-6 Luna` | Tier 3 | $0.10 | $0.50 | — | 50% off |

### Anthropic
| Model | Tier | Input | Output | Cached Read | Batch |
| --- | --- | ---: | ---: | ---: | --- |
| `Claude Opus 5.5` | Tier 1 | $4.00 | $20.00 | $0.20 | 50% off |
| `Claude Sonnet 5.5` | Tier 2 | $2.00 | $10.00 | $0.10 | 50% off |
| `Claude Haiku 5.5` | Tier 3 | $0.10 | $0.50 | $0.01 | 50% off |

### Google Gemini
| Model | Tier | Input | Output | Cached Read | Batch |
| --- | --- | ---: | ---: | ---: | --- |
| `Gemini 4 Argon` | Tier 1 | $4.00 | $20.00 | $0.20 | 50% off |
| `Gemini 4 Hydrogen` | Tier 2 | $1.50 | $7.50 | $0.075 | 50% off |
| `Gemini 3.8 Flash` | Tier 3 | $0.75 | $3.75 | — | 50% off |

### Mistral
| Model | Tier | Input | Output | Cached Read | Batch |
| --- | --- | ---: | ---: | ---: | --- |
| `Mistral Large 3` | Tier 1 | $0.50 | $1.50 | $0.05 | 50% off |
| `Mistral Medium` | Tier 2 | $0.40 | $2.00 | $0.15 | 50% off |
| `Mistral Small 4` | Tier 3 | $0.15 | $0.60 | $0.015 | 50% off |

### DeepSeek
| Model | Tier | Input | Output | Cached Read | Off-Peak / Batch |
| --- | --- | ---: | ---: | ---: | --- |
| `DeepSeek V4 Pro` | Tier 1 | $1.32 | $3.96 | $0.044 | 50% off off-peak |
| `DeepSeek V3.2 (Legacy)` | Tier 2 | $0.28 | $0.42 | $0.028 | Legacy lineup |
| `DeepSeek V4.1 Flash` | Tier 3 | $0.30 | $1.20 | $0.006 | 50% off off-peak |

### Groq (Open-Weight Hosted)
| Model | Tier | Input | Output | Cached Read | Notes |
| --- | --- | ---: | ---: | ---: | --- |
| `Llama 3.3 70B Versatile` | Tier 1 | $0.59 | $0.79 | — | High-throughput open-weight |
| `GPT-OSS 120B` | Tier 2 | $0.15 | $0.60 | — | Catalog rate (`openai/gpt-oss-120b`); Groq docs also cite updated $0.33 / $0.71 |
| `Llama 3.1 8B Instant` | Tier 3 | $0.05 | $0.08 | — | Ultra-low-latency routing |

## Downgrade & Trade-Off Rules
- **Same-provider first, cross-provider second:** When comparing Top-3 alternatives, the engine ranks candidates by projected monthly cost while surfacing each option's `qualityTierLabel` and a 1-sentence trade-off note.
- **No blind downgrades:** Tasks flagged as complex reasoning never silently drop from Tier 1 to Tier 3 without displaying the explicit quality-tier trade-off.
- **Catalog transparency:** Missing cache-read pricing is left unapplied rather than estimated.