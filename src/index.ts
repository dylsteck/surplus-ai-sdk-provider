export { createSurplus, surplus } from './provider.js';
export type {
  SurplusProvider,
  SurplusProviderSettings,
} from './provider.js';

export {
  createSurplusAnthropic,
  surplusAnthropic,
} from './anthropic.js';
export type {
  SurplusAnthropicProvider,
  SurplusAnthropicProviderSettings,
} from './anthropic.js';

export {
  createSurplusPaymentFetch,
  wrapFetchWithPayment,
  wrapFetchWithPaymentFromConfig,
} from './x402.js';
export type {
  CreateSurplusPaymentFetchOptions,
  SurplusPaymentClient,
  SurplusPaymentFetch,
  x402Client,
  x402ClientConfig,
  x402HTTPClient,
} from './x402.js';

export type { SurplusProviderOptions } from './provider-options.js';

export type {
  SurplusAnthropicModelId,
  SurplusChatModelId,
  SurplusCompletionModelId,
  SurplusEmbeddingModelId,
  SurplusImageModelId,
} from './model-ids.js';

export {
  createAnthropicCompatibleBaseURL,
  createOpenAICompatibleBaseURL,
  DEFAULT_SURPLUS_ANTHROPIC_ROOT,
  DEFAULT_SURPLUS_BASE_URL,
  normalizeMinDiscount,
} from './base-url.js';
