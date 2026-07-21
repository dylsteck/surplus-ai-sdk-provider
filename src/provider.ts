import {
  createOpenAICompatible,
  type OpenAICompatibleProvider,
  type OpenAICompatibleProviderSettings,
} from '@ai-sdk/openai-compatible';

import {
  createOpenAICompatibleBaseURL,
  DEFAULT_SURPLUS_BASE_URL,
  readDefaultApiKey,
} from './base-url.js';
import type {
  SurplusChatModelId,
  SurplusCompletionModelId,
  SurplusEmbeddingModelId,
  SurplusImageModelId,
} from './model-ids.js';

export interface SurplusProviderSettings {
  /**
   * Surplus buyer API key (`inf_…`).
   * Defaults to `SURPLUS_API_KEY` or `SURPLUS_INTELLIGENCE_API_KEY`.
   * Omit for x402 payment-via-fetch flows.
   */
  apiKey?: string;

  /**
   * API root. Defaults to `https://api.surplusintelligence.ai`.
   * May include a trailing `/v1` or `/minN/v1`.
   */
  baseURL?: string;

  /**
   * Require marketplace sellers to meet at least this discount percent (1–100).
   * Rewrites the path to `/min{N}/v1/...`.
   */
  minDiscount?: number;

  /**
   * Extra request headers.
   */
  headers?: Record<string, string>;

  /**
   * Extra URL query parameters.
   */
  queryParams?: Record<string, string>;

  /**
   * Custom fetch (e.g. x402 payment-aware fetch).
   */
  fetch?: OpenAICompatibleProviderSettings['fetch'];

  /**
   * Include usage in streaming responses. Defaults to `true`.
   */
  includeUsage?: boolean;

  /**
   * Whether structured outputs are supported. Defaults to `false`
   * (marketplace / model dependent).
   */
  supportsStructuredOutputs?: boolean;
}

export type SurplusProvider = OpenAICompatibleProvider<
  SurplusChatModelId,
  SurplusCompletionModelId,
  SurplusEmbeddingModelId,
  SurplusImageModelId
>;

/**
 * Create a Surplus Intelligence OpenAI-compatible AI SDK provider.
 */
export function createSurplus(
  settings: SurplusProviderSettings = {},
): SurplusProvider {
  const apiKey = settings.apiKey ?? readDefaultApiKey();

  return createOpenAICompatible<
    SurplusChatModelId,
    SurplusCompletionModelId,
    SurplusEmbeddingModelId,
    SurplusImageModelId
  >({
    name: 'surplus',
    baseURL: createOpenAICompatibleBaseURL(
      settings.baseURL ?? DEFAULT_SURPLUS_BASE_URL,
      settings.minDiscount,
    ),
    ...(apiKey === undefined ? {} : { apiKey }),
    ...(settings.headers === undefined ? {} : { headers: settings.headers }),
    ...(settings.queryParams === undefined
      ? {}
      : { queryParams: settings.queryParams }),
    ...(settings.fetch === undefined ? {} : { fetch: settings.fetch }),
    includeUsage: settings.includeUsage ?? true,
    supportsStructuredOutputs: settings.supportsStructuredOutputs ?? false,
  });
}

/**
 * Default Surplus provider instance (reads `SURPLUS_API_KEY` when set).
 */
export const surplus = createSurplus();
