import {
  createOpenAICompatible,
  type OpenAICompatibleProvider,
  type OpenAICompatibleProviderSettings,
} from '@ai-sdk/openai-compatible';

import {
  createEmbeddingCompatibleBaseURL,
  createOpenAICompatibleBaseURL,
  DEFAULT_SURPLUS_BASE_URL,
  readDefaultApiKey,
} from './base-url.js';
import {
  wrapFetchForSurplusEmbeddings,
  wrapSurplusEmbeddingModel,
} from './embedding-routing.js';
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
   * Require marketplace sellers to meet at least this discount percent (0–100).
   * Rewrites chat, completions, and image paths to `/min{N}/v1/...`.
   * Embeddings stay on the documented `/v1/embeddings` route (ZDR and other
   * non-discount qualifiers are preserved). `0` maps to `min0`.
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
  const rootURL = settings.baseURL ?? DEFAULT_SURPLUS_BASE_URL;
  const fetchImpl = settings.fetch ?? globalThis.fetch.bind(globalThis);

  const sharedSettings = {
    name: 'surplus' as const,
    ...(apiKey === undefined ? {} : { apiKey }),
    ...(settings.headers === undefined ? {} : { headers: settings.headers }),
    ...(settings.queryParams === undefined
      ? {}
      : { queryParams: settings.queryParams }),
    includeUsage: settings.includeUsage ?? true,
    supportsStructuredOutputs: settings.supportsStructuredOutputs ?? false,
  };

  const inference = createOpenAICompatible<
    SurplusChatModelId,
    SurplusCompletionModelId,
    SurplusEmbeddingModelId,
    SurplusImageModelId
  >({
    ...sharedSettings,
    baseURL: createOpenAICompatibleBaseURL(rootURL, settings.minDiscount),
    fetch: fetchImpl,
  });

  // Embeddings have no Surplus `/min{N}` mirror, so they use a separate base URL.
  const embeddings = createOpenAICompatible<
    SurplusChatModelId,
    SurplusCompletionModelId,
    SurplusEmbeddingModelId,
    SurplusImageModelId
  >({
    ...sharedSettings,
    baseURL: createEmbeddingCompatibleBaseURL(rootURL, settings.minDiscount),
    fetch: wrapFetchForSurplusEmbeddings(fetchImpl),
  });

  const provider = ((
    modelId: SurplusChatModelId,
  ) => inference(modelId)) as SurplusProvider;

  provider.languageModel = inference.languageModel.bind(inference);
  provider.chatModel = inference.chatModel.bind(inference);
  provider.completionModel = inference.completionModel.bind(inference);
  provider.imageModel = inference.imageModel.bind(inference);
  provider.embeddingModel = (modelId) =>
    wrapSurplusEmbeddingModel(embeddings.embeddingModel(modelId));
  provider.textEmbeddingModel = (modelId) =>
    wrapSurplusEmbeddingModel(embeddings.textEmbeddingModel(modelId));

  return provider;
}

/**
 * Default Surplus provider instance (reads `SURPLUS_API_KEY` when set).
 */
export const surplus = createSurplus();
