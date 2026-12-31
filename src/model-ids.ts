/**
 * Curated Surplus model IDs for autocomplete.
 * The marketplace catalog is dynamic — unknown IDs remain valid via `(string & {})`.
 *
 * Some IDs below are Surplus aliases that resolve to a canonical catalog id
 * (for example `llama-3.3-70b` → `llama-3.3-70b-instruct`).
 *
 * Live catalog: GET https://api.surplusintelligence.ai/v1/models
 * Active liquidity: GET https://api.surplusintelligence.ai/api/markets
 */
export type SurplusChatModelId =
  | 'llama-3.3-70b'
  | 'llama-3.3-70b-instruct'
  | 'claude-opus-4.6'
  | 'claude-opus-4.8'
  | 'claude-sonnet-4.5'
  | 'gpt-5.4'
  | 'gpt-5.2'
  | 'gpt-4o-mini'
  | 'gemini-3-pro'
  | 'gemini-3-flash'
  | 'gemini-3-flash-preview'
  | 'deepseek-v3.2'
  | 'qwen3-235b'
  | 'mistral-large'
  | 'grok-4'
  | 'kimi-k2'
  | 'glm-4.7'
  | (string & {});

export type SurplusCompletionModelId = SurplusChatModelId;

export type SurplusEmbeddingModelId =
  | 'venice-embed-1'
  | 'text-embedding-3-small'
  | 'text-embedding-3-large'
  | (string & {});

export type SurplusImageModelId =
  | 'venice-z-image-turbo'
  | 'seedream-4.5'
  | 'venice-flux-2-pro'
  | (string & {});

export type SurplusAnthropicModelId = SurplusChatModelId;
