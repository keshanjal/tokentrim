# Model Quality Tiers by Task Type

Models are grouped into three capability tiers per task (`3 = Frontier`, `2 = Strong`, `1 = Basic`) using public evaluations and provider documentation.

## Sources Used
- **Chatbot Arena (LMArena) Leaderboard**: https://lmarena.ai/leaderboard
- **Artificial Analysis Intelligence & Speed Index**: https://artificialanalysis.ai/leaderboards/models
- **Provider Documentation**:
  - OpenAI: https://developers.openai.com/api/docs/pricing
  - Anthropic: https://platform.claude.com/docs/en/about-claude/pricing
  - Google Gemini: https://cloud.google.com/model-garden/pricing
  - Mistral: https://mistral.ai/pricing/
  - DeepSeek: https://api-docs.deepseek.com/quick_start/pricing/
  - Groq: https://groq.com/pricing/

## Tier Placements by Task
| Model | Chat | Classification / Extraction | Summarisation | Code Gen | RAG / Q&A | Agentic / Multi-step |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| GPT-6.2 Astra | 3 | 3 | 3 | 3 | 3 | 3 |
| GPT-6.2 Sol | 3 | 3 | 3 | 2 | 3 | 2 |
| GPT-6 Luna | 2 | 3 | 2 | 1 | 2 | 1 |
| Claude Opus 5.5 | 3 | 3 | 3 | 3 | 3 | 3 |
| Claude Sonnet 5.5 | 3 | 3 | 3 | 3 | 3 | 2 |
| Claude Haiku 5.5 | 2 | 3 | 2 | 1 | 2 | 1 |
| Gemini 4 Argon | 3 | 3 | 3 | 3 | 3 | 3 |
| Gemini 4 Hydrogen | 3 | 3 | 3 | 2 | 3 | 2 |
| Gemini 3.8 Flash | 2 | 3 | 2 | 2 | 2 | 1 |
| Mistral Large 3 | 3 | 3 | 3 | 2 | 3 | 2 |
| Mistral Medium | 2 | 3 | 2 | 2 | 2 | 2 |
| Mistral Small 4 | 2 | 2 | 2 | 1 | 2 | 1 |
| DeepSeek V4 Pro | 3 | 3 | 3 | 3 | 3 | 3 |
| DeepSeek V3.2 (Legacy) | 2 | 3 | 2 | 2 | 2 | 1 |
| DeepSeek V4.1 Flash | 2 | 3 | 2 | 2 | 2 | 2 |
| Llama 3.3 70B (Groq) | 2 | 3 | 2 | 2 | 2 | 2 |
| GPT-OSS 120B (Groq) | 2 | 2 | 2 | 2 | 2 | 1 |
| Llama 3.1 8B Instant (Groq) | 1 | 2 | 1 | 1 | 1 | 1 |

## Where Judgment Was Applied
1. **Classification / Extraction**: Smallest models (`Haiku 5.5`, `GPT-6 Luna`, `Gemini 3.8 Flash`, `DeepSeek V4.1 Flash`) are placed at Tier 3 because structured JSON tagging/extraction rarely benefits from frontier reasoning.
2. **Agentic / Multi-step**: Only flagship models (plus `V4.1 Flash` at Tier 2) receive Tier 3 because multi-turn tool-use errors compound exponentially across steps.