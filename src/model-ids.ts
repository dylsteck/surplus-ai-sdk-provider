/**
 * Curated Surplus model IDs for autocomplete.
 * The marketplace catalog is dynamic — unknown IDs remain valid via `(string & {})`.
 *
 * Live catalog: GET https://api.surplusintelligence.ai/v1/models
 * Active liquidity: GET https://api.surplusintelligence.ai/api/markets
 */
export type SurplusChatModelId =
  | 'llama-3.3-70b'
  | 'claude-opus-4.6'
  | 'claude-opus-4.8'
  | 'claude-sonnet-4.5'
  | 'gpt-5.4'
  | 'gpt-5.2'
  | 'gpt-4o-mini'
  | 'gemini-3-pro'
  | 'gemini-3-flash'
  | 'deepseek-v3.2'
  | 'qwen3-235b'
  | 'mistral-large'
  | 'grok-4'
  | 'kimi-k2'
  | 'glm-4.7'
  | (string & {});

export type SurplusCompletionModelId = SurplusChatModelId;

export type SurplusEmbeddingModelId = string & {};

export type SurplusImageModelId = string & {};

export type SurplusAnthropicModelId = SurplusChatModelId;
